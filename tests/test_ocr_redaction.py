"""OCR visual PII redaction tests.

Verifies that OCRRedactor:
- returns bounding boxes for lines containing PII and skips harmless lines
- pads boxes (explicit pixels or proportional) clamped to the frame
- persists boxes across brief missed OCR scans
- follows a moved or shaken letter between full OCR scans (phase correlation)
- never returns raw OCR text

The OCR engine is injected (ocr_engine=), so these tests are deterministic and run
without rapidocr-onnxruntime. Only test_rapidocr_available_flag needs the package.
"""
import numpy as np
import pytest

from roboveil.ocr import OCRRedactor
from roboveil.pii import PIIEngine


@pytest.fixture
def pii():
    return PIIEngine(use_presidio=False, use_ner=False)


def _poly_boxes(n: int) -> list:
    """Return n 4-corner polygon boxes stacked vertically, 25 px each."""
    return [
        [[0, i * 25], [200, i * 25], [200, (i + 1) * 25], [0, (i + 1) * 25]]
        for i in range(n)
    ]


def _make(pii, results, **kw):
    """OCRRedactor whose injected engine returns a fixed OCR result."""
    return OCRRedactor(pii, ocr_engine=lambda img: (results, None), **kw)


def test_pii_line_returned(pii):
    """A line with an SSN gets its box returned; a plain line does not."""
    polys = _poly_boxes(2)
    ocr = _make(pii, [(polys[0], "SSN 000-12-3456", 0.95), (polys[1], "Hello World", 0.90)],
                skip_frames=1, pad_px=0)
    img = np.zeros((60, 200, 3), dtype=np.uint8)
    result_boxes, counts = ocr.scan(img)

    assert len(result_boxes) == 1
    assert result_boxes[0] == (0, 0, 200, 25)
    assert counts.get("US_SSN", 0) >= 1


def test_box_padding_clamped_to_frame(pii):
    """Explicit padding expands PII boxes on all sides and clamps cleanly to frame bounds."""
    poly = [[20, 20], [100, 20], [100, 40], [20, 40]]
    ocr = _make(pii, [(poly, "SSN 000-12-3456", 0.95)], skip_frames=1, pad_px=14)
    img = np.zeros((50, 110, 3), dtype=np.uint8)
    result_boxes, _ = ocr.scan(img)

    assert result_boxes == [(6, 6, 104, 44)]
    x, y, w, h = result_boxes[0]
    assert x >= 0 and y >= 0 and x + w <= 110 and y + h <= 50


def test_default_padding_is_proportional_and_clamped(pii):
    """pad_px=None pads 15 percent of the box height, clamped to 6..12 px."""
    tall = [[100, 100], [300, 100], [300, 180], [100, 180]]   # h=80 -> 12 (cap)
    short = [[100, 300], [300, 300], [300, 310], [100, 310]]  # h=10 -> 6 (floor)
    ocr = _make(pii, [(tall, "SSN 000-12-3456", 0.9), (short, "Email: foo@example.com", 0.9)], skip_frames=1)
    boxes, _ = ocr.scan(np.zeros((480, 640, 3), dtype=np.uint8))
    assert boxes[0] == (88, 88, 224, 104)
    assert boxes[1] == (94, 294, 212, 22)


def test_temporal_persistence_across_missed_scans(pii):
    """Previously detected PII boxes persist for persist_scans missed reads before clearing."""
    polys = _poly_boxes(1)
    responses = [
        ([(polys[0], "SSN 000-12-3456", 0.95)], None),
        ([], None),  # miss 1: still held
        ([], None),  # miss 2: still held
        ([], None),  # miss 3: cleared (persist_scans=2)
    ]
    idx = {"i": 0}

    def fake_ocr(img):
        out = responses[idx["i"]]
        idx["i"] += 1
        return out

    ocr = OCRRedactor(pii, skip_frames=1, pad_px=0, persist_scans=2, ocr_engine=fake_ocr)
    img = np.zeros((60, 200, 3), dtype=np.uint8)

    b0, _ = ocr.scan(img)
    b1, _ = ocr.scan(img)
    b2, _ = ocr.scan(img)
    b3, _ = ocr.scan(img)

    assert len(b0) == 1
    assert b1 == b0
    assert b2 == b0
    assert b3 == []


