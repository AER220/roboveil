"""Detect step for camera frames: faces, text (documents) and screens, then blur."""
from pathlib import Path

import cv2
import numpy as np

MODELS = Path(__file__).resolve().parent.parent / "models"
YUNET_URL = ("https://github.com/opencv/opencv_zoo/raw/main/models/face_detection_yunet/"
             "face_detection_yunet_2023mar.onnx")


def _ensure_yunet():
    p = MODELS / "face_detection_yunet_2023mar.onnx"
    if not p.exists():
        import urllib.request
        MODELS.mkdir(exist_ok=True)
        urllib.request.urlretrieve(YUNET_URL, p)
    return str(p)


class FaceDetector:
    """OpenCV YuNet face detector (CPU, ~230 KB model)."""

    def __init__(self, score=0.6):
        self.det = cv2.FaceDetectorYN.create(_ensure_yunet(), "", (320, 320), score, 0.3, 5000)

    def __call__(self, img):
        h, w = img.shape[:2]
        self.det.setInputSize((w, h))
        _, faces = self.det.detect(img)
        boxes = []
        if faces is not None:
            for f in faces:
                x, y, bw, bh = f[:4].astype(int)
                boxes.append((max(0, x), max(0, y), int(bw), int(bh), float(f[-1])))
        return boxes


class TextDetector:
    """PaddleOCR models through RapidOCR (ONNX Runtime, CPU)."""

    def __init__(self):
        from rapidocr_onnxruntime import RapidOCR
        self.ocr = RapidOCR()
        # rapidocr-onnxruntime renamed these between 1.2.x and 1.4.x; support both.
        self._det = getattr(self.ocr, "text_det", None) or getattr(self.ocr, "text_detector")
        self.ocr.use_angle_cls = False
        self.ocr.use_cls = False

    def detect(self, img):
        # Detection only (no recognition): fast, used when policy blurs all text.
        dt_boxes = self._det(img)[0]
        return [_poly_to_box(p) for p in (dt_boxes if dt_boxes is not None else [])]

    def read(self, img):
        res, _ = self.ocr(img)
        return [(_poly_to_box(r[0]), r[1], float(r[2])) for r in (res or [])]


def _poly_to_box(poly):
    pts = np.array(poly, dtype=np.float32)
    x0, y0 = pts.min(0)
    x1, y1 = pts.max(0)
    return int(x0), int(y0), int(x1 - x0), int(y1 - y0)


def detect_screens(img, text_boxes=(), face_boxes=()):
    """Heuristic screen detector: large convex quadrilaterals whose inside is either
    bright and evenly lit (typical UI) or holds several text lines or a face (video call).
    It is a heuristic, not a trained model, so expect misses and false hits."""
    h, w = img.shape[:2]
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    blur = cv2.GaussianBlur(gray, (5, 5), 0)
    edges = cv2.Canny(blur, 40, 120)
    # Draw the frame border as an edge so screens cut off by the image edge still close.
    edges[:2, :] = edges[-2:, :] = 255
    edges[:, :2] = edges[:, -2:] = 255
    edges = cv2.dilate(edges, np.ones((3, 3), np.uint8), iterations=2)
    cnts, _ = cv2.findContours(edges, cv2.RETR_LIST, cv2.CHAIN_APPROX_SIMPLE)
    cands = []
    for c in cnts:
        area = cv2.contourArea(c)
        if area < 0.03 * w * h or area > 0.5 * w * h:
            continue
        peri = cv2.arcLength(c, True)
        approx = cv2.approxPolyDP(c, 0.03 * peri, True)
        if len(approx) != 4 or not cv2.isContourConvex(approx):
            continue
        x, y, bw, bh = cv2.boundingRect(approx)
        ar = bw / max(bh, 1)
        if not (0.5 < ar < 2.6):
            continue
        roi = gray[y:y + bh, x:x + bw]
        bright = roi.mean() > 150 and roi.std() < 75
        inside = lambda b: x <= b[0] + b[2] / 2 <= x + bw and y <= b[1] + b[3] / 2 <= y + bh
        n_text = sum(1 for b in text_boxes if inside(b))
        has_face = any(inside(b) for b in face_boxes)
        # Paper documents are also bright with text; screens usually have a dark bezel.
        border = _border_darkness(gray, x, y, bw, bh)
        if (bright and n_text >= 4 and border) or (has_face and border):
            cands.append((x, y, bw, bh, area))
    return _nms([c[:4] for c in sorted(cands, key=lambda c: -c[4])])


