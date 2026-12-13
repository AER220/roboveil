"""RoboVeil live PC adapter: USB webcam + USB headset (for example a Jabra 510) + local web dashboard.

This is Layer 2. It captures frames and audio on this PC and hands them to the
Layer 1 core in roboveil/ (PrivateMedia face blur, SpeechVeil + PIIEngine,
ChainLog, CloudAdapter with the outbound payload inspector, receipts).

    python -m adapters.pc_demo                 # webcam 0, http://127.0.0.1:8000
    python -m adapters.pc_demo --camera 1 --audio-device 3
    python -m adapters.pc_demo --synthetic     # no webcam or mic needed (headless test)

Cloud: if OPENAI_API_KEY is set the redacted text goes to the OpenAI-compatible
endpoint; otherwise the offline mock cloud is used automatically. Any OpenAI-compatible
base URL works (--base-url, ROBOVEIL_OPENAI_BASE_URL or OPENAI_BASE_URL), for example
Google Gemini: https://generativelanguage.googleapis.com/v1beta/openai (key from
ROBOVEIL_OPENAI_API_KEY or GEMINI_API_KEY, never your OPENAI_API_KEY).

Drop-in proxy: POST /v1/chat/completions accepts the standard OpenAI request, redacts every
message locally, blocks image/audio parts, forwards only redacted text, and returns a normal
chat.completion. Point any app at it: OpenAI(base_url="http://localhost:8000/v1", api_key="roboveil-local").
"""
import argparse
import hashlib
import json
import os
import threading
import time
import uuid
from contextlib import asynccontextmanager
from dataclasses import dataclass, field
from pathlib import Path

import cv2
import numpy as np

from roboveil.cloud import CloudAdapter, env_api_key, env_base_url, is_gemini_url
from roboveil.inspector import PayloadInspector, RawMediaBlocked, scan_raw_media
from roboveil.log import ChainLog, verify
from roboveil.media import PrivateMedia
from roboveil.pii import PIIEngine
from roboveil.receipt import build_receipt, render_receipt_html, write_receipt
from roboveil.speech import SpeechVeil
from roboveil.vision import redact_text_region

from adapters.pc_demo import audio as audio_mod
from adapters.pc_demo.sources import SyntheticSource, WebcamSource, probe_cameras

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
DASHBOARD = HERE / "dashboard.html"
SYNTHETIC_UTTERANCE = (
    "hi my name is maria gonzalez and my number is three one five five five five zero one four two. "
    "what time does the lab open tomorrow?"
)


@dataclass
class DemoConfig:
    camera: int = 0
    audio_device: int | None = None
    synthetic: bool = False
    host: str = "127.0.0.1"
    port: int = 8000
    backend: str = "auto"  # auto | mock | openai
    model: str = "gpt-4o-mini"
    base_url: str | None = None  # any OpenAI-compatible base URL or full /chat/completions URL
    stt: str = "auto"
    fps: float = 10.0
    outdir: Path = field(default_factory=lambda: ROOT / "outputs" / "pc_demo")
    frame_log_interval_s: float = 5.0


