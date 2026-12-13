"""Frame sources for the PC adapter (Layer 2). Camera capture lives here, not in roboveil/."""
from __future__ import annotations

import sys
import time
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
SYNTHETIC_IMAGE = ROOT / "data" / "faces" / "synthetic_livingroom.jpg"


class WebcamSource:
    """USB webcam through OpenCV. Frames stay in RAM."""

    kind = "webcam"

    def __init__(self, index: int = 0, width: int = 640, height: int = 480):
        self.index = int(index)
        backend = cv2.CAP_DSHOW if sys.platform.startswith("win") else cv2.CAP_ANY
        self.cap = cv2.VideoCapture(self.index, backend)
        if self.cap is not None and self.cap.isOpened():
            self.cap.set(cv2.CAP_PROP_FRAME_WIDTH, width)
            self.cap.set(cv2.CAP_PROP_FRAME_HEIGHT, height)

    @property
    def ok(self) -> bool:
        return self.cap is not None and self.cap.isOpened()

    def get_frame(self):
        if not self.ok:
            return None
        ok, frame = self.cap.read()
        return frame if ok else None

    def describe(self) -> str:
        return f"USB camera index {self.index}"

    def close(self):
        if self.cap is not None:
            self.cap.release()


class SyntheticSource:
    """Synthetic test frames (no real people) for headless runs or when no webcam is found."""

    kind = "synthetic"

    def __init__(self, width: int = 640, height: int = 480):
        img = cv2.imread(str(SYNTHETIC_IMAGE)) if SYNTHETIC_IMAGE.exists() else None
        if img is None:
            img = np.full((height, width, 3), 200, np.uint8)
            cv2.circle(img, (width // 2, height // 2), 60, (120, 160, 200), -1)
        self.base = img
        self.t0 = time.time()

    ok = True

    def get_frame(self):
        frame = self.base.copy()
        h, w = frame.shape[:2]
        stamp = f"SYNTHETIC TEST FRAME  t={time.time() - self.t0:6.1f}s"
        cv2.rectangle(frame, (0, h - 24), (w, h), (30, 30, 30), -1)
        cv2.putText(frame, stamp, (8, h - 7), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1, cv2.LINE_AA)
        return frame

    def describe(self) -> str:
        return f"synthetic test frames ({SYNTHETIC_IMAGE.name})"

    def close(self):
        pass


def probe_cameras(max_index: int = 4) -> list[dict]:
    found = []
    for i in range(max_index + 1):
        src = WebcamSource(i)
        try:
            if src.ok and src.get_frame() is not None:
                found.append({"index": i, "label": f"Camera {i}"})
        finally:
            src.close()
    return found