def _border_darkness(gray, x, y, bw, bh, pad=10):
    h, w = gray.shape
    x0, y0, x1, y1 = max(0, x - pad), max(0, y - pad), min(w, x + bw + pad), min(h, y + bh + pad)
    ring = gray[y0:y1, x0:x1].astype(np.float32).copy()
    ring[pad:-pad or None, pad:-pad or None] = np.nan
    vals = ring[~np.isnan(ring)]
    return vals.size > 0 and np.percentile(vals, 25) < 90


def _nms(boxes, iou_thr=0.3):
    kept = []
    for b in boxes:
        if all(_iou(b, k) < iou_thr and not _contains(k, b) for k in kept):
            kept.append(b)
    return kept


def _contains(a, b):
    return a[0] <= b[0] and a[1] <= b[1] and a[0] + a[2] >= b[0] + b[2] and a[1] + a[3] >= b[1] + b[3]


def _iou(a, b):
    ax1, ay1, bx1, by1 = a[0] + a[2], a[1] + a[3], b[0] + b[2], b[1] + b[3]
    ix = max(0, min(ax1, bx1) - max(a[0], b[0]))
    iy = max(0, min(ay1, by1) - max(a[1], b[1]))
    inter = ix * iy
    return inter / float(a[2] * a[3] + b[2] * b[3] - inter + 1e-6)


