"""Camera privacy wrapper for any media source that provides get_frame().

This is Layer 1 code: it must not import a robot or camera SDK. Pass in a
duck-typed media object (for example a Reachy Mini mini.media from a Layer 2
adapter, or a test double).

PrivateMedia.get_frame() returns a face-blurred frame and writes a hash-chained
log entry for the outbound JPEG. get_raw_frame() returns the unblurred frame
for a local side-by-side view only; it is not logged as an outbound payload
and must not be sent to a cloud API.
"""
from __future__ import annotations

import cv2
import numpy as np

from roboveil.log import sha256_bytes
from roboveil.policy import load_policy
from roboveil.vision import FaceDetector, blur_region


def _resize(frame, resolution):
    if frame is None or resolution is None:
        return frame
    width, height = resolution
    if frame.shape[1] == width and frame.shape[0] == height:
        return frame
    return cv2.resize(frame, (int(width), int(height)), interpolation=cv2.INTER_AREA)


class PrivateMedia:
    """Wrap a media source so every frame leaving the device is face-blurred and logged.

    resolution: optional (width, height) applied before detection and blur.
    detector: inject a FaceDetector or a callable(frame) -> boxes, for tests.
    """

    def __init__(
        self,
        media,
        log=None,
        *,
        policy=None,
        detector=None,
        resolution=None,
        jpeg_quality=85,
        auto_detector=True,
    ):
        self.media = media
        self.log = log
        self.policy = policy if policy is not None else load_policy()
        self.resolution = resolution
        self.jpeg_quality = jpeg_quality
        self._detector = detector
        self._auto_detector = auto_detector

    @property
    def detector(self):
        if self._detector is None and self._auto_detector:
            self._detector = FaceDetector()
        return self._detector

    def _maybe_resize(self, frame):
        return _resize(frame, self.resolution)

    def get_raw_frame(self):
        """Unblurred frame, optionally resized. For local preview only."""
        if self.media is None:
            return None
        frame = self.media.get_frame()
        return self._maybe_resize(frame)

    def blur_frame(self, frame):
        """Return (blurred_copy, n_faces, boxes). Does not log."""
        if frame is None:
            return None, 0, []
        out = frame.copy()
        boxes = []
        if self.detector is not None:
            boxes = list(self.detector(frame) or [])
        action = self.policy.get("vision", {}).get("face", "blur")
        if action == "blur":
            for b in boxes:
                blur_region(out, b, pad=0.3, blocks=6)
        return out, len(boxes), boxes

    def encode_jpeg(self, frame) -> bytes:
        ok, buf = cv2.imencode(
            ".jpg",
            frame,
            [int(cv2.IMWRITE_JPEG_QUALITY), int(self.jpeg_quality)],
        )
        if not ok:
            raise RuntimeError("JPEG encode failed")
        return buf.tobytes()

    def get_frame(self):
        """Face-blurred frame. Logs a hash of the outbound JPEG when a log is set."""
        raw = self.get_raw_frame()
        if raw is None:
            return None
        blurred, n_faces, _boxes = self.blur_frame(raw)
        payload = self.encode_jpeg(blurred)
        digest = sha256_bytes(payload)
        if self.log is not None:
            action = self.policy.get("vision", {}).get("face", "blur")
            self.log.append(
                event="frame_outbound",
                detected={"faces": n_faces},
                actions={"face": action if n_faces else "none"},
                payload_sha256=digest,
                sent_to_cloud=False,
                extra={"width": int(blurred.shape[1]), "height": int(blurred.shape[0]), "bytes": len(payload)},
            )
        return blurred

    def start_recording(self):
        return self.media.start_recording()

    def stop_recording(self):
        return self.media.stop_recording()

    def get_audio_sample(self):
        return self.media.get_audio_sample()

    def get_input_audio_samplerate(self):
        return self.media.get_input_audio_samplerate()

    def get_input_channels(self):
        return self.media.get_input_channels()

    def __getattr__(self, name):
        return getattr(self.media, name)
