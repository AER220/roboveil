"""Wire Reachy Mini capture to the Layer 1 privacy gateway.

Camera frames are face-blurred here, and on-camera text the PII engine flags
is covered, before a frame is treated as privacy-safe. Nothing in this file
sends a frame or a microphone buffer. Audio is turned into a transcript on
this machine (or a scripted / typed line when there is no microphone model),
then ``SpeechVeil`` redacts that text and only the cleaned text can go to the
cloud adapter.

The hash-chained log, the payload inspector, and the Privacy / IRB receipt
are the same ones the PC demo writes. Raw frames, raw audio, and the raw
transcript stay in RAM, except the local raw-vs-redacted still written under
the session folder so you can see the result on this machine.
"""
from __future__ import annotations

import argparse
import json
import time
import uuid
from dataclasses import dataclass, field
from pathlib import Path

import cv2
import numpy as np

from roboveil.cloud import CloudAdapter, env_api_key, env_base_url
from roboveil.inspector import PayloadInspector
from roboveil.log import ChainLog, sha256_bytes
from roboveil.media import PrivateMedia
from roboveil.pii import PIIEngine
from roboveil.receipt import build_receipt, write_receipt
from roboveil.speech import SpeechVeil
from roboveil.vision import redact_text_region

from adapters.reachy_mini.capture import (
    DEFAULT_UTTERANCE,
    MockReachyCapture,
    ReachyMiniCapture,
    ReachyMiniSdkMissing,
)

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]


@dataclass
class SessionConfig:
    mock: bool = False
    frames: int = 3
    frame_wait_s: float = 5.0
    seconds: float = 1.0
    outdir: Path = field(default_factory=lambda: ROOT / "outputs" / "reachy_mini")
    backend: str = "mock"  # mock | openai | auto
    model: str = "gpt-4o-mini"
    base_url: str | None = None
    utterance: str | None = None
    stt: str = "auto"  # auto | scripted | vosk | faster-whisper | none
    media_backend: str = "default"
    connection_mode: str | None = None
    move_head: bool = False
    ocr: bool = True
    resolution: tuple[int, int] | None = None


def open_capture(cfg: SessionConfig):
    if cfg.mock:
        return MockReachyCapture()
    return ReachyMiniCapture(media_backend=cfg.media_backend, connection_mode=cfg.connection_mode)