def test_no_pii_returns_empty(pii):
    polys = _poly_boxes(2)
    ocr = _make(pii, [(polys[0], "Hello World", 0.95), (polys[1], "Open for business", 0.90)], skip_frames=1)
    boxes, counts = ocr.scan(np.zeros((60, 200, 3), dtype=np.uint8))
    assert boxes == [] and counts == {}


def test_address_line_returned(pii):
    polys = _poly_boxes(2)
    ocr = _make(pii, [(polys[0], "Plain text here", 0.95), (polys[1], "123 Maple Street", 0.90)], skip_frames=1)
    boxes, counts = ocr.scan(np.zeros((60, 200, 3), dtype=np.uint8))
    assert any(k.endswith("ADDRESS") for k in counts)
    assert len(boxes) >= 1


def test_email_line_returned(pii):
    ocr = _make(pii, [(_poly_boxes(1)[0], "Contact: test@example.com", 0.95)], skip_frames=1)
    boxes, counts = ocr.scan(np.zeros((30, 200, 3), dtype=np.uint8))
    assert len(boxes) == 1
    assert counts.get("EMAIL_ADDRESS", 0) >= 1


def test_phone_line_returned(pii):
    ocr = _make(pii, [(_poly_boxes(1)[0], "Call 315-555-0142 today", 0.95)], skip_frames=1)
    boxes, counts = ocr.scan(np.zeros((30, 200, 3), dtype=np.uint8))
    assert len(boxes) == 1
    assert counts.get("PHONE_NUMBER", 0) >= 1


def test_empty_ocr_result(pii):
    ocr = OCRRedactor(pii, skip_frames=1, ocr_engine=lambda img: (None, None))
    boxes, counts = ocr.scan(np.zeros((60, 200, 3), dtype=np.uint8))
    assert boxes == [] and counts == {}


def test_skip_frames_caching(pii):
    """OCR runs on the first call and every skip_frames-th call thereafter."""
    call_log: list = []
    polys = _poly_boxes(1)

    def fake_ocr(img):
        call_log.append(1)
        return ([(polys[0], "000-12-3456", 0.9)], None)

    ocr = OCRRedactor(pii, skip_frames=3, ocr_engine=fake_ocr)
    img = np.zeros((30, 200, 3), dtype=np.uint8)

    b1, _ = ocr.scan(img)
    assert len(call_log) == 1 and len(b1) == 1
    ocr.scan(img)
    ocr.scan(img)
    assert len(call_log) == 1
    ocr.scan(img)
    assert len(call_log) == 2


def test_default_settings():
    ocr = OCRRedactor(PIIEngine(use_presidio=False, use_ner=False), ocr_engine=lambda img: (None, None))
    assert ocr.skip_frames == 3 and ocr.persist_scans == 3 and ocr.pad_px is None
    assert ocr.blur_expand_on_motion == 4 and ocr.max_shift_px == 80.0


def test_rapidocr_available_flag():
    """RAPIDOCR_AVAILABLE is True when rapidocr-onnxruntime is installed."""
    pytest.importorskip("rapidocr_onnxruntime")
    from roboveil.ocr import RAPIDOCR_AVAILABLE
    assert RAPIDOCR_AVAILABLE is True


def test_multiple_pii_entities(pii):
    polys = _poly_boxes(3)
    ocr = _make(pii, [(polys[0], "SSN: 000-12-3456", 0.95), (polys[1], "Plain text", 0.90),
                      (polys[2], "Email: foo@example.com", 0.95)], skip_frames=1)
    boxes, counts = ocr.scan(np.zeros((80, 200, 3), dtype=np.uint8))
    assert len(boxes) == 2
    assert counts.get("US_SSN", 0) >= 1
    assert counts.get("EMAIL_ADDRESS", 0) >= 1


