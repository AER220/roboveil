"""A failed cloud call (HTTP 401, 429, 500, network) must not blank Box 2.

/api/redact_and_send and /api/record_and_send return HTTP 200 with the local raw transcript,
the redacted cloud text, and a cloud_error string that never contains the API key. The failed
call still shows up in the outbound payload inspector.
"""
import io
import json
import time
import urllib.error

import pytest

pytest.importorskip("fastapi")
pytest.importorskip("httpx")

from fastapi.testclient import TestClient  # noqa: E402

from adapters.pc_demo.app import DemoConfig, create_app  # noqa: E402

FAKE_KEY = "sk-test-FAKEKEY-0123456789"


@pytest.fixture()
def client(tmp_path, monkeypatch):
    for k in ("ROBOVEIL_OPENAI_BASE_URL", "OPENAI_BASE_URL", "ROBOVEIL_OPENAI_API_KEY", "GEMINI_API_KEY"):
        monkeypatch.delenv(k, raising=False)
    monkeypatch.setenv("OPENAI_API_KEY", FAKE_KEY)
    cfg = DemoConfig(synthetic=True, backend="openai", outdir=tmp_path, fps=20, frame_log_interval_s=0.2)
    with TestClient(create_app(cfg)) as c:
        deadline = time.time() + 15
        while time.time() < deadline and c.get("/api/frame/blurred").status_code != 200:
            time.sleep(0.1)
        yield c


def _http_error(code, reason):
    def fake_urlopen(req, timeout=None):
        raise urllib.error.HTTPError(req.full_url, code, reason, {}, io.BytesIO(b'{"error":"bad key"}'))
    return fake_urlopen


TEXT = "Please call the number 685 9467. My name is maria gonzalez."


@pytest.mark.parametrize("code,reason", [(401, "Unauthorized"), (429, "Too Many Requests"), (500, "Internal Server Error")])
def test_cloud_http_error_still_returns_local_text(client, monkeypatch, code, reason):
    monkeypatch.setattr("urllib.request.urlopen", _http_error(code, reason))
    r = client.post("/api/redact_and_send", json={"text": TEXT, "send": True})
    assert r.status_code == 200, r.text
    d = r.json()
    assert d["raw_transcript_local_only"] == TEXT
    assert "685 9467" not in d["cloud_text"] and "<PHONE_NUMBER>" in d["cloud_text"]
    assert d["cloud_error"] and f"HTTP {code}" in d["cloud_error"]
    assert d["cloud_response"] is None and d["sent"] is False
    assert FAKE_KEY not in json.dumps(d)
    # Box 3 still records the failed call.
    recs = client.get("/api/inspector").json()["records"]
    assert recs and recs[0]["status"] == "error" and recs[0]["response_status"] == code
    assert d["inspector_records"] and d["inspector_records"][-1]["status"] == "error"
    if code == 401:
        assert "check OPENAI_API_KEY" in d["cloud_error"]


def test_network_error_is_handled(client, monkeypatch):
    def boom(req, timeout=None):
        raise urllib.error.URLError("connection refused")
    monkeypatch.setattr("urllib.request.urlopen", boom)
    r = client.post("/api/redact_and_send", json={"text": TEXT, "send": True})
    assert r.status_code == 200
    assert r.json()["cloud_error"] and r.json()["cloud_text"]


def test_record_path_handles_cloud_error(client, monkeypatch):
    monkeypatch.setattr("urllib.request.urlopen", _http_error(401, "Unauthorized"))
    r = client.post("/api/record_and_send", json={"seconds": 1, "send": True})
    assert r.status_code == 200, r.text
    d = r.json()
    assert d["raw_transcript_local_only"] and "cloud_text" in d
    assert d["cloud_error"] and "401" in d["cloud_error"]
    assert d["stt"]


def test_success_has_no_cloud_error(client, monkeypatch):
    class Resp:
        status = 200

        def read(self):
            return json.dumps({"choices": [{"message": {"content": "ok"}}]}).encode()

        def __enter__(self):
            return self

        def __exit__(self, *a):
            return False

    monkeypatch.setattr("urllib.request.urlopen", lambda req, timeout=None: Resp())
    d = client.post("/api/redact_and_send", json={"text": TEXT, "send": True}).json()
    assert d["cloud_error"] is None and d["sent"] is True


def test_key_is_scrubbed_from_error(client, monkeypatch):
    def leak(text):
        raise RuntimeError(f"upstream said key {FAKE_KEY} is invalid")
    monkeypatch.setattr(client.app.state.demo.cloud, "complete", leak)
    d = client.post("/api/redact_and_send", json={"text": TEXT, "send": True}).json()
    assert FAKE_KEY not in d["cloud_error"] and "[REDACTED]" in d["cloud_error"]


def test_chain_still_verifies_after_cloud_error(client, monkeypatch):
    monkeypatch.setattr("urllib.request.urlopen", _http_error(401, "Unauthorized"))
    client.post("/api/redact_and_send", json={"text": TEXT, "send": True})
    assert client.get("/api/verify").json()["ok"] is True


def test_dashboard_renders_cloud_error_in_box2(client):
    html = client.get("/").text
    assert 'id="cloudError"' in html and "r.cloud_error" in html
    assert "Cloud error: " in html
