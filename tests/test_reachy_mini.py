"""Reachy Mini adapter tests. Mock capture only: no daemon, no microphone, no reachy_mini import."""
import json
import sys
from pathlib import Path

import cv2
import numpy as np

from adapters.reachy_mini.capture import MockReachyCapture
from adapters.reachy_mini.session import ReachyMiniSession, SessionConfig, main, parse_args
from roboveil.ocr import OCRRedactor
from roboveil.pii import PIIEngine
from roboveil.vision import REDACTION_FILL_BGR

ROOT = Path(__file__).resolve().parent.parent


def _cfg(tmp_path, **kwargs):
    base = dict(mock=True, frames=1, seconds=0.05, frame_wait_s=0.0, outdir=tmp_path, backend="mock", ocr=False)
    base.update(kwargs)
    return SessionConfig(**base)


def test_readme_adapter_section():
    text = (ROOT / "README.md").read_text()
    start = text.index("## Reachy Mini adapter")
    section = text[start:text.index("\n## ", start + 4)]
    assert "python -m adapters.reachy_mini" in section
    assert "--mock" in section
    assert "A ROS 2 adapter is planned next." in section
    assert "helps meet privacy and IRB requirements" in section
    banned = "compl" + "iant"
    assert banned not in section.lower()
    assert "\u2014" not in section and "\u2013" not in section


def test_capture_module_imports_sdk_lazily():
    src = (ROOT / "adapters" / "reachy_mini" / "capture.py").read_text()
    for line in src.splitlines():
        stripped = line.lstrip()
        if stripped.startswith("from reachy_mini") or stripped.startswith("import reachy_mini"):
            assert line.startswith(" ") or line.startswith("\t"), line


def test_mock_audio_and_frame_match_sdk_shapes():
    cap = MockReachyCapture().open()
    try:
        frame = cap.get_frame()
        assert frame is not None
        assert frame.dtype == np.uint8 and frame.ndim == 3 and frame.shape[2] == 3
        cap.start_recording()
        sample = cap.get_audio_sample()
        assert sample is not None
        assert sample.dtype == np.float32 and sample.ndim == 2 and sample.shape[1] == 2
        assert cap.get_audio_sample() is None
        assert cap.get_input_audio_samplerate() == 16000
        assert cap.get_input_channels() == 2
        cap.stop_recording()
    finally:
        cap.close()


def test_mock_run_redacts_transcript_and_writes_receipt(tmp_path):
    before = set(sys.modules)
    summary = ReachyMiniSession(_cfg(tmp_path)).run()
    added = set(sys.modules) - before
    assert not any(name == "reachy_mini" or name.startswith("reachy_mini.") for name in added)

    assert summary["frames"] == 1
    assert summary["faces_blurred"] > 0
    assert summary["verify_log"] == "PASS"
    assert summary["raw_media_bytes_sent"] == 0
    assert summary["transcript_source"] == "scripted_mock"
    assert summary["utterance_sent"] is True
    cloud = summary["cloud_text"]
    assert "<PHONE_NUMBER>" in cloud and "five five five" not in cloud
    assert "<PERSON>" in cloud and "maria" not in cloud.lower()

    log_text = Path(summary["dir"], "roboveil_log.jsonl").read_text()
    assert "maria" not in log_text.lower()
    assert "five five five" not in log_text
    assert "gonzalez" not in log_text.lower()
    inbox = Path(summary["dir"], "cloud", "cloud_inbox.jsonl").read_text()
    assert "five five five" not in inbox
    assert "<PHONE_NUMBER>" in inbox

    receipt = summary["receipt"]
    assert receipt["vision"]["frames_processed"] == 1
    assert receipt["vision"]["faces_blurred"] > 0
    assert receipt["speech_text"]["utterances_sent_to_cloud"] == 1
    assert receipt["outbound"]["zero_raw_media_verified"] is True
    assert "Privacy / IRB" in Path(summary["dir"]).joinpath(f"receipt_{summary['session_id']}.html").read_text()

    raw = cv2.imread(str(Path(summary["dir"]) / "raw.jpg"))
    blurred = cv2.imread(str(Path(summary["dir"]) / "blurred.jpg"))
    assert raw is not None and blurred is not None
    assert raw.shape == blurred.shape
    assert np.any(raw != blurred)
    assert Path(summary["side_by_side"]).is_file()


def test_on_camera_pii_is_covered(tmp_path):
    pii = PIIEngine(use_presidio=False, use_ner=False)
    poly = [[30, 40], [240, 40], [240, 96], [30, 96]]
    ocr = OCRRedactor(
        pii, skip_frames=1, pad_px=0,
        ocr_engine=lambda img: ([(poly, "SSN 000-12-3456", 0.95)], None),
    )
    summary = ReachyMiniSession(_cfg(tmp_path, ocr=True), ocr=ocr).run()
    assert summary["pii_text_boxes"] >= 1
    assert summary["receipt"]["vision"]["pii_text_boxes_blurred"] >= 1
    blurred = cv2.imread(str(Path(summary["dir"]) / "blurred.jpg"))
    pixel = blurred[55, 48].astype(int)
    # JPEG round-trip nudges a flat fill by a few levels. The bar is still the redaction color.
    assert np.max(np.abs(pixel - np.array(REDACTION_FILL_BGR))) <= 12
    log_text = Path(summary["dir"], "roboveil_log.jsonl").read_text()
    assert "000-12-3456" not in log_text
    saved = json.loads(Path(summary["dir"], "run_summary.json").read_text())
    assert "000-12-3456" not in json.dumps(saved)


def test_cli_mock_and_parse(tmp_path):
    args = parse_args(["--mock", "--frames", "2", "--connection-mode", "network", "--no-ocr"])
    assert args.mock and args.frames == 2 and args.connection_mode == "network" and args.no_ocr
    rc = main(["--mock", "--frames", "1", "--seconds", "0.05", "--no-ocr", "--out", str(tmp_path)])
    assert rc == 0
    receipts = list(tmp_path.rglob("receipt_*.json"))
    assert len(receipts) == 1
    body = json.loads(receipts[0].read_text())
    assert body["outbound"]["raw_media_bytes_sent"] == 0
    assert body["chain"]["verify_log_status"] == "PASS"


def test_missing_sdk_returns_2(monkeypatch, tmp_path):
    monkeypatch.setitem(sys.modules, "reachy_mini", None)
    rc = main(["--frames", "1", "--seconds", "0.01", "--no-ocr", "--out", str(tmp_path)])
    assert rc == 2
