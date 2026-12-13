# RoboVeil

A free, open-source privacy gateway (Apache 2.0): it blurs faces in camera frames, masks personal details in speech or text (spoken and written phone numbers, Social Security numbers, emails, payment cards, addresses, dates of birth, plus names, organizations, and places with local NER), shows exactly what leaves the device in an outbound payload inspector, writes a tamper-evident hash-chained log, and generates a one-page Privacy / IRB receipt per session. Only cleaned text is forwarded to an OpenAI-compatible LLM endpoint.

RoboVeil is a technical safeguard that helps meet privacy and IRB requirements. It is not automatic legal or IRB compliance.

## V1.0 at a glance (December 2026)

- **Live PC adapter** (`python -m adapters.pc_demo`): USB webcam + USB headset (for example a Jabra 510) + a local web dashboard at http://localhost:8000 with four panels: raw vs face-blurred camera, speech and typed text (raw local transcript vs redacted text sent), outbound payload inspector, and the Privacy / IRB receipt.
- **Spoken-number and NER redaction** in `roboveil/pii.py`: "five five five one two three ...", "double two", "john dot doe at example dot com", "born on march fourteenth nineteen ninety", spaCy `en_core_web_sm` for PERSON / ORGANIZATION / LOCATION, and a deterministic rules fallback when the model is not installed. No LLM decides what is allowed or blocked; detectors are combined fail-closed.
- **Outbound payload inspector** (`roboveil/inspector.py`): every cloud call records the URL, method, sanitized headers (keys shown as `[REDACTED]`), the exact redacted body, `raw_media_bytes_sent`, and the `payload_sha256` that also appears in the hash-chained log. Text payloads that look like raw media are blocked.
- **Privacy / IRB receipt** (`roboveil/receipt.py`): one-page printable HTML plus JSON with session ID, start and end time, destination hosts, proof of zero raw media bytes, redacted entity counts, face-blur frame counts, the SHA-256 chain root, and a live `verify_log` PASS / FAIL.
- **Adversarial eval**: 146 tough items (122 gold spans, 40 hard negatives). Measured results are below and in `results/pii_adversarial_eval.md`.

## Live PC demo quickstart (Ed's PC, USB camera, Jabra 510)

Plug in the USB camera and the Jabra 510 first. Then, from the unzipped folder:

```bash
python3.12 -m venv .venv
# Windows: .venv\Scripts\activate      macOS / Linux: source .venv/bin/activate
python -m pip install -r requirements.txt
python scripts/download_models.py --vosk     # optional: local speech-to-text model for the mic button

# Optional: real cloud model. Leave unset to use the offline mock cloud automatically.
# Windows PowerShell: $env:OPENAI_API_KEY="sk-..."     macOS / Linux: export OPENAI_API_KEY=sk-...

python -m adapters.pc_demo                   # then open http://localhost:8000
```

Useful flags:

| Flag | What it does |
| --- | --- |
| `--camera 1` | pick another webcam index (the dashboard also has a "Find cameras" button) |
| `--audio-device 3` | pick the mic by index (the dashboard lists inputs and preselects a Jabra if it sees one) |
| `--port 8001` | use another port (needed if `reachy-mini-daemon` is already on 8000) |
| `--synthetic` | no webcam or mic: synthetic test frames and a scripted transcript, for headless testing |
| `--backend mock` | force the offline mock cloud even when `OPENAI_API_KEY` is set |
| `--stt vosk` / `--stt faster-whisper` / `--stt none` | choose the local speech-to-text backend |

What to try for a 60-second demo recording: wave at the camera (raw on the left, blurred on the right), click "Sample: phone" then "Redact and send" (or speak into the Jabra), watch the exact outbound body appear in the inspector with `raw_media_bytes_sent: 0`, then click "View receipt" and "Print / Save PDF".

Where things go: each run writes to `outputs/pc_demo/<session id>/` (hash-chained log, inspector records, mock-cloud inbox with the redacted text only, and the receipts). Raw frames, raw audio, and the raw transcript stay in RAM. The server binds to 127.0.0.1 by default so the raw preview never leaves the PC.

If the mic button reports that `sounddevice` or the Vosk model is missing, typing an utterance in the text box exercises exactly the same redaction, inspector, and receipt path.

