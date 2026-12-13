"""Any OpenAI-compatible base URL (for example Google Gemini) is accepted."""
import io
import json

import pytest

from roboveil.cloud import CloudAdapter, env_api_key, normalize_chat_url

GEMINI_ROOT = "https://generativelanguage.googleapis.com/v1beta/openai"


@pytest.mark.parametrize("base,expected", [
    (None, "https://api.openai.com/v1/chat/completions"),
    ("https://api.openai.com/v1", "https://api.openai.com/v1/chat/completions"),
    (GEMINI_ROOT, GEMINI_ROOT + "/chat/completions"),
    (GEMINI_ROOT + "/", GEMINI_ROOT + "/chat/completions"),
    (GEMINI_ROOT + "/chat/completions", GEMINI_ROOT + "/chat/completions"),
    ("http://localhost:11434/v1", "http://localhost:11434/v1/chat/completions"),
])
def test_normalize_chat_url(base, expected):
    assert normalize_chat_url(base) == expected


@pytest.mark.parametrize("base", [GEMINI_ROOT, GEMINI_ROOT + "/chat/completions"])
def test_env_vars_select_base_url(monkeypatch, tmp_path, base):
    for k in ("ROBOVEIL_OPENAI_BASE_URL", "OPENAI_BASE_URL", "ROBOVEIL_OPENAI_API_KEY", "OPENAI_API_KEY"):
        monkeypatch.delenv(k, raising=False)
    monkeypatch.setenv("ROBOVEIL_OPENAI_BASE_URL", base)
    monkeypatch.setenv("GEMINI_API_KEY", "gem-key")
    c = CloudAdapter(backend="openai", mock_dir=str(tmp_path))
    assert c.chat_url == GEMINI_ROOT + "/chat/completions" and c.base_url == GEMINI_ROOT
    assert c.api_key == "gem-key"


def test_openai_env_key_is_never_used_for_gemini(monkeypatch):
    for k in ("ROBOVEIL_OPENAI_API_KEY", "GEMINI_API_KEY", "GOOGLE_API_KEY"):
        monkeypatch.delenv(k, raising=False)
    monkeypatch.setenv("OPENAI_API_KEY", "sk-personal")
    assert env_api_key(GEMINI_ROOT) == ""
    assert env_api_key("https://api.openai.com/v1") == "sk-personal"
    with pytest.raises(RuntimeError, match="API key"):
        CloudAdapter(backend="openai", base_url=GEMINI_ROOT)


def test_chat_goes_to_gemini_url_with_redacted_text_only(monkeypatch, tmp_path):
    seen = {}

    class FakeResp(io.BytesIO):
        status = 200

        def __enter__(self):
            return self

        def __exit__(self, *a):
            return False

    def fake_urlopen(req, timeout=None):
        seen["url"] = req.full_url
        seen["body"] = json.loads(req.data.decode())
        seen["auth"] = req.get_header("Authorization")
        return FakeResp(json.dumps({"choices": [{"message": {"content": "hi"}}], "usage": {"prompt_tokens": 3, "completion_tokens": 1, "total_tokens": 4}}).encode())

    monkeypatch.setattr("urllib.request.urlopen", fake_urlopen)
    c = CloudAdapter(backend="openai", base_url=GEMINI_ROOT + "/chat/completions", api_key="gem-key",
                     model="gemini-test-model", mock_dir=str(tmp_path))
    out = c.complete_messages([{"role": "user", "content": "hello <PERSON>"}])
    assert seen["url"] == GEMINI_ROOT + "/chat/completions"
    assert seen["body"]["model"] == "gemini-test-model"
    assert seen["body"]["messages"] == [{"role": "user", "content": "hello <PERSON>"}]
    assert seen["auth"] == "Bearer gem-key"
    assert out["answer"] == "hi" and out["raw"]["usage"]["total_tokens"] == 4
    rec = c.inspector.records()[-1]
    assert rec["url"] == GEMINI_ROOT + "/chat/completions"
    assert "gem-key" not in json.dumps(rec)
