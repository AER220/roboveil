"""Drop-in OpenAI-compatible proxy: POST /v1/chat/completions."""
import json
import time

import pytest

pytest.importorskip("fastapi")
pytest.importorskip("httpx")

from fastapi.testclient import TestClient  # noqa: E402

from adapters.pc_demo.app import DemoConfig, create_app  # noqa: E402

PNG_B64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=="


@pytest.fixture()
def client(tmp_path):
    cfg = DemoConfig(synthetic=True, backend="mock", outdir=tmp_path, fps=20, frame_log_interval_s=0.2)
    with TestClient(create_app(cfg)) as c:
        deadline = time.time() + 15
        while time.time() < deadline and c.get("/api/frame/blurred").status_code != 200:
            time.sleep(0.1)
        yield c


def _post(client, messages, **extra):
    return client.post("/v1/chat/completions", json={"model": "gpt-4o-mini", "messages": messages, **extra},
                       headers={"Authorization": "Bearer roboveil-local"})


def test_redacts_before_forwarding_and_returns_chat_completion(client):
    r = _post(client, [
        {"role": "system", "content": "You help Maria Gonzalez at maria@example.com."},
        {"role": "user", "content": "my social security number is 000-12-3456 and my number is 315-555-0142. What time is it?"},
    ])
    assert r.status_code == 200
    d = r.json()
    assert d["object"] == "chat.completion" and d["id"].startswith("chatcmpl-")
    assert isinstance(d["created"], int) and d["model"]
    ch = d["choices"][0]
    assert ch["index"] == 0 and ch["finish_reason"] == "stop"
    assert ch["message"]["role"] == "assistant" and ch["message"]["content"]
    assert set(d["usage"]) == {"prompt_tokens", "completion_tokens", "total_tokens"}
    rv = d["roboveil"]
    assert rv["entities_redacted"] >= 3 and rv["raw_media_blocked"] == 0 and rv["raw_media_bytes_sent"] == 0
    assert rv["verify_log_status"] == "PASS"
    ins = client.get("/api/inspector").json()
    assert ins["count"] == 1
    body = ins["records"][0]["body"]
    for secret in ("000-12-3456", "315-555-0142", "maria@example.com"):
        assert secret not in body
    assert "<US_SSN>" in body and "<PHONE_NUMBER>" in body and "<EMAIL_ADDRESS>" in body


def test_image_parts_are_blocked_locally(client):
    r = _post(client, [{"role": "user", "content": [
        {"type": "text", "text": "what is in this picture? my phone is 315-555-0142"},
        {"type": "image_url", "image_url": {"url": "data:image/png;base64," + PNG_B64}},
        {"type": "input_audio", "input_audio": {"data": "UklGRg==", "format": "wav"}},
    ]}])
    assert r.status_code == 200
    rv = r.json()["roboveil"]
    assert rv["raw_media_blocked"] == 2 and rv["raw_media_bytes_sent"] == 0
    rec = client.get("/api/inspector").json()["records"][0]
    assert rec["raw_media_bytes_sent"] == 0
    blob = json.dumps(rec)
    assert PNG_B64 not in blob and "data:image" not in blob and "315-555-0142" not in blob
    assert client.get("/api/status").json()["proxy"]["raw_media_blocked"] == 2


def test_base64_media_pasted_into_text_is_dropped(client):
    r = _post(client, [{"role": "user", "content": "look: data:image/png;base64," + PNG_B64},
                       {"role": "user", "content": "and say hi"}])
    assert r.status_code == 200
    assert r.json()["roboveil"]["raw_media_blocked"] == 1
    assert PNG_B64 not in json.dumps(client.get("/api/inspector").json())


def test_appears_in_inspector_receipt_and_verify(client):
    _post(client, [{"role": "user", "content": "hi, my name is maria gonzalez, call me at 315-555-0142"}])
    _post(client, [{"role": "user", "content": "What time does the lab open?"}])
    assert client.get("/api/inspector").json()["count"] == 2
    v = client.get("/api/verify").json()
    assert v["ok"] is True and v["status"] == "PASS"
    rec = client.get("/api/receipt.json").json()
    assert rec["outbound"]["calls_sent"] == 2
    assert rec["outbound"]["raw_media_bytes_sent"] == 0
    assert rec["outbound"]["payload_hashes_matched_in_log"] == 2
    assert rec["chain"]["verify_log_ok"] is True
    assert "315-555-0142" not in json.dumps(rec)
    assert "maria gonzalez" not in json.dumps(rec).lower()


def test_health_sentence_stays_local(client):
    r = _post(client, [{"role": "user", "content": "I take metformin for diabetes."}])
    assert r.status_code == 200
    rv = r.json()["roboveil"]
    assert rv["kept_local_only"] is True and rv["kept_local_sentences"] == 1
    assert client.get("/api/inspector").json()["count"] == 0


def test_streaming_returns_sse(client):
    r = _post(client, [{"role": "user", "content": "hello there"}], stream=True)
    assert r.status_code == 200 and r.headers["content-type"].startswith("text/event-stream")
    lines = [l for l in r.text.splitlines() if l.startswith("data: ")]
    assert lines[-1] == "data: [DONE]"
    first = json.loads(lines[0][6:])
    assert first["object"] == "chat.completion.chunk"


def test_bad_requests_use_openai_error_shape(client):
    r = client.post("/v1/chat/completions", json={"model": "x"})
    assert r.status_code == 400 and r.json()["error"]["type"] == "invalid_request_error"
    r = client.post("/v1/chat/completions", content=b"not json", headers={"Content-Type": "application/json"})
    assert r.status_code == 400
    assert client.get("/v1/models").json()["object"] == "list"


def test_dashboard_shows_proxy_one_liner(client):
    html = client.get("/").text
    assert 'OpenAI(base_url="http://localhost:8000/v1", api_key="roboveil-local")' in html
    assert "Copy" in html and "\u2014" not in html and "\u2013" not in html
