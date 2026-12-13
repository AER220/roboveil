import numpy as np

from roboveil.cloud import CloudAdapter
from roboveil.log import ChainLog, verify
from roboveil.pii import PIIEngine
from roboveil.speech import SpeechVeil
from roboveil.stt import ScriptedSTT, make_stt


def test_scripted_stt_and_redaction(tmp_path):
    text = "Please call 315-555-0142. My SSN is 000-12-3456."
    log = ChainLog(tmp_path / "log.jsonl")
    cloud = CloudAdapter(backend="mock", mock_dir=str(tmp_path / "cloud"))
    veil = SpeechVeil(
        pii_engine=PIIEngine(use_presidio=False),
        stt=ScriptedSTT(text),
        cloud=cloud,
        log=log,
    )
    audio = np.zeros(16000, dtype=np.float32)
    result = veil.process_audio(audio, sample_rate=16000, send=True)
    assert "315-555-0142" not in result["cloud_text"]
    assert "000-12-3456" not in result["cloud_text"]
    assert "<PHONE_NUMBER>" in result["cloud_text"]
    assert "<US_SSN>" in result["cloud_text"]
    inbox = (tmp_path / "cloud" / "cloud_inbox.jsonl").read_text()
    assert "315-555-0142" not in inbox
    assert "000-12-3456" not in inbox
    assert "<PHONE_NUMBER>" in inbox
    ok, msgs = verify(log.path, tmp_path / "cloud" / "cloud_inbox.jsonl")
    assert ok, msgs
    # Log must not contain the raw numbers either.
    raw_log = log.path.read_text()
    assert "000-12-3456" not in raw_log
    assert "315-555-0142" not in raw_log


def test_health_sentence_is_kept_local():
    veil = SpeechVeil(pii_engine=PIIEngine(use_presidio=False))
    result = veil.process_text("I take metformin for diabetes.", send=False)
    assert result["n_kept_local"] == 1
    assert result["cloud_text"] == ""


def test_clean_text_is_sent_unchanged():
    veil = SpeechVeil(pii_engine=PIIEngine(use_presidio=False))
    result = veil.clean_text("What time does the lab open tomorrow?")
    assert result["cloud_text"] == "What time does the lab open tomorrow?"
    assert result["counts"] == {}


def test_make_stt_scripted():
    stt = make_stt("scripted", text="hello")
    assert stt.transcribe(np.zeros(10)) == "hello"


def test_unknown_stt_backend():
    import pytest

    with pytest.raises(ValueError):
        make_stt("not-a-real-backend")