class DemoState:
    def __init__(self, cfg: DemoConfig):
        self.cfg = cfg
        self.session_id = time.strftime("%Y%m%d-%H%M%S") + "-" + uuid.uuid4().hex[:6]
        self.dir = Path(cfg.outdir) / self.session_id
        self.dir.mkdir(parents=True, exist_ok=True)
        self.log = ChainLog(self.dir / "roboveil_log.jsonl")
        self.inspector = PayloadInspector(self.dir / "inspector.jsonl")
        backend = cfg.backend
        if backend == "auto":
            backend = "openai" if env_api_key(cfg.base_url or env_base_url()) else "mock"
        self.cloud = CloudAdapter(backend=backend, mock_dir=str(self.dir / "cloud"), model=cfg.model,
                                  base_url=cfg.base_url, inspector=self.inspector)
        self.proxy_calls = 0
        self.proxy_media_blocked = 0
        self.pii = PIIEngine(use_presidio=False, use_ner="auto")
        self.speech = SpeechVeil(pii_engine=self.pii, cloud=self.cloud, log=self.log)
        self.private = PrivateMedia(None, log=None)
        self.lock = threading.Lock()
        self.det_lock = threading.Lock()
        self.source = None
        self.source_note = ""
        self.raw_jpeg = None
        self.blurred_jpeg = None
        self.last_faces = 0
        self.last_pii_text_boxes = 0
        self.frames_total = 0
        self._batch = {"frames": 0, "frames_with_faces": 0, "faces": 0, "pii_text_boxes": 0}
        self._last_flush = time.time()
        self.ocr_redactor = None
        self.ocr_enabled = False
        try:
            from roboveil.ocr import OCRRedactor, RAPIDOCR_AVAILABLE
            if RAPIDOCR_AVAILABLE:
                self.ocr_redactor = OCRRedactor(self.pii)  # skip_frames=3, persist_scans=3, motion tracking
                self.ocr_enabled = True
        except (ImportError, Exception):
            pass
        self._stop = threading.Event()
        self._thread = None
        self.stt = None
        self.stt_desc = "not loaded"
        self.detector_note = "YuNet face detector"
        self.log.append("session_start", {"adapter": "pc_demo", "synthetic": bool(cfg.synthetic)},
                        {"cloud_backend": self.cloud.backend_name, "ner": self.pii.ner_backend}, None, False)

    # ---------------------------------------------------------------- camera
    def open_source(self, index=None):
        if self.source is not None:
            self.source.close()
        if self.cfg.synthetic:
            self.source, self.source_note = SyntheticSource(), "synthetic mode (--synthetic)"
            return
        idx = self.cfg.camera if index is None else int(index)
        cam = WebcamSource(idx)
        if cam.ok and cam.get_frame() is not None:
            self.cfg.camera = idx
            self.source, self.source_note = cam, "live"
        else:
            cam.close()
            self.source = SyntheticSource()
            self.source_note = f"no frames from camera index {idx}; showing synthetic test frames instead"

    def start(self):
        self.open_source()
        self._stop.clear()
        self._thread = threading.Thread(target=self._loop, name="roboveil-capture", daemon=True)
        self._thread.start()

    def stop(self):
        self._stop.set()
        if self._thread is not None:
            self._thread.join(timeout=3)
        self.flush_frames(force=True)
        if self.source is not None:
            self.source.close()

    def _loop(self):
        period = 1.0 / max(1.0, float(self.cfg.fps))
        while not self._stop.is_set():
            t0 = time.time()
            try:
                self._capture_once()
            except Exception as e:  # keep the loop alive; report on the dashboard
                self.source_note = f"capture error: {type(e).__name__}: {e}"
            self.flush_frames()
            time.sleep(max(0.0, period - (time.time() - t0)))

    def _capture_once(self):
        with self.lock:
            src = self.source
        frame = src.get_frame() if src is not None else None
        if frame is None:
            return
        with self.det_lock:
            blurred, n_faces, _ = self.private.blur_frame(frame)
            n_pii_text = 0
            if self.ocr_redactor is not None and self.ocr_enabled:
                pii_boxes, _ = self.ocr_redactor.scan(frame)
                n_pii_text = len(pii_boxes)
                for b in pii_boxes:
                    # The OCR module already pads and motion-expands each box, so no extra pad here.
                    # PII text gets a solid dark redaction bar; faces keep their pixelation blur.
                    redact_text_region(blurred, b)
        ok1, raw = cv2.imencode(".jpg", frame, [int(cv2.IMWRITE_JPEG_QUALITY), 80])
        ok2, blr = cv2.imencode(".jpg", blurred, [int(cv2.IMWRITE_JPEG_QUALITY), 80])
        with self.lock:
            if ok1:
                self.raw_jpeg = raw.tobytes()
            if ok2:
                self.blurred_jpeg = blr.tobytes()
            self.last_faces = n_faces
            self.last_pii_text_boxes = n_pii_text
            self.frames_total += 1
            self._batch["frames"] += 1
            self._batch["faces"] += n_faces
            self._batch["frames_with_faces"] += 1 if n_faces else 0
            self._batch["pii_text_boxes"] += n_pii_text

    def flush_frames(self, force: bool = False):
        with self.lock:
            due = force or (time.time() - self._last_flush) >= self.cfg.frame_log_interval_s
            if not due or self._batch["frames"] == 0:
                return
            batch = dict(self._batch)
            self._batch = {"frames": 0, "frames_with_faces": 0, "faces": 0, "pii_text_boxes": 0}
            self._last_flush = time.time()
        actions = {"face": "blur"}
        if self.ocr_redactor is not None and self.ocr_enabled:
            actions["pii_text"] = "redact"
        self.log.append("frame_batch", batch, actions, None, False,
                        extra={"note": "local preview frames; blurred in RAM, not stored, not sent"})

    # ---------------------------------------------------------------- speech
    def ensure_stt(self):
        if self.stt is None:
            if self.cfg.synthetic:
                from roboveil.stt import ScriptedSTT

                self.stt, self.stt_desc = ScriptedSTT(SYNTHETIC_UTTERANCE), "scripted (synthetic mode, no microphone used)"
            else:
                self.stt, self.stt_desc = audio_mod.make_local_stt(self.cfg.stt)
        return self.stt

    def _safe_error(self, e: Exception) -> str:
        """Error text for the dashboard. Never includes the API key."""
        msg = f"{type(e).__name__}: {e}" if not isinstance(e, RuntimeError) else str(e)
        secrets = [getattr(self.cloud, "api_key", "") or ""]
        secrets += [os.environ.get(k, "") for k in ("OPENAI_API_KEY", "ROBOVEIL_OPENAI_API_KEY",
                                                     "GEMINI_API_KEY", "GOOGLE_API_KEY")]
        for sec in secrets:
            sec = sec.strip()
            if len(sec) >= 4:
                msg = msg.replace(sec, "[REDACTED]")
        msg = msg.replace("\n", " ").strip()
        if "401" in msg or "403" in msg:
            msg += " (check OPENAI_API_KEY, or GEMINI_API_KEY if you use Gemini)"
        return msg[:400]

    def process_text(self, text: str, send: bool = True) -> dict:
        n_before = len(self.inspector)
        cloud_error = None
        try:
            res = self.speech.process_text(text, send=send)
        except Exception as e:
            # The cloud call failed (bad key, rate limit, upstream error, network). Local redaction
            # already ran before the send, so recompute it locally and still show it (fail closed:
            # nothing extra is sent, the failed call stays in the inspector).
            res = self.speech.clean_text(text)
            res["cloud_response"] = None
            cloud_error = self._safe_error(e)
            self.log.append("cloud_error", {"counts": res["counts"], "n_sentences": res["n_sentences"],
                                            "n_kept_local": res["n_kept_local"]},
                            res["actions"], None, False,
                            extra={"error": cloud_error, "cloud_text_chars": len(res["cloud_text"] or "")})
        new = self.inspector.records()[n_before:] if len(self.inspector) > n_before else []
        return {
            "raw_transcript_local_only": text,
            "cloud_text": res["cloud_text"],
            "counts": res["counts"],
            "actions": res["actions"],
            "n_sentences": res["n_sentences"],
            "n_kept_local": res["n_kept_local"],
            "local_redacted_preview": res["local_redacted_preview"],
            "spans": [[s, e, t] for s, e, t, _ in res["spans"]],
            "sent": bool(res.get("cloud_response")),
            "cloud_response": {k: v for k, v in (res.get("cloud_response") or {}).items() if k != "raw"} or None,
            "inspector_records": new,
            "ner_backend": self.pii.ner_backend,
            "cloud_error": cloud_error,
        }

    # ---------------------------------------------------------------- drop-in OpenAI proxy
    def proxy_chat(self, body: dict) -> dict:
        """Handle one OpenAI-style chat completion request: redact locally, forward text only."""
        messages = body.get("messages")
        if not isinstance(messages, list) or not messages:
            raise ProxyError(400, "messages must be a non-empty list", "invalid_request_error")
        media_blocked = 0
        cleaned_msgs, counts, actions = [], {}, {}
        n_sentences = n_local = 0
        for m in messages:
            if not isinstance(m, dict):
                raise ProxyError(400, "each message must be an object", "invalid_request_error")
            role = str(m.get("role", "user"))
            role = {"developer": "system"}.get(role, role)
            if role not in {"system", "user", "assistant"}:
                role = "user"
            content = m.get("content")
            texts = []
            if isinstance(content, str):
                texts.append(content)
            elif isinstance(content, list):
                for part in content:
                    if isinstance(part, str):
                        texts.append(part)
                    elif isinstance(part, dict) and part.get("type") in {"text", "input_text"} and isinstance(part.get("text"), str):
                        texts.append(part["text"])
                    else:
                        media_blocked += 1  # image_url, input_audio, file, video: never forwarded
            text = "\n".join(texts)
            if not text.strip():
                continue
            if scan_raw_media(text.encode("utf-8", errors="ignore"))["raw_media_bytes"]:
                media_blocked += 1  # base64 or data-URI media smuggled into text: dropped locally
                continue
            res = self.speech.clean_text(text)
            for k, v in res["counts"].items():
                counts[k] = counts.get(k, 0) + v
            actions.update(res["actions"])
            n_sentences += res["n_sentences"]
            n_local += res["n_kept_local"]
            if res["cloud_text"].strip():
                cleaned_msgs.append({"role": role, "content": res["cloud_text"]})
        requested_model = body.get("model") if isinstance(body.get("model"), str) and body.get("model") else None
        reply, usage, rec_seq, digest = None, None, None, None
        kept_local_only = not cleaned_msgs
        if kept_local_only:
            digest = hashlib.sha256(b"").hexdigest()
            reply = "RoboVeil kept this request on this PC. Nothing was sent to the cloud."
        else:
            try:
                resp = self.cloud.complete_messages(cleaned_msgs, model=requested_model)
            except RawMediaBlocked as e:
                raise ProxyError(400, str(e), "raw_media_blocked") from e
            except RuntimeError as e:
                raise ProxyError(502, str(e), "upstream_error") from e
            reply = resp.get("answer", "")
            digest = resp.get("payload_sha256")
            rec_seq = resp.get("inspector_seq")
            usage = (resp.get("raw") or {}).get("usage")
        self.log.append(
            event="text_cleaned" if kept_local_only else "text_outbound",
            detected={"counts": counts, "n_sentences": n_sentences, "n_kept_local": n_local},
            actions=actions, payload_sha256=digest, sent_to_cloud=not kept_local_only,
            extra={"cloud_text_chars": sum(len(x["content"]) for x in cleaned_msgs), "via": "openai_proxy",
                   "raw_media_parts_blocked": media_blocked, "messages_in": len(messages), "messages_sent": len(cleaned_msgs)},
        )
        with self.lock:
            self.proxy_calls += 1
            self.proxy_media_blocked += media_blocked
        rec = next((r for r in self.inspector.records()[-10:] if r.get("seq") == rec_seq), None) if rec_seq is not None else None
        model_name = requested_model or (self.cfg.model if self.cloud.backend_name != "mock" else "roboveil-mock")
        return {
            "id": "chatcmpl-rv" + uuid.uuid4().hex[:20],
            "object": "chat.completion",
            "created": int(time.time()),
            "model": model_name,
            "choices": [{"index": 0, "message": {"role": "assistant", "content": reply}, "finish_reason": "stop"}],
            "usage": {"prompt_tokens": int((usage or {}).get("prompt_tokens", 0)),
                      "completion_tokens": int((usage or {}).get("completion_tokens", 0)),
                      "total_tokens": int((usage or {}).get("total_tokens", 0))},
            "roboveil": {
                "entities_redacted": sum(counts.values()),
                "entities_by_type": counts,
                "raw_media_blocked": media_blocked,
                "raw_media_bytes_sent": int(rec.get("raw_media_bytes_sent", 0)) if rec else 0,
                "kept_local_sentences": n_local,
                "kept_local_only": kept_local_only,
                "backend": self.cloud.backend_name,
                "inspector_seq": rec_seq,
                "payload_sha256": digest,
                "usage_source": "upstream" if usage else "not metered (mock or upstream sent none)",
                "verify_log_status": self.verify_status()["status"],
            },
        }

    # ---------------------------------------------------------------- receipts
    def verify_status(self) -> dict:
        ok, msgs = verify(self.log.path, self.dir / "cloud" / "cloud_inbox.jsonl", cloud_backend=self.cloud.backend_name)
        return {"ok": ok, "status": "PASS" if ok else "FAIL", "messages": msgs}

    def receipt(self) -> dict:
        self.flush_frames(force=True)
        r = build_receipt(self.log.path, self.inspector.records(), cloud_inbox=self.dir / "cloud" / "cloud_inbox.jsonl",
                          session_id=self.session_id, cloud_backend=self.cloud.backend_name,
                          device="PC adapter (" + (self.source.describe() if self.source else "no source") + ")")
        write_receipt(r, self.dir)
        return r