class ReachyMiniSession:
    def __init__(self, cfg: SessionConfig, capture=None, ocr=None):
        self.cfg = cfg
        self._capture = capture
        self._ocr_injected = ocr
        self.session_id = time.strftime("%Y%m%d-%H%M%S") + "-" + uuid.uuid4().hex[:6]
        self.dir = Path(cfg.outdir) / self.session_id
        self.dir.mkdir(parents=True, exist_ok=True)
        self.log = ChainLog(self.dir / "roboveil_log.jsonl")
        self.inspector = PayloadInspector(self.dir / "inspector.jsonl")
        backend = cfg.backend
        if backend == "auto":
            backend = "openai" if env_api_key(cfg.base_url or env_base_url()) else "mock"
        self.cloud = CloudAdapter(
            backend=backend,
            mock_dir=str(self.dir / "cloud"),
            model=cfg.model,
            base_url=cfg.base_url,
            inspector=self.inspector,
        )
        self.pii = PIIEngine(use_presidio=False, use_ner="auto")
        self.speech = SpeechVeil(pii_engine=self.pii, cloud=self.cloud, log=self.log)
        self.private = PrivateMedia(None, log=None, resolution=cfg.resolution)
        self.notes: list[str] = []

    def _make_ocr(self):
        if self._ocr_injected is not None:
            return self._ocr_injected, "injected"
        if not self.cfg.ocr:
            return None, "off"
        try:
            from roboveil.ocr import OCRRedactor, RAPIDOCR_AVAILABLE
        except ImportError:
            return None, "off"
        if not RAPIDOCR_AVAILABLE:
            return None, "off"
        try:
            return OCRRedactor(self.pii, skip_frames=1), "on"
        except Exception as e:
            self.notes.append(f"ocr: off ({type(e).__name__})")
            return None, "off"

    def run(self) -> dict:
        cfg = self.cfg
        capture = self._capture if self._capture is not None else open_capture(cfg)
        owns = self._capture is None
        ocr, ocr_state = self._make_ocr()
        self.log.append(
            "session_start",
            {"adapter": "reachy_mini", "mock": bool(cfg.mock), "source": capture.kind},
            {"cloud_backend": self.cloud.backend_name, "ner": self.pii.ner_backend, "ocr": ocr_state},
            None,
            False,
        )
        try:
            if owns:
                capture.open()
            if cfg.move_head and hasattr(capture, "nudge_head"):
                try:
                    self.notes.append(capture.nudge_head())
                except Exception as e:
                    self.notes.append(f"head_move: FAILED ({type(e).__name__}: {e})")
            raw, blurred, counts = self._process_frames(capture, ocr)
            audio = self._record(capture)
            speech = self._redact_transcript(audio)
            panel_path = self._write_still(raw, blurred, counts)
            device = "Reachy Mini adapter (mock, no daemon)" if capture.kind == "mock" else "Reachy Mini adapter (daemon)"
            receipt = build_receipt(
                self.log.path,
                self.inspector.records(),
                cloud_inbox=self.dir / "cloud" / "cloud_inbox.jsonl",
                session_id=self.session_id,
                cloud_backend=self.cloud.backend_name,
                device=device,
            )
            write_receipt(receipt, self.dir)
            summary = {
                "session_id": self.session_id,
                "dir": str(self.dir),
                "source": capture.kind,
                "describe": capture.describe(),
                "frames": counts["frames"],
                "frame_shape": list(raw.shape) if raw is not None else None,
                "faces_blurred": counts["faces"],
                "pii_text_boxes": counts["pii_text_boxes"],
                "audio_chunks": audio["chunks"],
                "audio_samples": audio["samples"],
                "audio_shape": audio["shape"],
                "sample_rate": audio["sample_rate"],
                "audio_error": audio["error"],
                "transcript_source": speech["source"],
                "utterance_sent": speech["sent"],
                "cloud_text": speech["cloud_text"],
                "entity_counts": speech["counts"],
                "cloud_backend": self.cloud.backend_name,
                "raw_media_bytes_sent": receipt["outbound"]["raw_media_bytes_sent"],
                "verify_log": receipt["chain"]["verify_log_status"],
                "ocr": ocr_state,
                "side_by_side": str(panel_path) if panel_path else None,
                "notes": list(self.notes),
            }
            (self.dir / "run_summary.json").write_text(json.dumps(summary, indent=2) + "\n")
            (self.dir / "run_notes.txt").write_text("\n".join(self.notes) + ("\n" if self.notes else ""))
            summary["receipt"] = receipt
            return summary
        finally:
            if owns:
                try:
                    capture.close()
                except Exception:
                    pass

    def _process_frames(self, capture, ocr):
        counts = {"frames": 0, "faces": 0, "frames_with_faces": 0, "pii_text_boxes": 0}
        last_raw = None
        last_blurred = None
        wait = float(self.cfg.frame_wait_s)
        for i in range(max(1, int(self.cfg.frames))):
            frame = self._read_frame(capture, wait if i == 0 else 0.5)
            if frame is None:
                continue
            frame = np.ascontiguousarray(frame)
            blurred, n_faces, _boxes = self.private.blur_frame(frame)
            n_text = 0
            if ocr is not None and blurred is not None:
                boxes, _entity_counts = ocr.scan(frame)
                n_text = len(boxes)
                for box in boxes:
                    redact_text_region(blurred, box)
            self._log_frame(blurred, n_faces, n_text)
            counts["frames"] += 1
            counts["faces"] += n_faces
            counts["frames_with_faces"] += 1 if n_faces else 0
            counts["pii_text_boxes"] += n_text
            last_raw, last_blurred = frame, blurred
        if counts["frames"] == 0:
            self.notes.append("frame: None (camera not available)")
        else:
            h, w = last_raw.shape[:2]
            self.notes.append(
                f"frame: ok {w}x{h} frames={counts['frames']} faces={counts['faces']} "
                f"pii_text_boxes={counts['pii_text_boxes']}"
            )
        return last_raw, last_blurred, counts

    def _read_frame(self, capture, wait_s: float):
        try:
            frame = capture.get_frame()
        except Exception as e:
            self.notes.append(f"frame: FAILED ({type(e).__name__}: {e})")
            return None
        deadline = time.time() + max(0.0, wait_s)
        while frame is None and time.time() < deadline:
            time.sleep(0.1)
            try:
                frame = capture.get_frame()
            except Exception as e:
                self.notes.append(f"frame: FAILED ({type(e).__name__}: {e})")
                return None
        return frame

    def _record(self, capture) -> dict:
        info = {"chunks": 0, "samples": 0, "shape": None, "sample_rate": None, "error": None, "audio": None}
        try:
            capture.start_recording()
        except Exception as e:
            info["error"] = f"{type(e).__name__}: {e}"
            self.notes.append(f"audio: FAILED ({info['error']})")
            return info
        chunks = []
        empty = 0
        t0 = time.time()
        try:
            while time.time() - t0 < float(self.cfg.seconds):
                try:
                    sample = capture.get_audio_sample()
                except Exception as e:
                    info["error"] = f"{type(e).__name__}: {e}"
                    break
                if sample is None:
                    empty += 1
                    if empty >= 8 and not chunks:
                        break
                    time.sleep(0.02)
                    continue
                chunks.append(np.asarray(sample, dtype=np.float32))
                empty = 0
        finally:
            try:
                capture.stop_recording()
            except Exception:
                pass
        try:
            sr = int(capture.get_input_audio_samplerate())
        except Exception:
            sr = -1
        if sr <= 0:
            sr = None
        info["sample_rate"] = sr
        info["chunks"] = len(chunks)
        if chunks:
            audio = np.concatenate(chunks, axis=0)
            info["audio"] = audio
            info["samples"] = int(audio.shape[0])
            info["shape"] = [int(x) for x in audio.shape]
            self.notes.append(f"audio: ok shape={tuple(audio.shape)} sr={sr}")
        else:
            self.notes.append("audio: no samples (simulator uses the host microphone; this machine may have none)")
        if info["error"]:
            self.notes.append(f"audio: FAILED ({info['error']})")
        return info

    def _redact_transcript(self, audio: dict) -> dict:
        text, source = self._choose_transcript(audio)
        out = {"source": source, "sent": False, "cloud_text": None, "counts": {}}
        produced = bool(text and text.strip())
        self.log.append(
            "audio_capture",
            {
                "chunks": audio["chunks"],
                "samples": audio["samples"],
                "sample_rate": audio["sample_rate"],
                "transcript_produced": produced,
            },
            {"transcript_source": source or "none"},
            None,
            False,
            extra={"note": "raw audio stays in RAM; only a redacted transcript can be sent"},
        )
        if not produced:
            self.notes.append(f"transcript: none ({source})")
            return out
        res = self.speech.process_text(text, send=True)
        out["sent"] = bool(res.get("cloud_response"))
        out["cloud_text"] = res.get("cloud_text")
        out["counts"] = res.get("counts") or {}
        self.notes.append(
            f"transcript: source={source} sent={out['sent']} entities={sum(out['counts'].values())}"
        )
        return out

    def _choose_transcript(self, audio: dict) -> tuple[str | None, str]:
        cfg = self.cfg
        if cfg.stt == "none":
            if cfg.utterance:
                return cfg.utterance, "operator_text"
            return None, "stt_disabled"
        if cfg.mock or cfg.stt == "scripted":
            if cfg.utterance:
                return cfg.utterance, "operator_text"
            return DEFAULT_UTTERANCE, "scripted_mock"
        samples = audio.get("audio")
        if samples is not None and getattr(samples, "size", 0):
            backend = "vosk" if cfg.stt == "auto" else cfg.stt
            try:
                from roboveil.stt import make_stt

                stt = make_stt(backend, sample_rate=audio.get("sample_rate") or 16000)
                text = (stt.transcribe(samples, sample_rate=audio.get("sample_rate") or 16000) or "").strip()
                if text:
                    return text, f"local_stt:{stt.name}"
                self.notes.append(f"stt: {backend} returned an empty transcript")
            except Exception as e:
                self.notes.append(f"stt: {backend} unavailable ({type(e).__name__})")
        if cfg.utterance:
            return cfg.utterance, "operator_text"
        if samples is None or not getattr(samples, "size", 0):
            return None, "no_audio"
        return None, "no_transcript"

    def _log_frame(self, blurred, n_faces: int, n_text: int):
        if blurred is None:
            return
        payload = self.private.encode_jpeg(blurred)
        actions = {"face": "blur" if n_faces else "none"}
        if n_text:
            actions["pii_text"] = "redact"
        self.log.append(
            "frame_outbound",
            {"faces": int(n_faces), "pii_text_boxes": int(n_text)},
            actions,
            sha256_bytes(payload),
            False,
            extra={
                "width": int(blurred.shape[1]),
                "height": int(blurred.shape[0]),
                "bytes": len(payload),
                "note": "privacy-safe JPEG hashed only; pixels stay on this machine and are not sent",
            },
        )

    def _write_still(self, raw, blurred, counts: dict):
        if raw is None or blurred is None:
            return None
        panel = _compose(raw, blurred, counts["faces"], counts["pii_text_boxes"])
        raw_path = self.dir / "raw.jpg"
        blur_path = self.dir / "blurred.jpg"
        panel_path = self.dir / "side_by_side.jpg"
        cv2.imwrite(str(raw_path), raw)
        cv2.imwrite(str(blur_path), blurred)
        cv2.imwrite(str(panel_path), panel)
        self.notes.append(f"still: {panel_path}")
        return panel_path


