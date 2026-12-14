"""Local HTTP bridge for the RoboVeil Chrome extension.

Layer 2. Binds to loopback and calls Layer 1 for detection, the hash-chained
log, and the receipt. The response carries offsets and temporary markers.
It does not carry a placeholder-to-value map, and the log stores counts and
entity types only.

    python -m adapters.browser_extension
    python -m adapters.browser_extension --port 8787
"""
from __future__ import annotations

import argparse
import json
import re
import threading
import time
import uuid
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlparse

from roboveil.log import ChainLog
from roboveil.pii import PIIEngine
from roboveil.placeholders import redact_with_temps
from roboveil.receipt import build_receipt, render_receipt_html, write_receipt

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
DEMO_DIR = HERE / "extension" / "demo"
DEFAULT_PORT = 8787
LOOPBACK = {"127.0.0.1", "localhost", "::1"}
CHAT_HOSTS = {"chatgpt.com", "chat.openai.com", "gemini.google.com", "claude.ai"}
EVENT_KEYS = {"counts", "host", "mode"}
COUNT_KEY = re.compile(r"^[A-Z][A-Z0-9_]{0,31}$")
HOST_KEY = re.compile(r"^[A-Za-z0-9.:_-]{1,120}$")


def origin_allowed(origin: str | None) -> bool:
    if not origin:
        return True
    if origin.startswith("chrome-extension://"):
        return True
    try:
        parsed = urlparse(origin)
    except ValueError:
        return False
    host = (parsed.hostname or "").lower()
    if parsed.scheme == "http" and host in {"127.0.0.1", "localhost"}:
        return True
    if parsed.scheme == "https" and host in CHAT_HOSTS:
        return True
    return False


class BridgeState:
    def __init__(self, outdir: Path):
        self.session_id = time.strftime("%Y%m%d-%H%M%S") + "-" + uuid.uuid4().hex[:6]
        self.dir = Path(outdir) / self.session_id
        self.dir.mkdir(parents=True, exist_ok=True)
        self.log = ChainLog(self.dir / "roboveil_log.jsonl")
        self.engine = PIIEngine(use_presidio=False, use_ner="auto")
        self.lock = threading.Lock()
        self.total = 0
        self.log.append(
            "session_start",
            {"adapter": "browser_extension"},
            {"bind": "127.0.0.1"},
            None,
            False,
        )

    def redact_many(self, texts: list[str]) -> list[dict]:
        with self.lock:
            return [redact_with_temps(text, self.engine) for text in texts]

    def log_event(self, counts: dict, host: str, mode: str) -> None:
        with self.lock:
            self.total += sum(counts.values())
            self.log.append(
                event="text_browser",
                detected={"counts": counts, "n_kept_local": 0},
                actions={key: "remove" for key in counts},
                payload_sha256=None,
                sent_to_cloud=True,
                extra={"host": host, "mode": mode, "adapter": "browser_extension"},
            )

    def receipt(self) -> dict:
        return build_receipt(
            self.log.path,
            inspector_records=[],
            session_id=self.session_id,
            device="browser extension on this computer",
        )

    def recent_entries(self, limit: int = 8) -> list[dict]:
        entries = []
        if not self.log.path.exists():
            return entries
        for line in self.log.path.read_text().splitlines():
            if not line.strip():
                continue
            item = json.loads(line)
            if not str(item.get("event", "")).startswith("text_"):
                continue
            detected = item.get("detected") or {}
            extra = item.get("extra") or {}
            entries.append({
                "ts": item.get("ts"),
                "event": item.get("event"),
                "counts": detected.get("counts") or {},
                "host": extra.get("host") or "",
                "mode": extra.get("mode") or "",
                "hash": (item.get("hash") or "")[:16],
            })
        return list(reversed(entries[-limit:]))


def _demo_file(url_path: str) -> Path | None:
    if url_path in {"/demo", "/demo/"}:
        return DEMO_DIR / "test_page.html"
    if not url_path.startswith("/demo/"):
        return None
    rel = url_path[len("/demo/"):]
    if not rel or rel.endswith("/"):
        return None
    candidate = (DEMO_DIR / rel).resolve()
    root = DEMO_DIR.resolve()
    if candidate != root and root not in candidate.parents:
        return None
    if candidate.is_file():
        return candidate
    return None