class ProxyError(Exception):
    def __init__(self, status: int, message: str, kind: str = "invalid_request_error"):
        super().__init__(message)
        self.status, self.message, self.kind = status, message, kind


def create_app(cfg: DemoConfig | None = None):
    from fastapi import FastAPI, HTTPException, Request
    from fastapi.responses import HTMLResponse, JSONResponse, Response, StreamingResponse
    from pydantic import BaseModel
    from starlette.concurrency import run_in_threadpool

    cfg = cfg or DemoConfig()
    state = DemoState(cfg)

    @asynccontextmanager
    async def lifespan(app):
        state.start()
        try:
            yield
        finally:
            state.stop()

    app = FastAPI(title="RoboVeil PC demo", lifespan=lifespan)
    app.state.demo = state

    class TextIn(BaseModel):
        text: str
        send: bool = True

    class RecordIn(BaseModel):
        seconds: float = 5.0
        device: int | None = None
        send: bool = True

    class CameraIn(BaseModel):
        index: int

    @app.get("/", response_class=HTMLResponse)
    def index():
        return HTMLResponse(DASHBOARD.read_text(encoding="utf-8"))

    @app.get("/api/status")
    def status():
        mic_ok, mic_msg = audio_mod.sounddevice_status()
        with state.lock:
            have_frame = state.blurred_jpeg is not None
            frames, faces = state.frames_total, state.last_faces
        return {
            "session_id": state.session_id,
            "session_dir": str(state.dir),
            "synthetic": cfg.synthetic,
            "camera": {"source": state.source.describe() if state.source else None,
                       "kind": getattr(state.source, "kind", None), "note": state.source_note,
                       "index": cfg.camera, "frames_processed": frames, "faces_in_last_frame": faces,
                       "has_frame": have_frame, "detector": state.detector_note},
            "audio": {"sounddevice": mic_ok, "message": mic_msg, "device": cfg.audio_device,
                      "stt": state.stt_desc},
            "cloud": {"backend": state.cloud.backend_name,
                      "destination": "mock://roboveil-mock-cloud/v1/infer" if state.cloud.backend_name == "mock"
                      else state.cloud.chat_url,
                      "api_key_set": bool(state.cloud.api_key) if state.cloud.backend_name != "mock" else False},
            "ner_backend": state.pii.ner_backend,
            "outbound_calls": len(state.inspector),
            "verify": state.verify_status(),
            "proxy": {"calls": state.proxy_calls, "raw_media_blocked": state.proxy_media_blocked,
                      "endpoint": "/v1/chat/completions"},
            "ocr": {
                "available": state.ocr_redactor is not None,
                "enabled": state.ocr_enabled,
                "pii_text_boxes_last_frame": state.last_pii_text_boxes,
            },
        }

    def _jpeg(which: str):
        with state.lock:
            data = state.raw_jpeg if which == "raw" else state.blurred_jpeg
        if data is None:
            raise HTTPException(status_code=503, detail="no frame yet")
        return Response(content=data, media_type="image/jpeg", headers={"Cache-Control": "no-store"})

    @app.get("/api/frame/raw")
    def frame_raw():
        """Local preview only: served to this PC's browser, never sent to the cloud or written to disk."""
        return _jpeg("raw")

    @app.get("/api/frame/blurred")
    def frame_blurred():
        return _jpeg("blurred")

    @app.post("/api/ocr_toggle")
    def ocr_toggle():
        """Toggle OCR PII text blurring on or off. No effect if rapidocr is not installed."""
        if state.ocr_redactor is not None:
            state.ocr_enabled = not state.ocr_enabled
        return {"available": state.ocr_redactor is not None, "enabled": state.ocr_enabled}

    @app.get("/api/cameras")
    def cameras():
        if cfg.synthetic:
            return {"cameras": [], "note": "synthetic mode"}
        with state.lock:
            current = state.source
        if current is not None and current.kind == "webcam":
            current.close()  # free the device while probing
        found = probe_cameras(4)
        with state.lock:
            state.open_source(cfg.camera)
        return {"cameras": found}

    @app.post("/api/camera")
    def set_camera(body: CameraIn):
        if cfg.synthetic:
            return {"ok": False, "note": "synthetic mode"}
        with state.lock:
            state.open_source(body.index)
        return {"ok": state.source_note == "live", "note": state.source_note, "index": cfg.camera}

    @app.get("/api/audio/devices")
    def audio_devices():
        return audio_mod.list_input_devices()

    @app.post("/api/redact_and_send")
    def redact_and_send(body: TextIn):
        try:
            return state.process_text(body.text, send=body.send)
        except Exception as e:
            return JSONResponse(status_code=502, content={"error": f"{type(e).__name__}: {e}",
                                                          "inspector_latest": state.inspector.latest()})

    @app.post("/api/record_and_send")
    def record_and_send(body: RecordIn):
        stt = state.ensure_stt()
        if stt is None:
            return JSONResponse(status_code=503, content={"error": state.stt_desc})
        if cfg.synthetic:
            audio_arr, sr = np.zeros(16000, dtype=np.float32), 16000
        else:
            ok, msg = audio_mod.sounddevice_status()
            if not ok:
                return JSONResponse(status_code=503, content={"error": msg})
            try:
                device = body.device if body.device is not None else cfg.audio_device
                audio_arr, sr = audio_mod.record(body.seconds, device)
            except Exception as e:
                return JSONResponse(status_code=503, content={"error": f"microphone error: {type(e).__name__}: {e}"})
        text = stt.transcribe(audio_arr, sample_rate=sr)
        del audio_arr  # raw audio is dropped right after local transcription
        out = state.process_text(text, send=body.send)
        out["stt"] = state.stt_desc
        return out

    @app.get("/v1/models")
    def proxy_models():
        name = cfg.model if state.cloud.backend_name != "mock" else "roboveil-mock"
        return {"object": "list", "data": [{"id": name, "object": "model", "owned_by": "roboveil-local"}]}

    @app.post("/v1/chat/completions")
    async def proxy_chat_completions(request: Request):
        """Drop-in OpenAI-compatible endpoint. The api_key the client sends is ignored."""
        def err(status, message, kind="invalid_request_error"):
            return JSONResponse(status_code=status, content={"error": {"message": message, "type": kind, "code": kind}})
        try:
            body = await request.json()
        except Exception:
            return err(400, "request body must be JSON")
        if not isinstance(body, dict):
            return err(400, "request body must be a JSON object")
        try:
            out = await run_in_threadpool(state.proxy_chat, body)
        except ProxyError as e:
            return err(e.status, e.message, e.kind)
        if body.get("stream"):
            reply = out["choices"][0]["message"]["content"]
            base = {"id": out["id"], "object": "chat.completion.chunk", "created": out["created"], "model": out["model"]}
            chunks = [
                {**base, "choices": [{"index": 0, "delta": {"role": "assistant", "content": reply}, "finish_reason": None}]},
                {**base, "choices": [{"index": 0, "delta": {}, "finish_reason": "stop"}], "roboveil": out["roboveil"]},
            ]

            def gen():
                for c in chunks:
                    yield "data: " + json.dumps(c) + "\n\n"
                yield "data: [DONE]\n\n"

            return StreamingResponse(gen(), media_type="text/event-stream")
        return JSONResponse(content=out)

    @app.get("/api/inspector")
    def inspector(limit: int = 50):
        recs = state.inspector.records()
        return {"count": len(recs), "records": list(reversed(recs))[: max(1, min(limit, 500))]}

    @app.get("/api/verify")
    def verify_route():
        return state.verify_status()

    @app.get("/api/receipt.json")
    def receipt_json(download: int = 0):
        r = state.receipt()
        headers = {"Content-Disposition": f'attachment; filename="roboveil_receipt_{state.session_id}.json"'} if download else {}
        return JSONResponse(content=r, headers=headers)

    @app.get("/api/receipt.html", response_class=HTMLResponse)
    def receipt_html(download: int = 0):
        r = state.receipt()
        headers = {"Content-Disposition": f'attachment; filename="roboveil_receipt_{state.session_id}.html"'} if download else {}
        return HTMLResponse(render_receipt_html(r), headers=headers)

    return app


