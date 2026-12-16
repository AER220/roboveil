# Layer 2: Thin Device Adapters

The Core Privacy Gateway lives in `roboveil/` (Layer 1). It must stay free of robot, camera-capture, or microphone imports. This folder holds the thin adapters that connect a specific device or app to that core. A test (`tests/test_layer_boundary.py`) fails if `roboveil/` imports `reachy_mini`, `sounddevice`, `uvicorn`, or calls `cv2.VideoCapture`.

## Adapter #2: live PC demo (V1.0)

`adapters/pc_demo/` turns a PC with a USB webcam and a USB headset (for example a Jabra 510) into a live RoboVeil demo.

```bash
python -m adapters.pc_demo                    # http://localhost:8000, webcam 0, default mic
python -m adapters.pc_demo --camera 1 --audio-device 3 --port 8001
python -m adapters.pc_demo --synthetic        # no webcam or mic (headless test)
```

Files:

- `app.py`: FastAPI app and CLI. Capture thread, calls Layer 1 (`PrivateMedia.blur_frame`, `SpeechVeil`, `PIIEngine`, `ChainLog`, `CloudAdapter`, `PayloadInspector`, `build_receipt`).
- `sources.py`: `WebcamSource` (`cv2.VideoCapture`, DirectShow on Windows) and `SyntheticSource` (synthetic frames, used automatically if no webcam gives frames).
- `audio.py`: `sounddevice` recording into RAM, resampling to 16 kHz, and local STT (Vosk, then faster-whisper).
- `dashboard.html`: the four-panel local dashboard.

Endpoints:

| Method and path | Purpose |
| --- | --- |
| `GET /` | dashboard |
| `GET /api/status` | camera, mic, STT, cloud backend, NER backend, live `verify_log` status |
| `GET /api/frame/raw` | latest raw frame as JPEG, local preview only (never sent, never saved) |
| `GET /api/frame/blurred` | latest face-blurred frame as JPEG |
| `GET /api/cameras`, `POST /api/camera` | probe webcam indexes, switch camera |
| `GET /api/audio/devices` | list input devices, flag a Jabra |
| `POST /api/redact_and_send` | `{"text": "..."}`: redact locally, send cleaned text, return raw vs redacted plus the inspector record |
| `POST /api/record_and_send` | `{"seconds": 5}`: record from the mic, transcribe locally, then the same path |
| `GET /api/inspector` | outbound payload inspector records, newest first |
| `GET /api/verify` | `verify_log` on this session's log |
| `GET /api/receipt.html`, `GET /api/receipt.json` | Privacy / IRB receipt (add `?download=1` to download) |

Privacy notes: the server binds to 127.0.0.1 by default. Raw frames, raw audio, and raw transcripts stay in RAM. Preview frames are logged as counts only (`frame_batch` entries every few seconds), and the session log, inspector records, mock-cloud inbox (redacted text only), and receipts go to `outputs/pc_demo/<session id>/`. The PC demo blurs faces only; text on paper or screens is not blurred yet.

## Adapter #1: Reachy Mini

`adapters/reachy_mini/` connects a Reachy Mini daemon to Layer 1. The MuJoCo simulator is the path to run today. A real Reachy Mini uses the same command once its daemon is up. A ROS 2 adapter is planned next.

```bash
python -m adapters.reachy_mini --mock          # no daemon: synthetic frame and a scripted transcript
python -m adapters.reachy_mini --move-head     # daemon already running (sim or robot)
```

Files:

- `capture.py`: SDK capture (`ReachyMini`, `mini.media.get_frame`, `start_recording`, `get_audio_sample`, `stop_recording`, samplerate and channel getters) and `MockReachyCapture` for CI. No redaction in this file.
- `session.py`: calls Layer 1 (`PrivateMedia` face blur, `OCRRedactor` plus `redact_text_region` when OCR is available, `SpeechVeil`, `ChainLog`, `CloudAdapter`, `PayloadInspector`, `build_receipt`).

Camera frames are face-blurred, and on-camera text the PII engine flags is covered, before a frame is treated as privacy-safe. Microphone samples stay on the machine. A local transcript (or a scripted or typed line) is redacted, and only the cleaned text can leave. The session folder `outputs/reachy_mini/<session id>/` holds the hash-chained log, the inspector record, the mock-cloud inbox (redacted text only), the receipt, and a local raw-vs-privacy-safe still.

The Reachy Mini daemon listens on port 8000. This adapter does not bind that port. Run the PC demo with `--port 8001` if both are up.

Older SDK checks, still useful:

- `scripts/sim_smoke.py`: connects, moves the head, tries one frame and a short audio capture.
- `scripts/side_by_side.py --sim`: one frame, then Layer 1 `PrivateMedia`.

A local dashboard sidecar is design-only, in `governance/DASHBOARD_INTEGRATION_PLAN.md`.

Do not move redaction, logging, or proxy logic into the adapter. Call `roboveil` instead. RoboVeil helps meet privacy and IRB requirements.

## Browser extension

`adapters/browser_extension/` is a Chrome extension for the ChatGPT, Gemini, and Claude websites, plus a loopback bridge:

```bash
python -m adapters.browser_extension          # http://127.0.0.1:8787/demo/
```

The bridge calls Layer 1 (`PIIEngine`, `ChainLog`, `build_receipt`). The placeholder-to-value map stays in the browser. In Chrome, Load unpacked on `adapters/browser_extension/extension` (the folder with `manifest.json`). The parent folder is the Python bridge. Steps, the demo page, and the limits are in `adapters/browser_extension/README.md`. The PC demo above remains Adapter #2.

## Future adapters

Each new target should be a small module or script that:

1. Reads frames, audio, or text from that device or app.
2. Calls Layer 1 (`PrivateMedia`, `SpeechVeil` / `PIIEngine`, `ChainLog`, `CloudAdapter`, `PayloadInspector`, `build_receipt`).
3. Does not fork or rewrite `roboveil/`.

Intended later targets, not built yet: a ROS 2 adapter (planned next), a Jetson or Raspberry Pi camera, other robot platforms, and iOS or Android apps.