def _content_type(path: Path) -> str:
    name = path.name.lower()
    if name.endswith(".css"):
        return "text/css; charset=utf-8"
    if name.endswith(".js"):
        return "text/javascript; charset=utf-8"
    if name.endswith(".html"):
        return "text/html; charset=utf-8"
    return "application/octet-stream"


def make_handler(state: BridgeState):
    class Handler(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"

        def log_message(self, fmt, *args):
            return

        def _origin_ok(self) -> bool:
            return origin_allowed(self.headers.get("Origin"))

        def _cors(self) -> None:
            origin = self.headers.get("Origin")
            if origin and origin_allowed(origin):
                self.send_header("Access-Control-Allow-Origin", origin)
                self.send_header("Vary", "Origin")
            self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            self.send_header("Access-Control-Allow-Headers", "Content-Type")
            self.send_header("Access-Control-Allow-Private-Network", "true")

        def _send(self, code: int, payload, content_type: str = "application/json; charset=utf-8") -> None:
            if isinstance(payload, bytes):
                data = payload
            elif isinstance(payload, str):
                data = payload.encode("utf-8")
            else:
                data = json.dumps(payload).encode("utf-8")
            self.send_response(code)
            self.send_header("Content-Type", content_type)
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "no-store")
            self._cors()
            self.end_headers()
            self.wfile.write(data)

        def _read_json(self) -> dict:
            length = int(self.headers.get("Content-Length") or "0")
            if length < 0 or length > 1_000_000:
                raise ValueError("body too large")
            raw = self.rfile.read(length) if length else b""
            data = json.loads(raw.decode("utf-8"))
            if not isinstance(data, dict):
                raise ValueError("body must be a JSON object")
            return data

        def do_OPTIONS(self):
            if not self._origin_ok():
                self._send(403, {"error": "origin not allowed"})
                return
            self.send_response(204)
            self.send_header("Content-Length", "0")
            self.send_header("Cache-Control", "no-store")
            self._cors()
            self.end_headers()

        def do_GET(self):
            if not self._origin_ok():
                self._send(403, {"error": "origin not allowed"})
                return
            path = urlparse(self.path).path
            if path == "/health":
                self._send(200, {
                    "ok": True,
                    "mode": "core",
                    "service": "roboveil-browser-bridge",
                    "ner_backend": state.engine.ner_backend,
                    "bind": "127.0.0.1",
                })
                return
            if path == "/api/status":
                self._send(200, {
                    "ok": True,
                    "mode": "core",
                    "session_id": state.session_id,
                    "redacted_total": state.total,
                    "ner_backend": state.engine.ner_backend,
                    "bind": "127.0.0.1",
                })
                return
            if path == "/api/receipt":
                receipt = state.receipt()
                write_receipt(receipt, state.dir)
                self._send(200, {
                    "ok": True,
                    "verify_log_status": receipt["chain"]["verify_log_status"],
                    "redacted_entities_by_type": receipt["speech_text"]["redacted_entities_by_type"],
                    "redacted_entities_total": receipt["speech_text"]["redacted_entities_total"],
                    "entries": state.recent_entries(),
                    "disclaimer": receipt["disclaimer"],
                    "session_id": receipt["session_id"],
                })
                return
            if path == "/api/receipt.html":
                receipt = state.receipt()
                write_receipt(receipt, state.dir)
                self._send(200, render_receipt_html(receipt), "text/html; charset=utf-8")
                return
            if path == "/demo":
                self.send_response(302)
                self.send_header("Location", "/demo/")
                self.send_header("Content-Length", "0")
                self.send_header("Cache-Control", "no-store")
                self._cors()
                self.end_headers()
                return
            demo = _demo_file(path)
            if demo is not None:
                self._send(200, demo.read_bytes(), _content_type(demo))
                return
            self._send(404, {"error": "not found"})

        def do_POST(self):
            if not self._origin_ok():
                self._send(403, {"error": "origin not allowed"})
                return
            path = urlparse(self.path).path
            try:
                data = self._read_json()
            except (ValueError, json.JSONDecodeError, UnicodeError):
                self._send(400, {"error": "invalid JSON"})
                return
            if path == "/api/redact":
                self._redact(data)
                return
            if path == "/api/event":
                self._event(data)
                return
            self._send(404, {"error": "not found"})

        def _redact(self, data: dict) -> None:
            texts = data.get("texts")
            if texts is None and isinstance(data.get("text"), str):
                texts = [data["text"]]
            if not isinstance(texts, list) or not texts or len(texts) > 40:
                self._send(400, {"error": "texts must be a list of 1 to 40 strings"})
                return
            if any(not isinstance(item, str) or len(item) > 50000 for item in texts):
                self._send(400, {"error": "each text must be a string of at most 50000 characters"})
                return
            results = state.redact_many(texts)
            self._send(200, {
                "results": results,
                "mode": "core",
                "ner_backend": state.engine.ner_backend,
            })

        def _event(self, data: dict) -> None:
            if set(data) - EVENT_KEYS:
                self._send(400, {"error": "unexpected fields"})
                return
            raw_counts = data.get("counts")
            if not isinstance(raw_counts, dict):
                self._send(400, {"error": "counts must be an object"})
                return
            counts = {}
            for key, value in raw_counts.items():
                if not isinstance(key, str) or not COUNT_KEY.fullmatch(key):
                    self._send(400, {"error": "bad count key"})
                    return
                if isinstance(value, bool) or not isinstance(value, int) or value < 0 or value > 10000:
                    self._send(400, {"error": "bad count"})
                    return
                if value:
                    counts[key] = value
            mode = data.get("mode", "core")
            if mode not in {"core", "fallback"}:
                self._send(400, {"error": "bad mode"})
                return
            host = data.get("host") or ""
            if host and not HOST_KEY.fullmatch(host):
                self._send(400, {"error": "bad host"})
                return
            if not counts:
                self._send(200, {"ok": True, "logged": False})
                return
            state.log_event(counts, host, mode)
            self._send(200, {"ok": True, "logged": True})

    return Handler