def parse_args(argv=None):
    ap = argparse.ArgumentParser(prog="python -m adapters.pc_demo", description="RoboVeil live PC demo dashboard")
    ap.add_argument("--camera", type=int, default=0, help="webcam index (default 0)")
    ap.add_argument("--audio-device", type=int, default=None, help="input device index for the mic (see /api/audio/devices)")
    ap.add_argument("--port", type=int, default=8000)
    ap.add_argument("--host", default="127.0.0.1", help="keep 127.0.0.1 so raw previews stay on this PC")
    ap.add_argument("--synthetic", action="store_true", help="synthetic frames and a scripted transcript; no webcam or mic")
    ap.add_argument("--backend", choices=["auto", "mock", "openai"], default="auto",
                    help="auto uses OpenAI when OPENAI_API_KEY is set, otherwise the offline mock")
    ap.add_argument("--model", default="gpt-4o-mini", help="model name sent upstream (for Gemini use a Gemini model id)")
    ap.add_argument("--base-url", default=None,
                    help="any OpenAI-compatible base URL or full /chat/completions URL, for example "
                         "https://generativelanguage.googleapis.com/v1beta/openai "
                         "(also ROBOVEIL_OPENAI_BASE_URL or OPENAI_BASE_URL)")
    ap.add_argument("--stt", default="auto", help="auto | vosk | faster-whisper | none")
    ap.add_argument("--fps", type=float, default=10.0)
    ap.add_argument("--outdir", default=str(ROOT / "outputs" / "pc_demo"))
    return ap.parse_args(argv)