The first deployment target is [Pollen Robotics Reachy Mini](https://huggingface.co/docs/reachy_mini) in LinkLab, including Dio's LLM dashboard. The core itself is not Reachy-specific and is meant to be reused on other devices later.

This is a first working version. The same Layer 1 code path is meant to run on LinkLab's Reachy Mini Wireless units, preferably on the laptop that already supports them, without changing robot firmware.

**Confirmed LinkLab setup** (Dr. Jaime Banks, November 2026): three Reachy Mini Wireless units, choreographed and supported from Dio's laptop, plus a dashboard Dio built for LLM connections. The lab's original Reachy (dedicated computer, unused for many months) is out of scope. Integration should be non-disruptive: a reversible sidecar is the recommended first test. See `governance/DIO_DASHBOARD_INTEGRATION_PLAN.md`.

It is research software, not a complete privacy guarantee.

**F-1 / unpaid work.** This project is unpaid, open-source research. It is not a commercial product and is not offered for sale. If you are in the United States on an F-1 visa, confirm any use with your DSO or counsel before you do paid work or a formal lab deployment.

## Honest limits

- **Raw audio streaming is not protected.** If a robot app streams the microphone to a realtime cloud API (for example Pollen's Conversation app and the OpenAI Realtime API), spoken digits still reach the model even if a later transcript is cleaned. The supported path is local speech-to-text, then PII masking, then **text only** to the cloud.
- Face blur uses OpenCV YuNet. It can miss faces that are small, turned, or poorly lit, and it can blur things that are not faces.
- The PII engine (regex, spoken-number rules, contextual rules, and spaCy `en_core_web_sm` NER) is measured on a hand-written adversarial set, not on real speech. It still misses lowercase place names without a cue ("the clinic in fayetteville"), some organizations, and letter-by-letter spelling, and it flags some product codes and tracking numbers as phone or account numbers. See `results/pii_adversarial_eval.md` for every miss and false positive. Presidio is optional and is not required.
- The PC demo blurs faces only. Text on paper or screens in view of the camera (for example the address card in the synthetic test frame) is not blurred in the PC demo yet.
- `raw_media_bytes_sent: 0` is checked by scanning every outbound body for image, audio, and video signatures and base64 data-URI markers. It proves that no recognizable media file was in the payload, not that the redacted text is free of every personal detail.
- The hash-chained log is tamper-evident, not tamper-proof. Someone with write access can rewrite the file if they also rewrite later hashes. Anchoring the latest hash elsewhere closes that gap.
- Simulator timings on a desktop are not Raspberry Pi or lab-laptop timings. Measure again on Dio's laptop (and on a Wireless CM4 only if that is in scope). See `governance/PRIVACY_EVAL_REPORT.md` for what has been measured and what is still pending.
- Publication of work that involves people requires IRB approval and a faculty sponsor. Phase 1 is synthetic and self-test only. Dr. Banks is open to coordinating a sponsor role for Phase 2.

## Quickstart (no robot required)

Python 3.11 or 3.12. Pollen's docs recommend 3.12 for the SDK: https://huggingface.co/docs/reachy_mini/SDK/installation

```bash
python3.12 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt    # or: pip install -e ".[dev,ner,pc-demo]"

# Tests (mock the SDK; no daemon, no microphone, no models beyond YuNet; spaCy tests skip if the model is missing)
python -m pytest
python scripts/eval_pii_adversarial.py

# Face blur on a synthetic still, side by side
python scripts/side_by_side.py --image data/faces/synthetic_livingroom.jpg

# Scripted speech demos (fictional SSN area 000, 555 telephone numbers)
python scripts/speech_demo.py

# PII precision / recall and a local benchmark (reports only measured numbers)
python scripts/eval_pii.py
python scripts/eval_faces.py
python scripts/bench.py

# Check a log
python verify_log.py outputs/speech/roboveil_log.jsonl outputs/speech/cloud/cloud_inbox.jsonl
```

### Simulator (optional)

Install and start the official MuJoCo simulator, from
https://huggingface.co/docs/reachy_mini/platforms/simulation/get_started

```bash
pip install "reachy-mini[mujoco]"

# Linux / Windows, with a window:
reachy-mini-daemon --sim
# Headless (no GUI):
reachy-mini-daemon --sim --headless
# macOS GUI needs:
# mjpython -m reachy_mini.daemon.app.main --sim
```

On Linux the SDK also expects system GStreamer and PyGObject. See Pollen's installation guide.

In a second terminal, with the same virtualenv:

```bash
python scripts/sim_smoke.py --out outputs/smoke
python scripts/side_by_side.py --sim --out outputs/side_by_side
```

API used (from the official SDK, not guessed):

- Connect: `from reachy_mini import ReachyMini` then `with ReachyMini() as mini:`
- Head motion: `mini.goto_target(head=create_head_pose(...), antennas=..., duration=...)`
- Camera: `mini.media.get_frame()` returns a BGR `uint8` array of shape `(height, width, 3)`, or `None`
- Audio: `mini.media.start_recording()`, `get_audio_sample()`, `stop_recording()`, `get_input_audio_samplerate()`

`PrivateMedia` (Layer 1) wraps any media object that provides `get_frame()`, so a blurred frame is returned and a log entry is written. The Reachy Mini SDK calls themselves stay in the Layer 2 adapter scripts.

## Adversarial PII eval (measured on the build box, 2026-12-13T01:15:18Z UTC)

`python scripts/eval_pii_adversarial.py` runs `data/pii_adversarial_testset.json` (146 items: spoken and spelled SSNs, phones, emails, cards, addresses, dates of birth, names, organizations, places, messy ASR text, and 40 hard negatives such as prices, room numbers, scores, model numbers, and years). Results on Linux x86_64, Python 3.12, 8 CPUs, spaCy 3.8:

| Config | Precision | Recall | F1 | Full-coverage recall | p50 latency | p95 latency |
| --- | --- | --- | --- | --- | --- | --- |
| Default (spaCy NER + rules) | 0.974 | 0.910 | 0.941 | 0.885 | 2.88 ms | 3.49 ms |
| Rules only (no spaCy model) | 0.981 | 0.861 | 0.917 | 0.828 | 0.12 ms | 0.20 ms |

Spoken and written SSNs (9 of 9), phone numbers (15 of 15), addresses (13 of 13), and dates of birth (11 of 11) were all caught. Weakest areas: locations (8 of 15 caught with spaCy), letter-by-letter or mixed-word emails (2 partially masked), and a card number with a wrong checksum (missed). False positives: a 10-digit product SKU, a spoken 9-digit tracking number, and "james street" as a person. 2 of 40 hard negatives were flagged.

Read these numbers with care: the set was written by the same developer who wrote the detectors, it is typed ASR-style text rather than real microphone output, and three small fixes were made after the first run (the first-run numbers are kept in the report). It is a regression baseline, not a field accuracy claim. Measure again on real Jabra 510 recordings before quoting accuracy.

## Architecture: two layers

RoboVeil is split into a reusable core and thin device adapters. Future laptops, Jetson or Pi cameras, other robots, or mobile apps should plug into Layer 1 without rewriting it.

**Layer 1: Core Privacy Gateway** (`roboveil/`). Device-agnostic. Handles camera-frame blur, audio and text redaction, tamper-evident hash-chained logging, and optional OpenAI-compatible proxy forwarding (Anthropic-compatible forwarding belongs in this layer when it is added; it is not implemented yet). This package must not import `reachy_mini` or any other hardware SDK, and it must not assume a particular robot, dashboard, or device path. `PrivateMedia` talks to a duck-typed object with `get_frame()` (and optional audio methods).

**Layer 2: Thin Device Adapters.** All hardware and dashboard glue lives here.

- **Adapter #1 (now):** Reachy Mini (simulator or Wireless) plus Dio's LLM dashboard. The recommended first dashboard hook is Pattern A, a reversible local sidecar. See `governance/DIO_DASHBOARD_INTEGRATION_PLAN.md`. Reachy SDK usage today is in `scripts/sim_smoke.py` and `scripts/side_by_side.py` (the `--sim` path).
- **Adapter #2 (V1.0):** the live PC demo in `adapters/pc_demo/` (USB webcam, USB headset, local FastAPI dashboard). All webcam, microphone, and web UI code lives there.
- **Future adapters:** a Jetson or Raspberry Pi camera, other robot platforms, or an iOS or Android app, each calling the same Layer 1 interface.

```mermaid
flowchart TB
  subgraph L2[Layer 2: Thin Device Adapters]
    a1["Adapter 1: Reachy Mini and Dio's LLM dashboard"]
    a2["Adapter 2: PC demo, USB webcam, Jabra 510, local dashboard"]
    future["Future: Jetson or Pi, other robots, mobile apps"]
  end
  subgraph L1[Layer 1: Core Privacy Gateway]
    pm[PrivateMedia / face blur]
    pii[PIIEngine + policy + local STT]
    log[Hash-chained log]
    cloud[Proxy: mock or OpenAI-compatible]
    insp[Outbound payload inspector]
    rcpt[Privacy / IRB receipt]
  end
  a1 --> pm
  a1 --> pii
  a2 --> pm
  a2 --> pii
  future --> pm
  future --> pii
  cam[Camera or sim frame] --> a1
  mic[Microphone, wav, or text] --> a1
  pm --> blur[YuNet + face blur]
  blur --> log
  blur --> outFrame[Outbound JPEG]
  pii --> log
  pii --> cloudText[Cleaned text only]
  cloudText --> cloud
  cloud --> insp
  insp --> rcpt
  log --> rcpt
```

The raw frame and the raw transcript stay on the machine for a local before/after view. They are not what the cloud proxy sends.

## Responsible AI Governance Kit

Lab and IRB supporting documents live in `governance/`:

- `governance/NIST_AI_RMF_RISK_REGISTER.md`: NIST AI RMF (Govern, Map, Measure, Manage) risks for LinkLab.
- `governance/SYSTEM_MODEL_CARD.md`: components, intended use, limits, and a data-flow and retention table (what stays in RAM, what is logged, what may leave to an LLM).
- `governance/PRIVACY_EVAL_REPORT.md`: measured box results from 23 November 2026, pending measurements, and commands to reproduce them on Dio's or Edouard's laptop.
- `governance/DIO_DASHBOARD_INTEGRATION_PLAN.md`: three non-disruptive patterns (sidecar proxy, SDK middleware, one-unit sandbox) and a five-question checklist for Dio.

The kit is not legal advice and is not an approved IRB protocol.

## Week-by-week layout (updated after the LinkLab confirmation)

| Week | Focus | What you should see |
| --- | --- | --- |
| 1 | Dio first: discovery checklist, rerun `pytest` and eval scripts on a laptop, keep the simulator path warm | Answers on dashboard stack and audio vs text; 27 tests passing; no change to her production robots |
| 2 | Pattern A sidecar against a mock or test endpoint; scripted PII and face stills; optional local STT | A reversible base-URL toggle; mock inbox contains only cleaned text; instant rollback documented |
| 3 | If Dio agrees, Pattern C: same sidecar or wrappers on one sandbox Wireless unit only | Side-by-side stills and a verified log from that unit; the other two units untouched; Phase 1 only (no human-subjects study) |
| 4 | Share the governance kit with Dr. Banks; Phase 1 metrics write-up; preprint outline that does not use human-subjects data | IRB and faculty-sponsor conversation for Phase 2; public repo and honest limits page |

Phase 2 (human-subjects evaluation and any preprint that uses those data) starts only after IRB approval and a faculty sponsor.

## Project layout

```
roboveil/           Layer 1: Core Privacy Gateway (device-agnostic; no hardware SDK imports)
  pii.py            regex + spoken-number + contextual rules + spaCy NER, fail-closed
  inspector.py      outbound payload inspector (sanitized headers, exact body, raw-media check)
  receipt.py        one-page HTML and JSON Privacy / IRB receipt
scripts/            Layer 2 Adapter #1 helpers, plus eval and bench (Reachy SDK only in sim_smoke and side_by_side --sim)
  eval_pii_adversarial.py, build_pii_adversarial_testset.py
adapters/           Layer 2: pc_demo/ (Adapter #2, live PC dashboard) and notes for Adapter #1 and future adapters
tests/              pytest, all mocked; no robot or daemon required
data/               scripted utterances, labeled PII set, synthetic face fixtures
models/             YuNet (shipped); Vosk / Whisper download instructions
governance/         Responsible AI Governance Kit (risk register, system card, eval report, Dio plan)
results/            measured box run from 23 November 2026, plus pii_adversarial_eval.* from 13 December 2026 UTC (not laptop or CM4 numbers)
verify_log.py       check a log for tampering
```

## Speech-to-text backends

The default in demos that do not need a recognizer is `ScriptedSTT` (the text is already known). For real audio:

- **Vosk small** (default real backend): `pip install vosk` and `python scripts/download_models.py --vosk`
- **faster-whisper** (optional): `pip install faster-whisper`
- **whisper.cpp** (optional): install `pywhispercpp` and a ggml model

See `models/README.md`.

## Cloud proxy (Layer 1)

The default backend is an in-process mock. No API key is required, and nothing leaves the machine. Both backends record every call in the outbound payload inspector, with the API key shown only as `[REDACTED]`. An OpenAI-compatible endpoint can be enabled later. An Anthropic-compatible path, if added, belongs in this same Layer 1 module, not in a device adapter. It is not implemented yet.

```bash
export OPENAI_API_KEY=...          # optional, you must provide this
export OPENAI_BASE_URL=https://api.openai.com/v1
python scripts/speech_demo.py --backend openai
```

If no key is set, the openai backend refuses to start rather than sending text without auth.


## Drop-in OpenAI proxy and other OpenAI-compatible providers (V1.1)

The PC demo exposes `POST /v1/chat/completions` (and `GET /v1/models`). Point any app at it:

```python
from openai import OpenAI
client = OpenAI(base_url="http://localhost:8000/v1", api_key="roboveil-local")
client.chat.completions.create(model="gpt-4o-mini", messages=[{"role": "user", "content": "hello"}])
```

Every message is redacted locally, image and audio parts are blocked (counted in `roboveil.raw_media_blocked`), health sentences stay local, and each proxied call appears in the payload inspector and the Privacy / IRB receipt. The `api_key` the client sends is ignored. Tool calls and other request fields are not forwarded. `usage` comes from the upstream provider when it sends one and is 0 with the mock cloud.

Any OpenAI-compatible base URL works for the upstream call, for example Google Gemini:

```
set ROBOVEIL_OPENAI_API_KEY=<your Gemini key>      (or GEMINI_API_KEY / GOOGLE_API_KEY)
python -m adapters.pc_demo --backend openai --model <a Gemini model id> --base-url https://generativelanguage.googleapis.com/v1beta/openai
```

The base URL may be the API root or the full `/chat/completions` URL, and can also come from `ROBOVEIL_OPENAI_BASE_URL` or `OPENAI_BASE_URL`. A personal `OPENAI_API_KEY` is never sent to Google.

## Simulator troubleshooting

- The daemon HTTP API should open at http://localhost:8000/docs (http://reachy-mini.local:8000/docs on Wireless).
- Headless mode: `reachy-mini-daemon --sim --headless`. If MuJoCo cannot open a GL context, try `MUJOCO_GL=egl` or `MUJOCO_GL=osmesa`, or wrap the command with `xvfb-run -a`.
- Linux needs system GStreamer, PyGObject, and the Cairo/GObject development packages to install the SDK. See Pollen's installation guide.
- If the daemon logs `Failed to create webrtcsink element`, the GStreamer WebRTC Rust plugin is missing. On this box that error meant the media server did not start, so `ReachyMini()` with the default backend could not open the camera or microphone. `scripts/sim_smoke.py` then falls back to `media_backend=no_media` and still tests head motion. Face-blur against a live sim frame was not verified here; use `scripts/side_by_side.py --image ...` or run the sim on a machine with a complete media stack. Pollen documents the plugin as a Linux requirement for WebRTC.
- Simulation has no Reachy Mini Audio USB card. A host microphone is used when media starts; a machine without a mic will record no samples.

## Hardware (short)

LinkLab has three Reachy Mini Wireless units (onboard Raspberry Pi CM4, 4 GB). They are supported from Dio's laptop. Run RoboVeil on that laptop first (sidecar or library), not as a required on-device process on all three robots. Face blur at a reduced resolution is a realistic later on-board target; local speech-to-text plus blur plus the official daemon on 4 GB is likely tight and is not yet measured on the lab hardware. The original Reachy is out of scope.

## License

Apache License 2.0. See `LICENSE`.