def test_returns_no_raw_text(pii):
    """Only integer boxes and category counts come back; the OCR text never leaks."""
    secret = "SSN 000-12-3456"
    ocr = _make(pii, [(_poly_boxes(1)[0], secret, 0.95)], skip_frames=1)
    boxes, counts = ocr.scan(np.zeros((30, 200, 3), dtype=np.uint8))
    blob = repr(boxes) + repr(counts) + repr(vars(ocr).get("_cached_counts"))
    assert "000-12-3456" not in blob
    assert all(isinstance(v, int) for b in boxes for v in b)


# ---------------------------------------------------------------- motion tracking
def _textured_frame(h, w, rect, seed=7):
    """Flat gray frame with a randomly textured rectangle (stands in for a letter)."""
    rng = np.random.default_rng(seed)
    tex = rng.integers(0, 255, size=(rect[3], rect[2]), dtype=np.uint8)
    img = np.full((h, w, 3), 90, dtype=np.uint8)
    x, y, rw, rh = rect
    img[y:y + rh, x:x + rw] = tex[..., None]
    return img


def test_shift_boxes_moves_and_clamps_directly():
    """_shift_boxes translates boxes, clamps them to the frame, and drops boxes that leave it."""
    shifted = OCRRedactor._shift_boxes([(10.0, 10.0, 20.0, 10.0)], 5.0, -3.0, (100, 200, 3))
    assert shifted == [(15.0, 7.0, 20.0, 10.0)]
    clamped = OCRRedactor._shift_boxes([(180.0, 10.0, 30.0, 10.0)], 5.0, 0.0, (100, 200, 3))
    assert clamped == [(185.0, 10.0, 15.0, 10.0)]
    gone = OCRRedactor._shift_boxes([(190.0, 10.0, 8.0, 10.0)], 40.0, 0.0, (100, 200, 3))
    assert gone == []


def test_estimate_shift_direct(pii):
    """_estimate_shift measures the translation of a textured patch between two frames."""
    ocr = OCRRedactor(pii, skip_frames=10, ocr_engine=lambda img: (None, None))
    f0 = _textured_frame(480, 640, (200, 150, 240, 120))
    f1 = _textured_frame(480, 640, (212, 158, 240, 120))  # moved right 12, down 8
    assert ocr._estimate_shift(f0) == (0.0, 0.0)  # first frame has no predecessor
    dx, dy = ocr._estimate_shift(f1)
    assert dx == pytest.approx(12, abs=3) and dy == pytest.approx(8, abs=3)
    dx2, dy2 = ocr._estimate_shift(_textured_frame(480, 640, (200, 150, 240, 120)))  # and back
    assert dx2 < -6 and dy2 < -3


def test_motion_shift_tracks_moving_letter(pii):
    """Between OCR scans the cached PII box follows a letter that moves in the frame."""
    letter = (200, 150, 240, 120)
    poly = [[200, 150], [440, 150], [440, 270], [200, 270]]
    calls = {"n": 0}

    def fake_ocr(img):
        calls["n"] += 1
        return ([(poly, "SSN 000-12-3456", 0.95)], None)

    ocr = OCRRedactor(pii, skip_frames=10, pad_px=0, ocr_engine=fake_ocr)
    b0, _ = ocr.scan(_textured_frame(480, 640, letter))           # OCR runs here
    assert calls["n"] == 1 and b0 == [(200, 150, 240, 120)]

    b1, c1 = ocr.scan(_textured_frame(480, 640, (212, 158, 240, 120)))  # no OCR, letter moved (+12, +8)
    assert calls["n"] == 1
    assert b1[0][0] > b0[0][0] + 6 and b1[0][1] > b0[0][1] + 3        # same direction as the letter
    assert abs(b1[0][0] - 212) <= 4 and abs(b1[0][1] - 158) <= 4
    assert c1.get("US_SSN", 0) >= 1

    b2, _ = ocr.scan(_textured_frame(480, 640, (190, 140, 240, 120)))   # shaken the other way
    assert calls["n"] == 1
    assert b2[0][0] < b1[0][0] and b2[0][1] < b1[0][1]
    assert abs(b2[0][0] - 190) <= 5 and abs(b2[0][1] - 140) <= 5


