"""PrivateMedia tests. The Reachy Mini SDK is mocked; no daemon is required."""
import hashlib

import numpy as np

from roboveil.log import ChainLog, verify, sha256_bytes
from roboveil.media import PrivateMedia
from roboveil.vision import blur_region


class FakeMedia:
    def __init__(self, frame):
        self.frame = frame
        self.started = False

    def get_frame(self):
        return self.frame.copy()

    def start_recording(self):
        self.started = True

    def stop_recording(self):
        self.started = False

    def get_audio_sample(self):
        return np.zeros((1600, 2), dtype=np.float32)

    def get_input_audio_samplerate(self):
        return 16000


class StubDetector:
    def __init__(self, boxes):
        self.boxes = boxes
        self.calls = 0

    def __call__(self, frame):
        self.calls += 1
        return list(self.boxes)


def _color_frame():
    img = np.zeros((240, 320, 3), dtype=np.uint8)
    img[:] = (40, 80, 160)
    img[60:180, 100:200] = (200, 180, 140)
    return img


def test_blur_changes_injected_box():
    frame = _color_frame()
    box = (100, 60, 100, 120)
    out = frame.copy()
    blur_region(out, box, pad=0.1, blocks=6)
    assert out.shape == frame.shape
    assert not np.array_equal(out[80:160, 120:180], frame[80:160, 120:180])


def test_get_frame_logs_and_blurs(tmp_path):
    frame = _color_frame()
    log = ChainLog(tmp_path / "log.jsonl")
    det = StubDetector([(100, 60, 100, 120, 0.99)])
    private = PrivateMedia(FakeMedia(frame), log=log, detector=det, resolution=None, auto_detector=False)
    raw = private.get_raw_frame()
    assert raw.shape == (240, 320, 3)
    blurred = private.get_frame()
    assert blurred.shape == raw.shape
    assert det.calls >= 1
    assert not np.array_equal(blurred[80:160, 120:180], raw[80:160, 120:180])
    ok, msgs = verify(log.path)
    assert ok, msgs
    text = log.path.read_text()
    assert "frame_outbound" in text
    assert '"faces": 1' in text


def test_resolution_resize(tmp_path):
    frame = _color_frame()
    private = PrivateMedia(
        FakeMedia(frame),
        log=ChainLog(tmp_path / "log.jsonl"),
        detector=StubDetector([]),
        resolution=(160, 120),
        auto_detector=False,
    )
    out = private.get_frame()
    assert out.shape[1] == 160 and out.shape[0] == 120


def test_passthrough_audio_methods():
    media = FakeMedia(_color_frame())
    private = PrivateMedia(media, detector=StubDetector([]), auto_detector=False)
    private.start_recording()
    assert media.started is True
    assert private.get_input_audio_samplerate() == 16000
    sample = private.get_audio_sample()
    assert sample.shape[1] == 2
    private.stop_recording()


def test_jpeg_hash_matches_encode():
    frame = _color_frame()
    private = PrivateMedia(FakeMedia(frame), detector=StubDetector([]), auto_detector=False)
    payload = private.encode_jpeg(frame)
    assert hashlib.sha256(payload).hexdigest() == sha256_bytes(payload)
    assert payload[:2] == b"\xff\xd8"
