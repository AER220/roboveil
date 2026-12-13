import json
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer

import pytest

from roboveil.cloud import CloudAdapter
from roboveil.cloud_mock import MockCloud
from roboveil.inspector import PayloadInspector, RawMediaBlocked, sanitize_headers, scan_raw_media
from roboveil.log import ChainLog, verify
from roboveil.speech import SpeechVeil


def test_sanitize_headers():
    h = sanitize_headers({"Authorization": "Bearer sk-secret", "x-api-key": "abc", "Content-Type": "application/json"})
    assert h["Authorization"] == "[REDACTED]" and h["x-api-key"] == "[REDACTED]"
    assert h["Content-Type"] == "application/json"


def test_scan_raw_media():
    assert scan_raw_media(b"hello <PERSON>")["raw_media_bytes"] == 0
    assert scan_raw_media(b"\xff\xd8\xff\xe0fakejpeg")["raw_media_bytes"] > 0
    assert scan_raw_media(b'{"image": "data:image/jpeg;base64,/9j/4AAQ"}')["raw_media_bytes"] > 0


def test_mock_call_is_inspected_and_hash_matches_log(tmp_path):
    log = ChainLog(tmp_path / "log.jsonl")
    cloud = CloudAdapter(backend="mock", mock_dir=str(tmp_path / "cloud"))
    veil = SpeechVeil(cloud=cloud, log=log)
    res = veil.process_text("call me at three one five five five five zero one four two", send=True)
    rec = cloud.inspector.latest()
    assert rec["url"].startswith("mock://") and rec["method"] == "POST"
    assert rec["body"] == res["cloud_text"] and "<PHONE_NUMBER>" in rec["body"]
    assert rec["raw_media_bytes_sent"] == 0
    hashes = {json.loads(l)["payload_sha256"] for l in log.path.read_text().splitlines()}
    assert rec["payload_sha256"] in hashes
    ok, msgs = verify(log.path, tmp_path / "cloud" / "cloud_inbox.jsonl")
    assert ok, msgs


def test_text_payload_with_media_is_blocked(tmp_path):
    insp = PayloadInspector()
    mock = MockCloud(tmp_path / "c", inspector=insp)
    with pytest.raises(RawMediaBlocked):
        mock.receive("text", b"data:image/png;base64,iVBORw0KGgo", {})
    assert insp.latest()["status"] == "blocked"


def test_image_without_attestation_counts_as_raw(tmp_path):
    insp = PayloadInspector()
    mock = MockCloud(tmp_path / "c", inspector=insp)
    mock.receive("image", b"\xff\xd8\xffjpeg", {"blurred": True})
    assert insp.latest()["raw_media_bytes_sent"] == 0
    mock.receive("image", b"\xff\xd8\xffjpeg", {})
    assert insp.latest()["raw_media_bytes_sent"] > 0


class _FakeOpenAI(BaseHTTPRequestHandler):
    seen = {}

    def do_POST(self):
        n = int(self.headers.get("Content-Length", 0))
        _FakeOpenAI.seen = {"path": self.path, "auth": self.headers.get("Authorization"),
                            "body": json.loads(self.rfile.read(n))}
        out = json.dumps({"choices": [{"message": {"content": "ok"}}]}).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(out)))
        self.end_headers()
        self.wfile.write(out)

    def log_message(self, *a):
        pass


def test_openai_compatible_call_recorded_with_redacted_key(tmp_path):
    srv = HTTPServer(("127.0.0.1", 0), _FakeOpenAI)
    t = threading.Thread(target=srv.serve_forever, daemon=True)
    t.start()
    try:
        log = ChainLog(tmp_path / "log.jsonl")
        cloud = CloudAdapter(backend="openai", api_key="sk-test-not-real", mock_dir=str(tmp_path / "cloud"),
                             base_url=f"http://127.0.0.1:{srv.server_port}/v1")
        veil = SpeechVeil(cloud=cloud, log=log)
        res = veil.process_text("my ssn is 000-12-3456", send=True)
        assert res["cloud_response"]["answer"] == "ok"
        rec = cloud.inspector.latest()
        assert rec["headers"]["Authorization"] == "[REDACTED]"
        assert "sk-test-not-real" not in json.dumps(rec)
        assert rec["url"].endswith("/v1/chat/completions") and rec["status"] == "sent"
        assert rec["body"] == _FakeOpenAI.seen["body"]
        assert "000-12-3456" not in json.dumps(_FakeOpenAI.seen["body"])
        assert len(cloud.inspector) == 1  # the local receipt copy is not double counted
        hashes = {json.loads(l)["payload_sha256"] for l in log.path.read_text().splitlines()}
        assert rec["payload_sha256"] in hashes
    finally:
        srv.shutdown()
