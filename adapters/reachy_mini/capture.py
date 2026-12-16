"""Reachy Mini capture (Layer 2).

This file reads frames and microphone samples. It does not redact, log, or
call a cloud API. ``session.py`` hands what this file returns to Layer 1.

Live mode uses the official Reachy Mini Python SDK. The import is inside
``ReachyMiniCapture.open`` so ``--mock`` and the test suite do not need the
package or a running daemon.

Documented calls (Python SDK reference and MediaManager docstrings):

- ``ReachyMini(media_backend=..., connection_mode=...)`` as a context manager.
  ``media_backend`` is ``default``, ``local``, ``webrtc``, or ``no_media``.
  ``connection_mode`` is ``localhost_only`` or ``network``.
- ``mini.media.get_frame()`` returns a uint8 BGR array of shape
  ``(height, width, 3)``, or ``None`` when the camera is not ready.
- ``mini.media.start_recording()``, ``get_audio_sample()``,
  ``stop_recording()``. ``get_audio_sample()`` returns float32 of shape
  ``(samples, 2)``, or ``None`` when no chunk is waiting.
- ``mini.media.get_input_audio_samplerate()`` and
  ``mini.media.get_input_channels()``.
- ``mini.goto_target(head=create_head_pose(...), duration=...)`` from
  ``reachy_mini.utils``, used only when ``--move-head`` is set.

Sources: https://huggingface.co/docs/reachy_mini/SDK/python-sdk
and ``MediaManager.get_frame`` / ``get_audio_sample`` in
``reachy_mini/media/media_manager.py``.
"""
from __future__ import annotations

import time
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
SYNTHETIC_IMAGE = ROOT / "data" / "faces" / "synthetic_livingroom.jpg"

# Same fictional line the PC demo uses. Spoken digits, not a live recording.
DEFAULT_UTTERANCE = (
    "hi my name is maria gonzalez and my number is three one five five five five zero one four two. "
    "what time does the office open tomorrow?"
)


class ReachyMiniSdkMissing(RuntimeError):
    """Raised when live capture is asked for and ``reachy_mini`` is not installed."""


class MockReachyCapture:
    """Same methods as the SDK media object, with no daemon and no robot.

    Frames come from the synthetic still in ``data/faces/`` (no real people).
    Audio is a silent float32 buffer with the documented stereo shape, so tests
    can check the capture contract. It is not speech. The session uses a
    scripted transcript in mock mode instead of sending this buffer anywhere.
    """

    kind = "mock"

    def __init__(self, sample_rate: int = 16000, seconds: float = 0.1):
        self.sample_rate = int(sample_rate)
        self._channels = 2
        n = max(1, int(self.sample_rate * float(seconds)))
        self._chunk = np.zeros((n, self._channels), dtype=np.float32)
        self._recording = False
        self._pending = False
        img = cv2.imread(str(SYNTHETIC_IMAGE)) if SYNTHETIC_IMAGE.exists() else None
        if img is None:
            img = np.full((360, 640, 3), 180, np.uint8)
            cv2.circle(img, (320, 160), 50, (90, 140, 200), -1)
        self._frame = img
        self.opened = False

    def open(self):
        self.opened = True
        return self

    def close(self):
        self.opened = False
        self._recording = False

    def __enter__(self):
        return self.open()

    def __exit__(self, exc_type, exc, tb):
        self.close()
        return False

    def describe(self) -> str:
        name = SYNTHETIC_IMAGE.name if SYNTHETIC_IMAGE.exists() else "drawn frame"
        return f"mock Reachy Mini capture ({name}, no daemon)"

    def get_frame(self):
        if not self.opened:
            return None
        frame = self._frame.copy()
        h, w = frame.shape[:2]
        stamp = time.strftime("%H:%M:%S", time.gmtime())
        cv2.rectangle(frame, (0, h - 28), (min(w, 420), h), (24, 24, 24), -1)
        cv2.putText(
            frame, f"MOCK  no daemon  {stamp} UTC",
            (8, h - 8), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (240, 240, 240), 1, cv2.LINE_AA,
        )
        return frame

    def start_recording(self):
        self._recording = True
        self._pending = True

    def stop_recording(self):
        self._recording = False
        self._pending = False

    def get_audio_sample(self):
        if not self._recording or not self._pending:
            return None
        self._pending = False
        return self._chunk.copy()

    def get_input_audio_samplerate(self) -> int:
        return self.sample_rate

    def get_input_channels(self) -> int:
        return self._channels

    def nudge_head(self) -> str:
        return "mock capture has no motors; head move skipped"


class ReachyMiniCapture:
    """Live capture through ``reachy_mini.ReachyMini``.

    The daemon must already be running (``reachy-mini-daemon --sim`` for the
    MuJoCo simulator, or the daemon on a real Reachy Mini). This class does
    not start the daemon.
    """

    kind = "reachy_mini"

    def __init__(self, media_backend: str = "default", connection_mode: str | None = None):
        self.media_backend = media_backend or "default"
        self.connection_mode = connection_mode or None
        self._cm = None
        self.mini = None
        self.opened = False

    def open(self):
        try:
            from reachy_mini import ReachyMini
        except ImportError as e:
            raise ReachyMiniSdkMissing(
                'reachy-mini is not installed. Install it with: pip install "reachy-mini[mujoco]"'
            ) from e

        kwargs = {"media_backend": self.media_backend}
        if self.connection_mode:
            kwargs["connection_mode"] = self.connection_mode
        try:
            cm = ReachyMini(**kwargs)
        except TypeError:
            # Older SDKs reject media_backend or connection_mode.
            cm = ReachyMini()
        self.mini = cm.__enter__()
        self._cm = cm
        self.opened = True
        return self

    def close(self):
        cm = self._cm
        self._cm = None
        self.mini = None
        self.opened = False
        if cm is not None:
            cm.__exit__(None, None, None)

    def __enter__(self):
        return self.open()

    def __exit__(self, exc_type, exc, tb):
        self.close()
        return False

    def describe(self) -> str:
        mode = self.connection_mode or "auto"
        return f"Reachy Mini daemon (media_backend={self.media_backend}, connection_mode={mode})"

    def _media(self):
        if self.mini is None:
            raise RuntimeError("Reachy Mini capture is not open.")
        media = getattr(self.mini, "media", None)
        if media is None:
            raise RuntimeError(
                "Reachy Mini has no media manager. Start the daemon without --no-media, "
                "and install GStreamer so the media server can start. "
                "See https://huggingface.co/docs/reachy_mini/SDK/gstreamer-installation"
            )
        return media

    def get_frame(self):
        return self._media().get_frame()

    def start_recording(self):
        return self._media().start_recording()

    def stop_recording(self):
        return self._media().stop_recording()

    def get_audio_sample(self):
        return self._media().get_audio_sample()

    def get_input_audio_samplerate(self):
        return self._media().get_input_audio_samplerate()

    def get_input_channels(self):
        return self._media().get_input_channels()

    def nudge_head(self) -> str:
        """Short documented head move, then back to rest. Does not touch media."""
        from reachy_mini.utils import create_head_pose

        mini = self.mini
        if mini is None:
            raise RuntimeError("Reachy Mini capture is not open.")
        mini.goto_target(
            head=create_head_pose(z=20, roll=10, mm=True, degrees=True),
            duration=0.8,
        )
        mini.goto_target(head=create_head_pose(), duration=0.8)
        return "head_move: ok"