def _compose(raw, blurred, n_faces: int, n_text: int):
    if raw.shape != blurred.shape:
        blurred = cv2.resize(blurred, (raw.shape[1], raw.shape[0]))
    gap = 8
    bar = 36
    canvas = np.full((raw.shape[0] + bar, raw.shape[1] * 2 + gap, 3), 30, dtype=np.uint8)
    canvas[bar:, : raw.shape[1]] = raw
    canvas[bar:, raw.shape[1] + gap :] = blurred
    font = cv2.FONT_HERSHEY_SIMPLEX
    cv2.putText(canvas, "RAW (stays on this machine)", (8, 24), font, 0.55, (230, 230, 230), 1, cv2.LINE_AA)
    cv2.putText(
        canvas,
        f"PRIVACY SAFE  faces={n_faces}  text_bars={n_text}",
        (raw.shape[1] + gap + 8, 24),
        font,
        0.55,
        (230, 230, 230),
        1,
        cv2.LINE_AA,
    )
    return canvas


def parse_args(argv=None):
    p = argparse.ArgumentParser(
        prog="python -m adapters.reachy_mini",
        description="Reachy Mini adapter: blur frames and redact transcripts before anything leaves the machine.",
    )
    p.add_argument("--mock", action="store_true", help="synthetic frame and a scripted transcript; no daemon")
    p.add_argument("--frames", type=int, default=3, help="how many camera frames to process")
    p.add_argument("--frame-wait", type=float, default=5.0, help="seconds to wait for the first frame")
    p.add_argument("--seconds", type=float, default=1.0, help="how long to pull microphone samples")
    p.add_argument("--out", type=Path, default=ROOT / "outputs" / "reachy_mini")
    p.add_argument("--backend", choices=["mock", "openai", "auto"], default="mock",
                   help="where redacted text goes (default: offline mock, nothing leaves the machine)")
    p.add_argument("--model", default="gpt-4o-mini")
    p.add_argument("--base-url", default=None)
    p.add_argument("--utterance", default=None,
                   help="typed transcript to redact locally; used when the microphone produced no samples")
    p.add_argument("--stt", default="auto", help="auto | scripted | vosk | faster-whisper | none")
    p.add_argument("--media-backend", default="default",
                   help="SDK media_backend: default, local, webrtc, or no_media")
    p.add_argument("--connection-mode", default=None, choices=["localhost_only", "network"],
                   help="SDK connection_mode; omit to let ReachyMini auto-detect")
    p.add_argument("--move-head", action="store_true", help="short documented head move before capture")
    p.add_argument("--no-ocr", action="store_true", help="skip on-camera text redaction")
    return p.parse_args(argv)