def blur_region(img, box, pad=0.15, blocks=12):
    """Pixelate then blur a region in place. pad grows the box so edges are covered.
    blocks = how many pixel blocks across the shorter side survive (fewer = stronger)."""
    h, w = img.shape[:2]
    x, y, bw, bh = box[:4]
    px, py = int(bw * pad), int(bh * pad)
    x0, y0 = max(0, x - px), max(0, y - py)
    x1, y1 = min(w, x + bw + px), min(h, y + bh + py)
    roi = img[y0:y1, x0:x1]
    if roi.size == 0:
        return
    scale = blocks / float(min(roi.shape[:2]))
    small = cv2.resize(roi, (max(1, int(roi.shape[1] * scale)), max(1, int(roi.shape[0] * scale))), interpolation=cv2.INTER_AREA)
    pix = cv2.resize(small, (roi.shape[1], roi.shape[0]), interpolation=cv2.INTER_NEAREST)
    k = max(3, (min(roi.shape[:2]) // 4) | 1)
    img[y0:y1, x0:x1] = cv2.GaussianBlur(pix, (k, k), 0)


# Solid redaction bar for OCR PII text boxes (faces keep the pixelation in blur_region).
REDACTION_FILL_BGR = (28, 22, 18)      # deep charcoal
REDACTION_BORDER_BGR = (75, 85, 99)    # subtle slate border
REDACTION_LABEL_BGR = (255, 255, 255)


def redact_text_region(img, box, label: str = "REDACTED"):
    """Cover an OCR PII text box in place with a solid dark redaction bar.

    Draws a filled deep-charcoal rectangle with a 1 px slate border over the whole box, so no
    original pixel inside the box survives. When the box is large enough (at least 68 px wide and
    16 px tall) a small white label (default "REDACTED") is centered inside it, scaled down so it
    always fits with padding. Face pixelation is not affected: faces keep using blur_region.
    """
    h, w = img.shape[:2]
    x, y, bw, bh = (int(v) for v in box[:4])
    x0, y0 = max(0, x), max(0, y)
    x1, y1 = min(w, x + bw), min(h, y + bh)  # exclusive
    if x1 <= x0 or y1 <= y0:
        return
    cv2.rectangle(img, (x0, y0), (x1 - 1, y1 - 1), REDACTION_FILL_BGR, thickness=cv2.FILLED)
    cv2.rectangle(img, (x0, y0), (x1 - 1, y1 - 1), REDACTION_BORDER_BGR, thickness=1)
    rw, rh = x1 - x0, y1 - y0
    text = (label or "REDACTED").strip() or "REDACTED"
    if rw < 68 or rh < 16 or not text:
        return
    pad_x, pad_y = 6, 3
    avail_w, avail_h = rw - 2 * pad_x, rh - 2 * pad_y
    if avail_w <= 0 or avail_h <= 0:
        return
    font = cv2.FONT_HERSHEY_SIMPLEX
    scale = min(0.5, avail_h / 18.0)
    (tw, th), base = cv2.getTextSize(text, font, scale, 1)
    if tw > avail_w:
        scale *= avail_w / float(tw)
        (tw, th), base = cv2.getTextSize(text, font, scale, 1)
    if scale < 0.25 or tw > avail_w or th > avail_h:
        return  # too small to stay legible: leave the plain bar
    tx = x0 + (rw - tw) // 2
    ty = y0 + (rh + th) // 2
    cv2.putText(img, text, (tx, ty), font, scale, REDACTION_LABEL_BGR, 1, cv2.LINE_AA)


class VisionVeil:
    def __init__(self, policy, pii_engine=None):
        self.policy = policy
        self.faces = FaceDetector()
        self.text = TextDetector()
        self.pii = pii_engine

    def process(self, frame):
        """Returns (clean_frame, detections). detections holds boxes and categories only."""
        import time
        T = {}
        t = time.perf_counter()
        pol = self.policy["vision"]
        out = frame.copy()
        faces = self.faces(frame)
        T["face_ms"] = (time.perf_counter() - t) * 1000
        t = time.perf_counter()
        text_cats = {}
        if self.policy.get("text_mode", "all") == "pii_only" and self.pii is not None:
            read = self.text.read(frame)
            all_text_boxes = [r[0] for r in read]
            text_boxes = []
            joined, offsets = "", []
            for box, txt, _ in read:
                offsets.append((len(joined), len(joined) + len(txt), box))
                joined += txt + "\n"
            for s, e, cat, _ in self.pii.analyze(joined):
                text_cats[cat] = text_cats.get(cat, 0) + 1
                for a, b, box in offsets:
                    if a < e and s < b and box not in text_boxes:
                        text_boxes.append(box)
        else:
            text_boxes = self.text.detect(frame)
            all_text_boxes = text_boxes
        T["text_ms"] = (time.perf_counter() - t) * 1000
        t = time.perf_counter()
        screens = detect_screens(frame, all_text_boxes, faces)
        T["screen_ms"] = (time.perf_counter() - t) * 1000
        t = time.perf_counter()

        actions = {}
        if pol["screen"] == "blur":
            for b in screens:
                blur_region(out, b, pad=0.02, blocks=10)
            actions["screen"] = "blur" if screens else "none"
        if pol["text"] == "blur":
            for b in text_boxes:
                blur_region(out, b, pad=0.25, blocks=4)
            actions["text"] = "blur" if text_boxes else "none"
        if pol["face"] == "blur":
            for b in faces:
                blur_region(out, b, pad=0.3, blocks=6)
            actions["face"] = "blur" if faces else "none"
        T["blur_ms"] = (time.perf_counter() - t) * 1000
        det = {
            "timings": T,
            "faces": len(faces), "text_regions": len(text_boxes), "screens": len(screens),
            "text_pii_categories": text_cats,
            "_boxes": {"faces": [f[:4] for f in faces], "text": text_boxes, "screens": screens},
        }
        return out, det, actions


def draw_boxes(img, det):
    out = img.copy()
    colors = {"faces": (0, 0, 255), "text": (0, 200, 255), "screens": (255, 80, 0)}
    for k, boxes in det["_boxes"].items():
        for b in boxes:
            x, y, w, h = map(int, b[:4])
            cv2.rectangle(out, (x, y), (x + w, y + h), colors[k], 2)
            cv2.putText(out, k[:-1] if k != "text" else "text", (x, max(12, y - 4)),
                        cv2.FONT_HERSHEY_SIMPLEX, 0.45, colors[k], 1, cv2.LINE_AA)
    return out