def main(argv=None):
    a = parse_args(argv)
    cfg = DemoConfig(camera=a.camera, audio_device=a.audio_device, synthetic=a.synthetic, host=a.host, port=a.port,
                     backend=a.backend, model=a.model, base_url=a.base_url, stt=a.stt, fps=a.fps, outdir=Path(a.outdir))
    if a.host not in {"127.0.0.1", "localhost", "::1"}:
        print(f"[pc_demo] WARNING: binding to {a.host} exposes the raw local preview to your network. Use 127.0.0.1.")
    import uvicorn

    app = create_app(cfg)
    st = app.state.demo
    print(f"[pc_demo] session {st.session_id}  cloud={st.cloud.backend_name}  ner={st.pii.ner_backend}")
    if st.cloud.backend_name != "mock":
        print(f"[pc_demo] forwarding redacted text to {st.cloud.chat_url} (model {cfg.model})")
        if is_gemini_url(st.cloud.base_url) and cfg.model == "gpt-4o-mini":
            print("[pc_demo] WARNING: base URL is Gemini but --model is still gpt-4o-mini; pass a Gemini model id with --model.")
    print(f"[pc_demo] open http://{'localhost' if a.host in {'127.0.0.1', '::1'} else a.host}:{a.port}")
    uvicorn.run(app, host=a.host, port=a.port, log_level="warning")
    return 0