def config_from_args(args) -> SessionConfig:
    return SessionConfig(
        mock=bool(args.mock),
        frames=args.frames,
        frame_wait_s=args.frame_wait,
        seconds=args.seconds,
        outdir=Path(args.out),
        backend=args.backend,
        model=args.model,
        base_url=args.base_url,
        utterance=args.utterance,
        stt=args.stt,
        media_backend=args.media_backend,
        connection_mode=args.connection_mode,
        move_head=bool(args.move_head),
        ocr=not bool(args.no_ocr),
    )


def _print_summary(summary: dict) -> None:
    print(f"source: {summary['describe']}")
    print(
        f"frames: {summary['frames']}  shape: {summary['frame_shape']}  "
        f"faces: {summary['faces_blurred']}  text_bars: {summary['pii_text_boxes']}  ocr: {summary['ocr']}"
    )
    print(
        f"audio samples: {summary['audio_samples']}  shape: {summary['audio_shape']}  "
        f"sr: {summary['sample_rate']}  transcript: {summary['transcript_source']}"
    )
    if summary.get("cloud_text"):
        print(f"cloud text: {summary['cloud_text']}")
    print(
        f"receipt: verify_log {summary['verify_log']}  "
        f"raw_media_bytes_sent {summary['raw_media_bytes_sent']}  "
        f"dir {summary['dir']}"
    )
    for line in summary.get("notes") or []:
        print(f"  {line}")


def main(argv=None) -> int:
    args = parse_args(argv)
    cfg = config_from_args(args)
    try:
        summary = ReachyMiniSession(cfg).run()
    except ReachyMiniSdkMissing as e:
        print(e)
        print("Or run without a daemon: python -m adapters.reachy_mini --mock")
        return 2
    except Exception as e:
        print("Could not connect to the Reachy Mini daemon.")
        print("Start it first: reachy-mini-daemon --sim --headless")
        print("Or run without a daemon: python -m adapters.reachy_mini --mock")
        print(f"Error: {type(e).__name__}: {e}")
        return 1
    _print_summary(summary)
    if summary["frames"] < 1:
        print("No camera frame.")
        print("On Linux the daemon media server needs the GStreamer webrtcsink element:")
        print("  https://huggingface.co/docs/reachy_mini/SDK/gstreamer-installation")
        print("In reachy-mini 1.16.0 the simulator eye camera renders only while the MuJoCo viewer is open.")
        print("  xvfb-run -a reachy-mini-daemon --sim --scene minimal")
        return 1
    return 0