def test_motion_adds_safety_margin(pii):
    """Significant motion temporarily widens the box by blur_expand_on_motion px."""
    letter = (200, 150, 240, 120)
    poly = [[200, 150], [440, 150], [440, 270], [200, 270]]
    ocr = OCRRedactor(pii, skip_frames=10, pad_px=0, blur_expand_on_motion=4,
                      ocr_engine=lambda img: ([(poly, "SSN 000-12-3456", 0.95)], None))
    still, _ = ocr.scan(_textured_frame(480, 640, letter))
    moved, _ = ocr.scan(_textured_frame(480, 640, (212, 158, 240, 120)))
    assert moved[0][2] == still[0][2] + 8 and moved[0][3] == still[0][3] + 8


def test_static_scene_does_not_drift(pii):
    """A still letter keeps its box exactly; tiny jitter is not turned into movement."""
    letter = (200, 150, 240, 120)
    poly = [[200, 150], [440, 150], [440, 270], [200, 270]]
    ocr = OCRRedactor(pii, skip_frames=10, pad_px=0, ocr_engine=lambda img: ([(poly, "SSN 000-12-3456", 0.95)], None))
    first, _ = ocr.scan(_textured_frame(480, 640, letter))
    for _ in range(5):
        boxes, _ = ocr.scan(_textured_frame(480, 640, letter))
    assert boxes == first


# ---------------------------------------------------------------- solid redaction bars
def _noisy_frame(h=120, w=320):
    rng = np.random.default_rng(7)
    return rng.integers(0, 256, size=(h, w, 3), dtype=np.uint8)


def test_redact_text_region_leaves_no_original_pixels():
    from roboveil.vision import REDACTION_BORDER_BGR, REDACTION_FILL_BGR, redact_text_region

    img = _noisy_frame()
    orig = img.copy()
    box = (40, 30, 200, 30)
    redact_text_region(img, box)
    x, y, w, h = box
    inside = img[y:y + h, x:x + w].reshape(-1, 3)
    same = np.all(inside == orig[y:y + h, x:x + w].reshape(-1, 3), axis=1)
    # Only a pixel that already had exactly the bar or border color may coincide.
    coincidental = np.all(inside == np.array(REDACTION_FILL_BGR), axis=1) | \
        np.all(inside == np.array(REDACTION_BORDER_BGR), axis=1)
    assert not np.any(same & ~coincidental)
    # Interior (away from the 1 px border and the label) is the solid fill color.
    assert tuple(int(v) for v in img[y + 2, x + 2]) == REDACTION_FILL_BGR
    assert tuple(int(v) for v in img[y, x]) == REDACTION_BORDER_BGR
    # Outside the box nothing changed.
    outside = np.ones(img.shape[:2], dtype=bool)
    outside[y:y + h, x:x + w] = False
    assert np.array_equal(img[outside], orig[outside])


def test_redact_text_region_draws_label_only_when_large_enough():
    from roboveil.vision import REDACTION_FILL_BGR, redact_text_region

    big = _noisy_frame()
    redact_text_region(big, (20, 20, 220, 36))
    interior = big[22:54, 22:238].reshape(-1, 3)
    assert np.any(np.all(interior > 200, axis=1)), "white REDACTED label expected in a large bar"

    small = _noisy_frame()
    redact_text_region(small, (20, 20, 50, 12))
    inner = small[21:31, 21:69].reshape(-1, 3)
    assert np.all(inner == np.array(REDACTION_FILL_BGR)), "small bars stay plain"


def test_redact_text_region_label_fits_inside_bar():
    from roboveil.vision import REDACTION_BORDER_BGR, redact_text_region

    img = _noisy_frame(h=60, w=120)
    box = (10, 10, 70, 18)
    redact_text_region(img, box, label="EMAIL_ADDRESS")
    x, y, w, h = box
    # The 1 px border stays intact: the label never touches or overflows the edges.
    for edge in (img[y, x:x + w], img[y + h - 1, x:x + w], img[y:y + h, x], img[y:y + h, x + w - 1]):
        assert np.all(edge.reshape(-1, 3) == np.array(REDACTION_BORDER_BGR))


