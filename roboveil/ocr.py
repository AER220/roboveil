"""Local OCR-based visual PII detector with motion tracking (Layer 1).

Uses PaddleOCR models through rapidocr-onnxruntime on CPU to detect and read
text in a camera frame, then passes each line (and adjacent line pairs) through
the PII engine to find personal data. Only bounding boxes and entity type counts
are returned; raw OCR text is a local temporary and is never stored, logged,
or returned from any method.

Between full OCR scans every cached box is moved with the pixels around it: a
local patch tracker finds corners in a region slightly larger than the box (so
the paper or envelope border counts, not just the glyphs), follows them with
pyramidal Lucas-Kanade optical flow (cv2.calcOpticalFlowPyrLK) and shifts the box
by the median flow, with a sub-pixel deadband so a steady hand gives a rock solid
bar. A still background cannot fool it, unlike whole-frame phase correlation,
which is kept only as a fallback when a patch has no trackable texture.

When a fresh OCR scan arrives its boxes are matched to the tracked ones (IoU) and
smoothed: OCR jitter inside a few pixels changes nothing, moderate moves are
blended with an EMA (always covering the new detection), and big jumps snap.

No camera, microphone, or device access happens here: frames are handed in by
the caller, so this module stays Layer 1.

Degrades gracefully when rapidocr-onnxruntime is not installed: RAPIDOCR_AVAILABLE
stays False and OCRRedactor raises ImportError on construction unless the caller
injects its own OCR callable with ocr_engine=.
"""
from __future__ import annotations

import threading

import numpy as np

try:  # cv2 is only used for image math (resize, phase correlation), never for capture.
    import cv2 as _cv2
except ImportError:  # pragma: no cover
    _cv2 = None

RAPIDOCR_AVAILABLE: bool = False
try:
    from rapidocr_onnxruntime import RapidOCR as _RapidOCR  # type: ignore
    RAPIDOCR_AVAILABLE = True
except ImportError:
    pass

TRACK_W, TRACK_H = 160, 120  # size of the downscaled grayscale tracking copy
PAD_MIN, PAD_MAX, PAD_FRACTION = 6, 12, 0.15


def _poly_to_box(poly) -> tuple[int, int, int, int]:
    pts = np.array(poly, dtype=np.float32)
    x0, y0 = pts.min(axis=0)
    x1, y1 = pts.max(axis=0)
    return int(x0), int(y0), int(x1 - x0), int(y1 - y0)


def _pad_box(box, pad_px, frame_shape):
    """Expand (x, y, w, h) by pad_px on each side, clamped to frame bounds.

    pad_px of None means proportional padding: PAD_FRACTION of the box height,
    clamped to [PAD_MIN, PAD_MAX] pixels. An explicit int (including 0) is used as is.
    """
    x, y, w, h = box
    if pad_px is None:
        pad = int(min(PAD_MAX, max(PAD_MIN, round(PAD_FRACTION * h))))
    else:
        pad = max(0, int(pad_px))
    x0 = int(round(x - pad))
    y0 = int(round(y - pad))
    x1 = int(round(x + w + pad))
    y1 = int(round(y + h + pad))
    if frame_shape is not None and len(frame_shape) >= 2:
        fh, fw = int(frame_shape[0]), int(frame_shape[1])
        x0, y0 = max(0, x0), max(0, y0)
        x1, y1 = min(fw, x1), min(fh, y1)
    else:
        x0, y0 = max(0, x0), max(0, y0)
    return x0, y0, max(0, x1 - x0), max(0, y1 - y0)