def start_server(host: str, port: int, outdir: Path) -> tuple[ThreadingHTTPServer, BridgeState]:
    if host not in LOOPBACK:
        raise SystemExit("The browser bridge only binds to 127.0.0.1, localhost, or ::1.")
    state = BridgeState(outdir)
    httpd = ThreadingHTTPServer((host, port), make_handler(state))
    thread = threading.Thread(target=httpd.serve_forever, name="roboveil-browser-bridge", daemon=True)
    thread.start()
    return httpd, state


def main(argv=None) -> int:
    parser = argparse.ArgumentParser(
        prog="python -m adapters.browser_extension",
        description="Local loopback bridge for the RoboVeil Chrome extension",
    )
    parser.add_argument("--host", default="127.0.0.1", help="loopback only (default 127.0.0.1)")
    parser.add_argument("--port", type=int, default=DEFAULT_PORT)
    parser.add_argument("--outdir", default=None, help="session log directory (default outputs/browser_extension)")
    args = parser.parse_args(argv)
    if args.host not in LOOPBACK:
        raise SystemExit("The browser bridge only binds to 127.0.0.1, localhost, or ::1.")
    outdir = Path(args.outdir) if args.outdir else ROOT / "outputs" / "browser_extension"
    httpd, state = start_server(args.host, args.port, outdir)
    bound = httpd.server_address
    print(f"RoboVeil browser bridge on http://{bound[0]}:{bound[1]}")
    print(f"Demo page: http://127.0.0.1:{bound[1]}/demo")
    print(f"Session log: {state.dir}")
    print("Ctrl+C stops the bridge. Raw values are not written to the log.")
    try:
        while True:
            time.sleep(3600)
    except KeyboardInterrupt:
        print("\nStopping.")
    finally:
        httpd.shutdown()
        httpd.server_close()
    return 0
