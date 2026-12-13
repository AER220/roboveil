"""Mock cloud LLM. It records exactly what it received (the cleaned payload) so you can
inspect it. No real API keys, nothing leaves the machine.

Two ways to use it:
  1) In-process: MockCloud(...).receive(kind, payload_bytes, meta)
  2) As a tiny HTTP server:  uvicorn roboveil.cloud_mock:app --port 8800
     then POST to http://localhost:8800/v1/infer

When an inspector is attached, every in-process receive() is also recorded as an
outbound call to mock://roboveil-mock-cloud/v1/infer, so the dashboard and the
receipt show the same thing they would for a real endpoint.
"""
import hashlib
import json
import time
from pathlib import Path

from roboveil.inspector import RawMediaBlocked, scan_raw_media

MOCK_URL = "mock://roboveil-mock-cloud/v1/infer"


class MockCloud:
    def __init__(self, outdir, inspector=None):
        self.outdir = Path(outdir)
        (self.outdir / "images").mkdir(parents=True, exist_ok=True)
        self.inbox = self.outdir / "cloud_inbox.jsonl"
        self.inspector = inspector

    def receive(self, kind: str, payload: bytes, meta: dict, inspect: bool = True) -> dict:
        digest = hashlib.sha256(payload).hexdigest()
        inspector_seq = None
        if inspect and self.inspector is not None:
            headers = {"Content-Type": "image/jpeg" if kind == "image" else "text/plain; charset=utf-8", "X-Kind": kind}
            if kind == "image":
                attested = bool((meta or {}).get("blurred"))
                rec = self.inspector.record(
                    url=MOCK_URL, method="POST", headers=headers,
                    body={"image_bytes": len(payload), "image_sha256": digest, "blurred": attested},
                    payload_sha256=digest, backend="mock", kind="image",
                    raw_media_bytes_sent=0 if attested else len(payload),
                    processed_media_bytes_sent=len(payload) if attested else 0,
                    raw_media_check={"raw_media_bytes": 0 if attested else len(payload),
                                     "findings": [] if attested else ["image without blurred=True attestation"]},
                    note="face-blurred frame from PrivateMedia" if attested else "image not attested as blurred; counted as raw",
                )
            else:
                check = scan_raw_media(payload)
                if check["raw_media_bytes"]:
                    self.inspector.record(url=MOCK_URL, method="POST", headers=headers, body=payload,
                                          payload_sha256=digest, backend="mock", raw_media_check=check,
                                          status="blocked", note="raw media markers found in a text payload; not sent")
                    raise RawMediaBlocked(f"Outbound text payload looks like raw media: {check['findings']}")
                rec = self.inspector.record(url=MOCK_URL, method="POST", headers=headers, body=payload,
                                            payload_sha256=digest, backend="mock", raw_media_check=check,
                                            response_status=200)
            inspector_seq = rec["seq"]
        rec = {"ts": time.time(), "kind": kind, "payload_sha256": digest, "bytes": len(payload), "meta": meta}
        if kind == "image":
            p = self.outdir / "images" / f"{digest[:16]}.jpg"
            p.write_bytes(payload)
            rec["stored_as"] = str(p.name)
        elif kind == "text":
            rec["text"] = payload.decode()
        with self.inbox.open("a") as f:
            f.write(json.dumps(rec) + "\n")
        if kind == "image":
            answer = "I can see a room. Faces in the image, if any, appear blurred."
        else:
            answer = "Okay. I have noted your request."
        out = {"answer": answer, "payload_sha256": digest, "backend": "mock"}
        if rec.get("stored_as"):
            out["stored_as"] = rec["stored_as"]
        if inspector_seq is not None:
            out["inspector_seq"] = inspector_seq
        return out


try:
    from fastapi import FastAPI, Request

    app = FastAPI(title="RoboVeil mock cloud LLM")
    _cloud = MockCloud("outputs/cloud_http")

    @app.post("/v1/infer")
    async def infer(request: Request):
        kind = request.headers.get("x-kind", "text")
        body = await request.body()
        return _cloud.receive(kind, body, {"via": "http"})
except ImportError:
    app = None