class OCRRedactor:
    """Detect PII in visible text, track it between scans, and return boxes to blur.

    Parameters
    ----------
    pii_engine:
        A roboveil.pii.PIIEngine instance. Shared with the caller; not owned here.
    skip_frames:
        Run the full OCR + PII pass once every this many scan() calls. On the
        frames in between, cached boxes are moved by the measured frame motion.
    pad_px:
        None (default) pads each box proportionally (15 percent of its height,
        clamped to 6..12 px). An int is used as the exact padding; 0 gives the
        tight OCR box, which keeps tests deterministic.
    persist_scans:
        Consecutive empty OCR scans to keep holding previously detected PII
        boxes before clearing them (fail-closed anti-flicker).
    blur_expand_on_motion:
        Extra pixels added around each box while significant motion is seen, so
        fast shaking does not expose the edges.
    max_shift_px:
        Frame-to-frame shifts larger than this are treated as unreliable: the
        boxes are held in place and the motion margin is applied.
    ocr_engine:
        Optional callable frame -> (results, elapsed) in RapidOCR format. Lets
        callers (and tests) run without rapidocr-onnxruntime.
    """

    def __init__(
        self,
        pii_engine,
        skip_frames: int = 3,
        pad_px: int | None = None,
        persist_scans: int = 3,
        blur_expand_on_motion: int = 4,
        max_shift_px: float = 80.0,
        ocr_engine=None,
        min_track_response: float = 0.05,
        motion_threshold_px: float = 2.0,
        track_margin_px: int = 30,
        motion_deadband_px: float = 1.0,
        max_track_px: float = 60.0,
        max_flow_error: float = 60.0,
        match_iou: float = 0.25,
        smooth_deadband_px: float = 4.0,
        snap_px: float = 25.0,
        ema_pos: float = 0.45,
        ema_size: float = 0.35,
    ) -> None:
        if ocr_engine is not None:
            self._ocr = ocr_engine
        else:
            if not RAPIDOCR_AVAILABLE:
                raise ImportError(
                    "rapidocr-onnxruntime is not installed; "
                    "install it with: pip install rapidocr-onnxruntime"
                )
            self._ocr = _RapidOCR()
            self._ocr.use_angle_cls = False
            self._ocr.use_cls = False
        self.pii = pii_engine
        self.skip_frames = max(1, int(skip_frames))
        self.pad_px = None if pad_px is None else max(0, int(pad_px))
        self.persist_scans = max(0, int(persist_scans))
        self.blur_expand_on_motion = max(0, int(blur_expand_on_motion))
        self.max_shift_px = float(max_shift_px)
        self.min_track_response = float(min_track_response)
        self.motion_threshold_px = float(motion_threshold_px)
        self.track_margin_px = max(8, int(track_margin_px))
        self.motion_deadband_px = float(motion_deadband_px)
        self.max_track_px = float(max_track_px)
        self.max_flow_error = float(max_flow_error)
        self.match_iou = float(match_iou)
        self.smooth_deadband_px = float(smooth_deadband_px)
        self.snap_px = float(snap_px)
        self.ema_pos = float(ema_pos)
        self.ema_size = float(ema_size)
        self._call_count = 0
        # Parallel to _cached_boxes: [missed_scans, pending_dx, pending_dy] per box.
        self._box_state: list[list[float]] = []
        self._prev_gray = None
        # Unpadded (x, y, w, h) float boxes in frame pixels; padding is applied on output.
        self._cached_boxes: list[tuple[float, float, float, float]] = []
        self._cached_counts: dict[str, int] = {}
        self._prev_small = None
        self._motion_hold = 0
        self._last_shift = (0.0, 0.0)
        self._hann: dict[tuple[int, int], object] = {}
        self._lock = threading.Lock()

    # ------------------------------------------------------------ OCR + PII
    def _run(self, frame) -> tuple[list, dict[str, int]]:
        """Full OCR recognition + PII analysis on one frame.

        Raw text strings are discarded immediately after analysis. Only unpadded
        box coordinates and entity type counts are returned.
        """
        try:
            res, _ = self._ocr(frame)
        except Exception:
            return [], {}
        if not res:
            return [], {}

        lines: list[tuple[tuple, str]] = []
        for item in res:
            try:
                box = _poly_to_box(item[0])
                text = str(item[1]) if len(item) > 1 else ""
            except Exception:
                continue
            if text.strip():
                lines.append((box, text))

        if not lines:
            return [], {}

        pii_indices: set[int] = set()
        counts: dict[str, int] = {}

        def _flag(text: str, idxs: list[int]) -> None:
            spans = self.pii.analyze(text)
            if not spans:
                return
            for _, _, cat, _ in spans:
                counts[cat] = counts.get(cat, 0) + 1
            for i in idxs:
                pii_indices.add(i)

        for i, (_, text) in enumerate(lines):
            _flag(text, [i])

        for i in range(len(lines) - 1):
            text_i = lines[i][1]
            combined = text_i + " " + lines[i + 1][1]
            boundary = len(text_i)
            for s, e, cat, _ in self.pii.analyze(combined):
                # Only mark both neighbors when the span truly straddles the line
                # break: it must start inside line i and end inside line i+1.
                if s < boundary and e > boundary + 1:
                    counts[cat] = counts.get(cat, 0) + 1
                    pii_indices.add(i)
                    pii_indices.add(i + 1)

        boxes = [tuple(float(v) for v in lines[i][0]) for i in sorted(pii_indices)]
        return boxes, counts

    # ------------------------------------------------------------ motion tracking
    @staticmethod
    def _small_gray(frame):
        """Downscaled float32 grayscale copy (TRACK_W x TRACK_H) used only for tracking."""
        if _cv2 is None:
            return None
        arr = np.asarray(frame)
        if arr.ndim == 3:
            gray = _cv2.cvtColor(arr, _cv2.COLOR_BGR2GRAY) if arr.shape[2] == 3 else arr[..., 0]
        else:
            gray = arr
        return _cv2.resize(gray, (TRACK_W, TRACK_H), interpolation=_cv2.INTER_AREA).astype(np.float32)

    def _track_roi(self, frame_shape) -> tuple[int, int, int, int]:
        """Region (x0, y0, x1, y1) in tracking-image pixels around the cached boxes."""
        fh, fw = int(frame_shape[0]), int(frame_shape[1])
        sx, sy = TRACK_W / float(fw), TRACK_H / float(fh)
        xs0 = min(b[0] for b in self._cached_boxes) * sx
        ys0 = min(b[1] for b in self._cached_boxes) * sy
        xs1 = max(b[0] + b[2] for b in self._cached_boxes) * sx
        ys1 = max(b[1] + b[3] for b in self._cached_boxes) * sy
        mx = max(12.0, 0.5 * (xs1 - xs0))
        my = max(12.0, 0.5 * (ys1 - ys0))
        x0, y0 = int(max(0, xs0 - mx)), int(max(0, ys0 - my))
        x1, y1 = int(min(TRACK_W, xs1 + mx)), int(min(TRACK_H, ys1 + my))
        if x1 - x0 < 32:
            x0, x1 = max(0, min(x0, TRACK_W - 32)), min(TRACK_W, max(x1, 32))
        if y1 - y0 < 32:
            y0, y1 = max(0, min(y0, TRACK_H - 32)), min(TRACK_H, max(y1, 32))
        return x0, y0, x1, y1

    def _estimate_shift(self, frame, update: bool = True) -> tuple[float, float]:
        """Return (dx, dy) in frame pixels: how far the scene near the cached boxes moved
        since the previous frame (positive dx means content moved right, positive dy down).

        Uses cv2.phaseCorrelate on small grayscale crops with a Hann window. Any failure,
        weak correlation, or a shift above max_shift_px returns (0.0, 0.0); the second
        case also sets the motion hold so the blur margin grows.
        """
        cur = self._small_gray(frame)
        prev = self._prev_small
        if update:
            self._prev_small = cur
        if cur is None or prev is None or _cv2 is None:
            return 0.0, 0.0
        try:
            shape = np.asarray(frame).shape
            fh, fw = int(shape[0]), int(shape[1])
            if self._cached_boxes:
                x0, y0, x1, y1 = self._track_roi(shape)
            else:
                x0, y0, x1, y1 = 0, 0, TRACK_W, TRACK_H
            a = np.ascontiguousarray(prev[y0:y1, x0:x1])
            b = np.ascontiguousarray(cur[y0:y1, x0:x1])
            if a.shape != b.shape or min(a.shape) < 8:
                return 0.0, 0.0
            if float(a.std()) < 1.0 or float(b.std()) < 1.0:
                return 0.0, 0.0  # flat image: nothing to track
            key = (a.shape[1], a.shape[0])
            win = self._hann.get(key)
            if win is None:
                win = _cv2.createHanningWindow(key, _cv2.CV_32F)
                self._hann[key] = win
            (sx_, sy_), response = _cv2.phaseCorrelate(a, b, win)
            if not (np.isfinite(sx_) and np.isfinite(sy_)) or response < self.min_track_response:
                return 0.0, 0.0
            dx, dy = float(sx_) * fw / TRACK_W, float(sy_) * fh / TRACK_H
        except Exception:
            return 0.0, 0.0
        if abs(dx) > self.max_shift_px or abs(dy) > self.max_shift_px:
            self._motion_hold = self.skip_frames + 1
            return 0.0, 0.0
        return dx, dy

    @staticmethod
    def _shift_boxes(boxes, dx: float, dy: float, frame_shape=None) -> list:
        """Move (x, y, w, h) boxes by (dx, dy) and clamp them to the frame. Boxes that leave
        the frame completely are dropped."""
        out = []
        for x, y, w, h in boxes:
            x0, y0, x1, y1 = x + dx, y + dy, x + dx + w, y + dy + h
            if frame_shape is not None and len(frame_shape) >= 2:
                fh, fw = float(frame_shape[0]), float(frame_shape[1])
                x0, y0 = max(0.0, x0), max(0.0, y0)
                x1, y1 = min(fw, x1), min(fh, y1)
            if x1 - x0 < 1.0 or y1 - y0 < 1.0:
                continue
            out.append((x0, y0, x1 - x0, y1 - y0))
        return out

    def _render(self, frame_shape) -> list:
        extra = self.blur_expand_on_motion if self._motion_hold > 0 else 0
        out = []
        for box in self._cached_boxes:
            if self.pad_px is None:
                base = int(min(PAD_MAX, max(PAD_MIN, round(PAD_FRACTION * box[3]))))
            else:
                base = self.pad_px
            out.append(_pad_box(box, base + extra, frame_shape))
        return [b for b in out if b[2] > 0 and b[3] > 0]

    # ------------------------------------------------------------ local patch tracking
    @staticmethod
    def _gray_u8(frame):
        """Full-resolution uint8 grayscale view of a frame, used only for local tracking."""
        if _cv2 is None:
            return None
        arr = np.asarray(frame)
        if arr.ndim == 3:
            if arr.shape[2] == 3:
                return _cv2.cvtColor(arr, _cv2.COLOR_BGR2GRAY)
            return np.ascontiguousarray(arr[..., 0])
        return arr

    def _track_box_lk(self, prev_gray, gray, box):
        """Median (dx, dy) of the pixels around one box, or None when it cannot be tracked.

        Features are taken inside a region expanded by track_margin_px on every side (so the
        paper or envelope border counts, not only the glyphs), found with goodFeaturesToTrack
        on the previous frame (a regular grid when the surface is too flat) and followed to
        the current frame with pyramidal Lucas-Kanade optical flow.
        """
        fh, fw = prev_gray.shape[:2]
        m = self.track_margin_px
        x, y, w, h = box
        x0, y0 = int(max(0, np.floor(x - m))), int(max(0, np.floor(y - m)))
        x1, y1 = int(min(fw, np.ceil(x + w + m))), int(min(fh, np.ceil(y + h + m)))
        if x1 - x0 < 8 or y1 - y0 < 8:
            return None
        roi = np.ascontiguousarray(prev_gray[y0:y1, x0:x1])
        pts = None
        try:
            corners = _cv2.goodFeaturesToTrack(roi, maxCorners=80, qualityLevel=0.01,
                                               minDistance=4, blockSize=5)
            if corners is not None and len(corners) >= 4:
                pts = corners.reshape(-1, 2).astype(np.float32)
        except Exception:
            pts = None
        if pts is None:
            gx = np.linspace(min(3, (x1 - x0) / 2.0), max(x1 - x0 - 3, (x1 - x0) / 2.0), 6)
            gy = np.linspace(min(3, (y1 - y0) / 2.0), max(y1 - y0 - 3, (y1 - y0) / 2.0), 5)
            pts = np.array([(a, b) for b in gy for a in gx], dtype=np.float32)
        p0 = (pts + np.array([x0, y0], dtype=np.float32)).reshape(-1, 1, 2).astype(np.float32)
        try:
            p1, st, err = _cv2.calcOpticalFlowPyrLK(
                prev_gray, gray, p0, None, winSize=(15, 15), maxLevel=2,
                criteria=(_cv2.TERM_CRITERIA_EPS | _cv2.TERM_CRITERIA_COUNT, 20, 0.03))
        except Exception:
            return None
        if p1 is None or st is None:
            return None
        ok = st.reshape(-1) == 1
        if err is not None:
            e = err.reshape(-1)
            ok &= np.isfinite(e) & (e < self.max_flow_error)
        if int(ok.sum()) < 3:
            return None
        flow = (p1.reshape(-1, 2) - p0.reshape(-1, 2))[ok]
        med = np.median(flow, axis=0)
        # Drop outliers (points that slid along an edge or jumped) and take the median again.
        keep = np.hypot(flow[:, 0] - med[0], flow[:, 1] - med[1]) <= 3.0
        if int(keep.sum()) >= 3:
            med = np.median(flow[keep], axis=0)
        dx, dy = float(med[0]), float(med[1])
        if not (np.isfinite(dx) and np.isfinite(dy)):
            return None
        return dx, dy

    def _follow_motion(self, frame, frame_shape) -> tuple[float, float]:
        """Move every cached box with the pixels around it. Returns the largest (dx, dy) applied."""
        gray = self._gray_u8(frame)
        prev_gray = self._prev_gray
        cur_small_prev = self._prev_small
        self._prev_gray = gray
        best = (0.0, 0.0)
        if (not self._cached_boxes or gray is None or prev_gray is None or _cv2 is None
                or prev_gray.shape != gray.shape):
            self._prev_small = self._small_gray(frame)
            return best
        fallback = None
        new_boxes, new_state = [], []
        for box, st in zip(self._cached_boxes, self._box_state):
            shift = self._track_box_lk(prev_gray, gray, box)
            if shift is None:
                if fallback is None:
                    # Whole-neighborhood phase correlation, only when local tracking fails.
                    self._prev_small = cur_small_prev
                    fallback = self._estimate_shift(frame, update=False)
                shift = fallback
            dx, dy = shift
            mag = float(np.hypot(dx, dy))
            if mag > self.max_track_px:
                dx, dy = dx * self.max_track_px / mag, dy * self.max_track_px / mag
                self._motion_hold = self.skip_frames + 1
            # Sub-pixel motion is held back and accumulated: a steady hand gives a rock solid
            # bar, a slow drift still catches up once it adds up to a full pixel.
            px, py = st[1] + dx, st[2] + dy
            if float(np.hypot(px, py)) < self.motion_deadband_px:
                moved = []
                new_boxes.append(box)
                new_state.append([st[0], px, py])
            else:
                moved = self._shift_boxes([box], px, py, frame_shape)
                if moved:
                    new_boxes.append(moved[0])
                    new_state.append([st[0], 0.0, 0.0])
                if float(np.hypot(px, py)) > float(np.hypot(*best)):
                    best = (px, py)
        self._cached_boxes, self._box_state = new_boxes, new_state
        self._prev_small = self._small_gray(frame)
        if not self._cached_boxes:
            self._cached_counts = {}
        return best

    # ------------------------------------------------------------ box matching + smoothing
    @staticmethod
    def _iou(a, b) -> float:
        ax0, ay0, ax1, ay1 = a[0], a[1], a[0] + a[2], a[1] + a[3]
        bx0, by0, bx1, by1 = b[0], b[1], b[0] + b[2], b[1] + b[3]
        iw, ih = min(ax1, bx1) - max(ax0, bx0), min(ay1, by1) - max(ay0, by0)
        if iw <= 0 or ih <= 0:
            return 0.0
        inter = iw * ih
        union = a[2] * a[3] + b[2] * b[3] - inter
        return float(inter / union) if union > 0 else 0.0

    def _is_same_box(self, old, new) -> bool:
        """IoU >= match_iou, or overlapping boxes whose centers are close."""
        iou = self._iou(old, new)
        if iou >= self.match_iou:
            return True
        if iou <= 0.0:
            return False
        dist = float(np.hypot((old[0] + old[2] / 2) - (new[0] + new[2] / 2),
                              (old[1] + old[3] / 2) - (new[1] + new[3] / 2)))
        return dist <= self.snap_px

    def _smooth_box(self, old, new) -> tuple[float, float, float, float]:
        """Blend a tracked box with a fresh OCR box for the same text.

        Tiny differences (OCR jitter) keep the old box exactly. Moderate ones are blended
        with an EMA and then grown to cover the new detection so PII never peeks out. Large
        ones (fast hand motion) snap straight to the new detection.
        """
        ocx, ocy = old[0] + old[2] / 2.0, old[1] + old[3] / 2.0
        ncx, ncy = new[0] + new[2] / 2.0, new[1] + new[3] / 2.0
        shift = float(np.hypot(ncx - ocx, ncy - ocy))
        dsize = max(abs(new[2] - old[2]), abs(new[3] - old[3]))
        if shift <= self.smooth_deadband_px and dsize <= self.smooth_deadband_px:
            return old
        if shift > self.snap_px:
            return new
        cx = ocx + self.ema_pos * (ncx - ocx)
        cy = ocy + self.ema_pos * (ncy - ocy)
        w = old[2] + self.ema_size * (new[2] - old[2])
        h = old[3] + self.ema_size * (new[3] - old[3])
        x0 = min(cx - w / 2.0, new[0])
        y0 = min(cy - h / 2.0, new[1])
        x1 = max(cx + w / 2.0, new[0] + new[2])
        y1 = max(cy + h / 2.0, new[1] + new[3])
        return x0, y0, x1 - x0, y1 - y0

    def _merge_scan(self, boxes, counts) -> None:
        """Fold a fresh OCR result into the tracked boxes (match, smooth, hold, add)."""
        old_boxes, old_state = list(self._cached_boxes), list(self._box_state)
        pairs = sorted(
            ((self._iou(o, n), i, j) for i, o in enumerate(old_boxes) for j, n in enumerate(boxes)),
            reverse=True,
        )
        match: dict[int, int] = {}
        used_old: set[int] = set()
        for _, i, j in pairs:
            if j in match or i in used_old:
                continue
            if self._is_same_box(old_boxes[i], boxes[j]):
                match[j] = i
                used_old.add(i)
        merged, state = [], []
        for j, n in enumerate(boxes):
            if j in match:
                merged.append(self._smooth_box(old_boxes[match[j]], n))
                state.append([0, 0.0, 0.0])
            else:
                merged.append(n)
                state.append([0, 0.0, 0.0])
        for i, o in enumerate(old_boxes):
            if i in used_old:
                continue
            misses = old_state[i][0] + 1
            if misses <= self.persist_scans:  # anti-flicker: hold briefly missed boxes
                merged.append(o)
                state.append([misses, old_state[i][1], old_state[i][2]])
        self._cached_boxes, self._box_state = merged, state
        self._cached_counts = dict(counts)

    def _miss_scan(self) -> None:
        """An OCR pass found nothing: hold boxes for persist_scans scans, then clear."""
        keep_b, keep_s = [], []
        for b, st in zip(self._cached_boxes, self._box_state):
            misses = st[0] + 1
            if misses <= self.persist_scans:
                keep_b.append(b)
                keep_s.append([misses, st[1], st[2]])
        self._cached_boxes, self._box_state = keep_b, keep_s
        if not keep_b:
            self._cached_counts = {}

    # ------------------------------------------------------------ public API
    def scan(self, frame) -> tuple[list, dict[str, int]]:
        """Return (pii_boxes, entity_counts) for this frame, as padded integer (x, y, w, h).

        Every skip_frames calls a full OCR + PII pass runs; on the calls in between each
        cached box follows the pixels around it (local optical flow). Fresh OCR boxes are
        matched to the tracked ones and smoothed so the bar does not dance. Boxes missed by
        OCR are held for up to persist_scans scans so glare or brief motion does not flash
        raw PII. Thread-safe.
        """
        with self._lock:
            frame_shape = getattr(frame, "shape", None)
            self._call_count += 1
            dx, dy = self._follow_motion(frame, frame_shape) if frame_shape is not None else (0.0, 0.0)
            self._last_shift = (dx, dy)
            if self._motion_hold > 0:
                self._motion_hold -= 1
            if abs(dx) >= self.motion_threshold_px or abs(dy) >= self.motion_threshold_px:
                self._motion_hold = self.skip_frames + 1
            if (self._call_count - 1) % self.skip_frames == 0:
                boxes, counts = self._run(frame)
                if boxes:
                    self._merge_scan(boxes, counts)
                else:
                    self._miss_scan()
            return self._render(frame_shape), dict(self._cached_counts)
