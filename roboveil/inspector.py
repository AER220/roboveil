"""Outbound payload inspector (Layer 1).

Every call that leaves the device through roboveil.cloud.CloudAdapter or
roboveil.cloud_mock.MockCloud is recorded here: timestamp, destination URL,
HTTP method, sanitized headers (secrets replaced with [REDACTED]), the exact
redacted body, a raw-media check, and the payload SHA-256 that also appears
in the hash-chained log (roboveil/log.py).

The raw-media check is deterministic: it scans the outbound bytes for common
image, audio, and video file signatures and for base64 data-URI markers. For a
text payload any hit blocks the call (fail closed). For an image payload the
caller must state that the frame came out of PrivateMedia (meta blurred=True);
otherwise the bytes are counted as raw media.
"""
from __future__ import annotations

import json
import re
import threading
import time
from pathlib import Path
from urllib.parse import urlparse

from roboveil.log import sha256_bytes

SECRET_HEADER_RE = re.compile(r"(?i)(authorization|api[-_]?key|x-api-key|token|secret|cookie|password|session)")
REDACTED = "[REDACTED]"

BINARY_SIGNATURES = [
    (b"\xff\xd8\xff", "jpeg"),
    (b"\x89PNG\r\n\x1a\n", "png"),
    (b"GIF8", "gif"),
    (b"RIFF", "riff (wav/webp/avi)"),
    (b"ID3", "mp3"),
    (b"OggS", "ogg"),
    (b"fLaC", "flac"),
    (b"\x1aE\xdf\xa3", "webm/mkv"),
    (b"ftyp", "mp4/mov"),
]
BASE64_MARKERS = [
    ("data:image/", "data-uri image"),
    ("data:audio/", "data-uri audio"),
    ("data:video/", "data-uri video"),
    ("/9j/4", "base64 jpeg"),
    ("iVBORw0KGgo", "base64 png"),
    ("UklGR", "base64 riff/wav"),
    ("SUQz", "base64 mp3"),
    ("T2dnUw", "base64 ogg"),
]


class RawMediaBlocked(RuntimeError):
    """Raised when an outbound text payload looks like it carries raw media."""


def sanitize_headers(headers: dict | None) -> dict:
    out = {}
    for k, v in (headers or {}).items():
        out[str(k)] = REDACTED if SECRET_HEADER_RE.search(str(k)) else str(v)
    return out


def scan_raw_media(body: bytes) -> dict:
    """Return {"raw_media_bytes": int, "findings": [...]}. Zero bytes means nothing matched."""
    findings = []
    head = body[:64]
    for sig, name in BINARY_SIGNATURES:
        if head.startswith(sig) or (sig == b"ftyp" and head[4:8] == sig):
            findings.append(name)
    try:
        txt = body.decode("utf-8", errors="ignore")
    except Exception:  # pragma: no cover
        txt = ""
    for marker, name in BASE64_MARKERS:
        if marker in txt:
            findings.append(name)
    return {"raw_media_bytes": len(body) if findings else 0, "findings": findings}


class PayloadInspector:
    """Keeps outbound-call records in RAM (and optionally appends them to a JSONL file)."""

    def __init__(self, path=None, max_records: int = 1000):
        self.path = Path(path) if path else None
        if self.path:
            self.path.parent.mkdir(parents=True, exist_ok=True)
        self.max_records = max_records
        self._records: list[dict] = []
        self._seq = 0
        self._lock = threading.Lock()

    def record(
        self,
        *,
        url: str,
        method: str,
        headers: dict | None,
        body,
        payload_sha256: str,
        backend: str,
        kind: str = "text",
        raw_media_bytes_sent: int | None = None,
        processed_media_bytes_sent: int = 0,
        raw_media_check: dict | None = None,
        status: str = "sent",
        response_status: int | None = None,
        note: str | None = None,
    ) -> dict:
        if isinstance(body, (bytes, bytearray)):
            body_bytes = bytes(body)
            try:
                body_view = json.loads(body_bytes.decode("utf-8"))
            except Exception:
                body_view = body_bytes.decode("utf-8", errors="replace")
        elif isinstance(body, str):
            body_bytes = body.encode("utf-8")
            body_view = body
        else:
            body_bytes = json.dumps(body, sort_keys=True).encode("utf-8")
            body_view = body
        check = raw_media_check if raw_media_check is not None else scan_raw_media(body_bytes)
        raw = check.get("raw_media_bytes", 0) if raw_media_bytes_sent is None else raw_media_bytes_sent
        with self._lock:
            rec = {
                "seq": self._seq,
                "ts": time.strftime("%Y-%m-%dT%H:%M:%S", time.gmtime()) + f".{int(time.time() * 1000) % 1000:03d}Z",
                "backend": backend,
                "kind": kind,
                "method": method.upper(),
                "url": url,
                "destination_host": urlparse(url).netloc or url,
                "headers": sanitize_headers(headers),
                "body": body_view,
                "body_bytes": len(body_bytes),
                "body_sha256": sha256_bytes(body_bytes),
                "payload_sha256": payload_sha256,
                "raw_media_bytes_sent": int(raw),
                "processed_media_bytes_sent": int(processed_media_bytes_sent),
                "raw_media_check": {"method": "signature and base64-marker scan of outbound bytes",
                                    "findings": list(check.get("findings", []))},
                "status": status,
                "response_status": response_status,
            }
            if note:
                rec["note"] = note
            self._seq += 1
            self._records.append(rec)
            if len(self._records) > self.max_records:
                self._records = self._records[-self.max_records:]
            if self.path:
                with self.path.open("a") as f:
                    f.write(json.dumps(rec, sort_keys=True) + "\n")
        return rec

    def update(self, rec: dict, **fields) -> dict:
        with self._lock:
            rec.update(fields)
        return rec

    def records(self) -> list[dict]:
        with self._lock:
            return [dict(r) for r in self._records]

    def latest(self):
        with self._lock:
            return dict(self._records[-1]) if self._records else None

    def __len__(self):
        return len(self._records)


def load_records(path) -> list[dict]:
    p = Path(path)
    if not p.exists():
        return []
    return [json.loads(l) for l in p.read_text().splitlines() if l.strip()]
