# RoboVeil V1.0 build-box run (12 December 2026, evening ET)

Host: Linux x86_64 build box, Python 3.12.16, 8 CPUs, spaCy 3.8.21 with en_core_web_sm 3.8.0. No webcam, no microphone, no PortAudio, no OpenAI key on this box.

## What was verified here

- `python -m pytest`: 57 passed (27 original tests plus 30 new ones for spoken-number and NER redaction, the inspector, receipts, the PC adapter endpoints, the Layer 1 import boundary, and the adversarial set).
- `python scripts/eval_pii_adversarial.py`: see `pii_adversarial_eval.md` and `pii_adversarial_eval.json` in this folder (first, pre-fix run kept in `pii_adversarial_eval_first_run.json`).
- `python -m adapters.pc_demo --synthetic --backend mock --port 8780`: started, every endpoint answered, then the server was stopped with SIGTERM:

```
GET / -> 200 text/html; charset=utf-8
GET /api/status -> 200 application/json
GET /api/frame/raw -> 200 image/jpeg
GET /api/frame/blurred -> 200 image/jpeg
GET /api/audio/devices -> 200 application/json
GET /api/verify -> 200 application/json
POST /api/redact_and_send -> 200
POST /api/record_and_send (synthetic scripted STT) -> 200
GET /api/inspector -> 200 application/json
GET /api/receipt.html -> 200 text/html; charset=utf-8
GET /api/receipt.json -> 200 application/json
receipt: calls_sent 2 raw_media_bytes_sent 0 hashes matched 2 frames 62 verify_log PASS
cloud_text: my social security number is <US_SSN>
```

- The HTML receipt printed to exactly 1 page (US Letter) with headless Chrome.
- The dashboard loaded in headless Chrome with no JavaScript errors; typed samples showed raw vs redacted text, inspector records, and the receipt summary.

## Not verified here (needs a demo PC)

- A real USB webcam (only the synthetic fallback frames ran on this box).
- The Jabra 510 microphone path (`sounddevice` could not load PortAudio on this box) and Vosk transcription (model not downloaded here).
- The OpenAI-compatible backend against the real API (tested only against a local fake HTTP server in `tests/test_inspector.py`).
- Latency on the demo PC. The eval latencies are from this box.
