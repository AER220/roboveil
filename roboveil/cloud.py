"""Cloud text adapters.

Default is the in-process mock (no API key, nothing leaves the machine).
An optional OpenAI-compatible HTTP endpoint can be enabled with an API key
and base URL. RoboVeil never sends a key of its own; you must provide one.

Any OpenAI-compatible provider works. The base URL may be the API root or the full
chat endpoint, for example:
  https://api.openai.com/v1
  https://generativelanguage.googleapis.com/v1beta/openai                       (Google Gemini)
  https://generativelanguage.googleapis.com/v1beta/openai/chat/completions     (Google Gemini)
Set it with ROBOVEIL_OPENAI_BASE_URL or OPENAI_BASE_URL (or base_url=). For Gemini the key
comes from ROBOVEIL_OPENAI_API_KEY, GEMINI_API_KEY or GOOGLE_API_KEY (OPENAI_API_KEY is never
sent to Google).

Every outbound call is recorded by a PayloadInspector (roboveil/inspector.py):
destination URL, method, sanitized headers, exact redacted body, raw-media
check, and the payload SHA-256 that the hash-chained log also stores.
"""
from __future__ import annotations

import json
import os
import urllib.error
import urllib.request
from urllib.parse import urlparse

from roboveil.cloud_mock import MockCloud
from roboveil.inspector import PayloadInspector, RawMediaBlocked, scan_raw_media
from roboveil.log import sha256_bytes

SYSTEM_PROMPT = "You are a helpful robot assistant. The user text has already been redacted."
DEFAULT_BASE_URL = "https://api.openai.com/v1"
CHAT_SUFFIX = "/chat/completions"
GEMINI_HOST = "generativelanguage.googleapis.com"


def env_base_url() -> str | None:
    return os.environ.get("ROBOVEIL_OPENAI_BASE_URL") or os.environ.get("OPENAI_BASE_URL") or None


def normalize_chat_url(base_url: str | None) -> str:
    """Accept an API root or a full chat endpoint and return the chat completions URL."""
    base = (base_url or DEFAULT_BASE_URL).strip().rstrip("/")
    return base if base.endswith(CHAT_SUFFIX) else base + CHAT_SUFFIX


def is_gemini_url(base_url: str | None) -> bool:
    return GEMINI_HOST in (urlparse(base_url or "").netloc or "")


def env_api_key(base_url: str | None = None) -> str:
    """API key from the environment. Gemini keys are also read from GEMINI_API_KEY / GOOGLE_API_KEY
    when the base URL points at Google's OpenAI-compatible endpoint."""
    if is_gemini_url(base_url or env_base_url()):
        # Never send a personal OPENAI_API_KEY to Google: use the explicit RoboVeil key or a Gemini key.
        return (os.environ.get("ROBOVEIL_OPENAI_API_KEY") or os.environ.get("GEMINI_API_KEY")
                or os.environ.get("GOOGLE_API_KEY") or "")
    return os.environ.get("ROBOVEIL_OPENAI_API_KEY") or os.environ.get("OPENAI_API_KEY") or ""


class CloudAdapter:
    def __init__(
        self,
        backend: str = "mock",
        mock_dir: str = "outputs/cloud",
        mock: MockCloud | None = None,
        base_url: str | None = None,
        api_key: str | None = None,
        model: str = "gpt-4o-mini",
        timeout: float = 30.0,
        inspector: PayloadInspector | None = None,
    ):
        self.backend = (backend or "mock").lower()
        self.inspector = inspector if inspector is not None else PayloadInspector()
        self.mock = mock or MockCloud(mock_dir, inspector=self.inspector)
        if getattr(self.mock, "inspector", None) is None:
            self.mock.inspector = self.inspector
        chat_url = normalize_chat_url(base_url or env_base_url())
        self.chat_url = chat_url
        self.base_url = chat_url[: -len(CHAT_SUFFIX)]
        self.api_key = api_key if api_key is not None else env_api_key(self.base_url)
        self.model = model
        self.timeout = timeout
        if self.backend in {"openai", "openai-compatible", "compatible"} and not self.api_key:
            raise RuntimeError(
                "OpenAI-compatible backend requested but no API key is set. "
                "Export OPENAI_API_KEY (or GEMINI_API_KEY for Gemini), or use backend='mock' (the default)."
            )

    @property
    def backend_name(self) -> str:
        return "mock" if self.backend in {"mock", "none", "local"} else "openai-compatible"

    def complete(self, text: str) -> dict:
        payload = (text or "").encode("utf-8")
        if self.backend in {"mock", "none", "local"}:
            rec = self.mock.receive("text", payload, {"via": "adapter"})
            return rec
        return self._openai_chat(text)

    def complete_messages(self, messages: list, model: str | None = None) -> dict:
        """Forward an already-redacted chat (list of {"role", "content": str}) and return the answer.

        The payload hash covers the message contents joined by blank lines, so the hash-chained
        log and the cloud inbox can be cross-checked exactly like the single-text path.
        """
        clean = [{"role": str(m.get("role", "user")), "content": str(m.get("content", ""))} for m in messages]
        text = "\n\n".join(m["content"] for m in clean)
        if self.backend in {"mock", "none", "local"}:
            return self.mock.receive("text", text.encode("utf-8"), {"via": "proxy", "messages": len(clean)})
        return self._openai_chat(text, messages=clean, model=model)

    def _openai_chat(self, text: str, messages: list | None = None, model: str | None = None) -> dict:
        url = self.chat_url
        used_model = model or self.model
        body_obj = {
            "model": used_model,
            "messages": messages if messages is not None else [
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": text},
            ],
            "temperature": 0.2,
        }
        body = json.dumps(body_obj).encode("utf-8")
        headers = {
            "Content-Type": "application/json",
            "Authorization": f"Bearer {self.api_key}",
        }
        digest = sha256_bytes(text.encode("utf-8"))
        check = scan_raw_media(body)
        if check["raw_media_bytes"]:
            self.inspector.record(url=url, method="POST", headers=headers, body=body, payload_sha256=digest,
                                  backend="openai-compatible", raw_media_check=check, status="blocked",
                                  note="raw media markers found in a text payload; call not sent")
            raise RawMediaBlocked(f"Outbound text payload looks like raw media: {check['findings']}")
        rec = self.inspector.record(url=url, method="POST", headers=headers, body=body, payload_sha256=digest,
                                    backend="openai-compatible", raw_media_check=check, status="sending")
        req = urllib.request.Request(url, data=body, headers=headers, method="POST")
        try:
            with urllib.request.urlopen(req, timeout=self.timeout) as resp:
                raw = resp.read()
                code = getattr(resp, "status", None)
        except urllib.error.HTTPError as e:
            self.inspector.update(rec, status="error", response_status=e.code, note=f"request failed: HTTP {e.code}")
            raise RuntimeError(f"OpenAI-compatible request failed: HTTP {e.code} {e.reason}") from e
        except urllib.error.URLError as e:
            self.inspector.update(rec, status="error", note=f"request failed: {type(e).__name__}")
            raise RuntimeError(f"OpenAI-compatible request failed: {e}") from e
        self.inspector.update(rec, status="sent", response_status=code)
        data = json.loads(raw.decode())
        answer = data["choices"][0]["message"]["content"]
        # Record a receipt locally so the log can be cross-checked, without storing the key.
        self.mock.receive("text", text.encode("utf-8"), {"via": "openai-compatible", "model": used_model}, inspect=False)
        return {"answer": answer, "payload_sha256": digest, "backend": "openai-compatible", "raw": data,
                "inspector_seq": rec["seq"]}
