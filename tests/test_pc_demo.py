import time

import pytest

pytest.importorskip("fastapi")
pytest.importorskip("httpx")

from fastapi.testclient import TestClient  # noqa: E402

from adapters.pc_demo.app import DemoConfig, create_app, parse_args  # noqa: E402


@pytest.fixture()
def client(tmp_path):
    cfg = DemoConfig(synthetic=True, backend="mock", outdir=tmp_path, fps=20, frame_log_interval_s=0.2)
    with TestClient(create_app(cfg)) as c:
        deadline = time.time() + 15
        while time.time() < deadline and c.get("/api/frame/blurred").status_code != 200:
            time.sleep(0.1)
        yield c


def test_cli_defaults():
    a = parse_args([])
    assert a.host == "127.0.0.1" and a.port == 8000 and a.camera == 0 and not a.synthetic
    a = parse_args(["--camera", "2", "--audio-device", "5", "--port", "8123", "--synthetic"])
    assert (a.camera, a.audio_device, a.port, a.synthetic) == (2, 5, 8123, True)


def test_index_and_status(client):
    r = client.get("/")
    assert r.status_code == 200 and "Outbound payload inspector" in r.text
    assert "\u2014" not in r.text and "\u2013" not in r.text
    assert "</script>" in r.text and "<\\/script>" not in r.text
    s = client.get("/api/status").json()
    assert s["synthetic"] is True and s["cloud"]["backend"] == "mock"
    assert s["verify"]["ok"] is True


def test_frames(client):
    for path in ("/api/frame/raw", "/api/frame/blurred"):
        r = client.get(path)
        assert r.status_code == 200 and r.headers["content-type"] == "image/jpeg"
        assert r.content[:3] == b"\xff\xd8\xff"


def test_redact_send_inspect_receipt(client):
    text = "my name is maria gonzalez and my number is three one five five five five zero one four two"
    r = client.post("/api/redact_and_send", json={"text": text}).json()
    assert r["sent"] is True and "<PHONE_NUMBER>" in r["cloud_text"] and "five five five" not in r["cloud_text"]
    assert r["inspector_records"][0]["raw_media_bytes_sent"] == 0
    ins = client.get("/api/inspector").json()
    assert ins["count"] == 1 and ins["records"][0]["body"] == r["cloud_text"]
    rec = client.get("/api/receipt.json").json()
    assert rec["chain"]["verify_log_ok"] is True
    assert rec["outbound"]["raw_media_bytes_sent"] == 0 and rec["outbound"]["payload_hashes_matched_in_log"] == 1
    assert rec["vision"]["frames_processed"] > 0
    html = client.get("/api/receipt.html")
    assert html.status_code == 200 and "Privacy / IRB Session Receipt" in html.text
    dl = client.get("/api/receipt.json?download=1")
    assert "attachment" in dl.headers.get("content-disposition", "")


def test_synthetic_record_path(client):
    r = client.post("/api/record_and_send", json={"seconds": 1}).json()
    assert "<PERSON>" in r["cloud_text"] and "<PHONE_NUMBER>" in r["cloud_text"]
    assert "scripted" in r["stt"]