def test_redact_text_region_clamps_to_frame_and_ignores_empty():
    from roboveil.vision import redact_text_region

    img = _noisy_frame(h=50, w=80)
    redact_text_region(img, (60, 30, 100, 100))
    redact_text_region(img, (-20, -10, 40, 30))
    redact_text_region(img, (200, 200, 10, 10))


def test_face_pixelation_is_unchanged():
    from roboveil.vision import REDACTION_FILL_BGR, blur_region

    img = _noisy_frame()
    blur_region(img, (20, 20, 60, 60), pad=0.3, blocks=6)
    roi = img[20:80, 20:80].reshape(-1, 3)
    assert not np.all(roi == np.array(REDACTION_FILL_BGR))
    assert len(np.unique(roi, axis=0)) > 1  # pixelation gives varied blocks, not a solid bar


def test_pc_demo_draws_bars_for_pii_text_not_blur():
    from pathlib import Path

    src = (Path(__file__).resolve().parent.parent / "adapters" / "pc_demo" / "app.py").read_text()
    assert "redact_text_region(blurred, b)" in src
    assert "blur_region(blurred" not in src


# ---------------------------------------------------------------- local patch tracker + smoother
def _card_scene(card_xy, h=480, w=640, card_wh=(260, 160), flat=False):
    """Textured STATIC background plus a high-contrast card at card_xy.

    The background fills most of the frame and never moves, which is exactly the scene where a
    global cv2.phaseCorrelate locks onto the wall and reports no motion.
    """
    import cv2

    rng = np.random.default_rng(11)
    bg = cv2.GaussianBlur(rng.integers(40, 140, size=(h, w), dtype=np.uint8), (5, 5), 0)
    img = np.repeat(bg[..., None], 3, axis=2)
    cw, ch = card_wh
    x, y = card_xy
    if flat:
        card = np.full((ch, cw), 235, dtype=np.uint8)
        for k in range(24, ch - 10, 26):  # a few printed lines, little texture otherwise
            card[k:k + 3, 20:cw - 20] = 90
    else:
        rng2 = np.random.default_rng(5)
        card = cv2.GaussianBlur(rng2.integers(0, 255, size=(ch, cw), dtype=np.uint8), (3, 3), 0)
    img[y:y + ch, x:x + cw] = card[..., None]
    return img


def _poly_for(x, y, w, h):
    return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]


@pytest.mark.parametrize("flat", [False, True])
def test_box_follows_moving_card_on_static_background(pii, flat):
    """The bar rides with the card (dx, dy), not with the still wall behind it."""
    start = (200, 150)
    inner = (start[0] + 40, start[1] + 50, 160, 40)  # PII line printed inside the card
    ocr = OCRRedactor(pii, skip_frames=1000, pad_px=0,
                      ocr_engine=lambda img: ([(_poly_for(*inner), "SSN 000-12-3456", 0.95)], None))
    first, _ = ocr.scan(_card_scene(start, flat=flat))
    assert first == [inner]
    dx_total = dy_total = 0
    for step in range(8):  # hand moves the card about 4 px right and 2 px down per frame
        dx_total += 4
        dy_total += 2
        boxes, counts = ocr.scan(_card_scene((start[0] + dx_total, start[1] + dy_total), flat=flat))
        assert counts.get("US_SSN", 0) >= 1
    x, y, w, h = boxes[0]
    # Compare centers: while moving the box is widened by the 4 px motion safety margin per side.
    assert abs((x + w / 2) - (inner[0] + inner[2] / 2 + dx_total)) <= 2
    assert abs((y + h / 2) - (inner[1] + inner[3] / 2 + dy_total)) <= 2
    assert (w, h) == (inner[2] + 8, inner[3] + 8)


def test_steady_hand_bar_does_not_move(pii):
    """No motion: the tracked box is bit-for-bit identical on every frame."""
    start = (200, 150)
    inner = (240, 200, 160, 40)
    ocr = OCRRedactor(pii, skip_frames=1000, pad_px=0,
                      ocr_engine=lambda img: ([(_poly_for(*inner), "SSN 000-12-3456", 0.95)], None))
    first, _ = ocr.scan(_card_scene(start))
    for _ in range(10):
        boxes, _ = ocr.scan(_card_scene(start))
        assert boxes == first


def test_ocr_jitter_on_stationary_card_is_absorbed(pii):
    """2-3 px OCR jitter on every scan leaves the smoothed box exactly where it was."""
    base = (240, 200, 160, 40)
    jitter = [(0, 0), (2, -2), (-3, 1), (1, 3), (-2, -2), (3, 0), (-1, 2), (0, -3)]
    idx = {"i": 0}

    def fake_ocr(img):
        jx, jy = jitter[idx["i"] % len(jitter)]
        idx["i"] += 1
        return ([(_poly_for(base[0] + jx, base[1] + jy, base[2], base[3]), "SSN 000-12-3456", 0.9)], None)

    ocr = OCRRedactor(pii, skip_frames=1, pad_px=0, ocr_engine=fake_ocr)
    frame = _card_scene((200, 150))
    seen = [ocr.scan(frame)[0] for _ in range(len(jitter) * 2)]
    assert all(b == seen[0] for b in seen)
    assert len(seen[0]) == 1


def test_large_jump_snaps_to_new_detection(pii):
    """A deliberate move well beyond 25 px snaps straight onto the new OCR box."""
    old, new = (100, 200, 200, 40), (145, 205, 200, 40)  # 45 px right, 5 px down
    seq = [old, new]
    idx = {"i": 0}

    def fake_ocr(img):
        b = seq[min(idx["i"], 1)]
        idx["i"] += 1
        return ([(_poly_for(*b), "SSN 000-12-3456", 0.9)], None)

    ocr = OCRRedactor(pii, skip_frames=1, pad_px=0, ocr_engine=fake_ocr)
    frame = _card_scene((50, 50))
    ocr.scan(frame)
    boxes, _ = ocr.scan(frame)
    assert boxes == [new]


def test_moderate_shift_is_blended_but_still_covers_new_detection(pii):
    """A 10 px move is eased in with an EMA, and the bar always covers the new detection."""
    old, new = (100, 200, 200, 40), (110, 200, 200, 40)
    seq = [old, new]
    idx = {"i": 0}

    def fake_ocr(img):
        b = seq[min(idx["i"], 1)]
        idx["i"] += 1
        return ([(_poly_for(*b), "SSN 000-12-3456", 0.9)], None)

    ocr = OCRRedactor(pii, skip_frames=1, pad_px=0, ocr_engine=fake_ocr)
    frame = _card_scene((50, 50))
    ocr.scan(frame)
    (x, y, w, h), = ocr.scan(frame)[0]
    assert x < new[0] and x >= old[0]                  # left edge eased, not snapped
    assert x + w >= new[0] + new[2] and y + h >= new[1] + new[3] and y <= new[1]  # covers detection


def test_unmatched_box_is_held_then_dropped(pii):
    """A box OCR stops seeing is held for persist_scans scans while a new one is added."""
    a, b = (20, 20, 160, 30), (300, 300, 160, 30)
    seq = [[a], [b], [b], [b], [b], [b]]
    idx = {"i": 0}

    def fake_ocr(img):
        cur = seq[idx["i"]]
        idx["i"] += 1
        return ([(_poly_for(*c), "SSN 000-12-3456", 0.9) for c in cur], None)

    ocr = OCRRedactor(pii, skip_frames=1, pad_px=0, persist_scans=2, ocr_engine=fake_ocr)
    frame = _card_scene((50, 50))
    lens = [len(ocr.scan(frame)[0]) for _ in range(6)]
    assert lens == [1, 2, 2, 1, 1, 1]

