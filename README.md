<h1 align="center">RoboVeil</h1>

<p align="center">
  RoboVeil pixelates faces, masks personal details in speech and on-camera text, and keeps a tamper-evident log of every outbound payload.<br>
  Only cleaned text is forwarded to an OpenAI-compatible model.
</p>

<p align="center">
  <strong>RoboVeil is a technical safeguard that helps meet privacy and IRB requirements.</strong><br>
  It is not automatic legal or IRB compliance, and it is not a complete privacy guarantee.
</p>

<p align="center">
  <a href="LICENSE"><img alt="Apache 2.0 License" src="https://img.shields.io/badge/license-Apache%202.0-blue"></a>
  <a href="pyproject.toml"><img alt="Python 3.11+" src="https://img.shields.io/badge/python-3.11%2B-blue"></a>
  <a href="#privacy-irb-receipt-and-log-verification"><img alt="0 Raw Media Bytes" src="https://img.shields.io/badge/0%20Raw%20Media%20Bytes-outbound-2ea44f"></a>
  <a href="#drop-in-openai-proxy"><img alt="OpenAI-compatible proxy" src="https://img.shields.io/badge/proxy-OpenAI--compatible-blue"></a>
</p>

<p align="center">
  <img src="docs/images/roboveil-live-dashboard.png" alt="RoboVeil live PC dashboard. The raw camera frame stays local. The privacy-safe frame shows the face pixelated. A spoken name is replaced with a PERSON tag. The outbound inspector reports zero raw media bytes and verify_log PASS." width="100%">
</p>

<p align="center">
  <em>Live PC dashboard. The raw frame stays on the machine (<code>RAW · LOCAL ONLY (RAM)</code>). The privacy-safe frame (<code>PRIVACY-SAFE · WHAT COULD LEAVE</code>) shows the face pixelated. Local speech-to-text redacts the spoken name: <code>Ed Gonzalez</code> becomes <code>&lt;PERSON&gt;</code>. The inspector records a POST to <code>https://api.openai.com/v1/chat/completions</code> (PC demo default model <code>gpt-4o-mini</code>) with <code>raw_media_bytes_sent: 0</code>. The receipt shows <code>verify_log: PASS</code>.</em>
</p>

<p align="center">
  <img src="docs/images/roboveil-ocr-redaction.png" alt="RoboVeil live PC dashboard with OCR on. Handwritten text on an envelope is covered by solid dark REDACTED bars on the privacy-safe frame, next to speech redaction and the outbound payload inspector." width="100%">
</p>

<p align="center">
  <em>Same kind of live session, with OCR PII text redaction on (this view is <code>localhost:8001</code>). Handwritten lines on an envelope stay visible only in the raw local frame. The privacy-safe frame covers them with solid dark <code>REDACTED</code> bars. Speech redaction and the outbound payload inspector keep running beside the camera. <code>raw_media_bytes_sent</code> stays 0.</em>
</p>

<p align="center">
  <a href="https://youtu.be/nrfvj-5SXRQ">
    <img src="https://img.youtube.com/vi/nrfvj-5SXRQ/maxresdefault.jpg" alt="Watch the live RoboVeil demo on YouTube" width="720">
  </a>
</p>

<p align="center">
  <a href="https://youtu.be/nrfvj-5SXRQ">Watch the live RoboVeil demo on YouTube</a>
</p>

## Contents

- [5-minute PC quick start](#5-minute-pc-quick-start)
- [Drop-in OpenAI proxy](#drop-in-openai-proxy)
- [How it works](#how-it-works)
- [Measured results](#measured-results)
- [Privacy / IRB receipt and log verification](#privacy-irb-receipt-and-log-verification)
- [Honest limits](#honest-limits)
- [LinkLab and Reachy Mini](#linklab-and-reachy-mini)
- [Responsible AI Governance Kit](#responsible-ai-governance-kit)
- [Week-by-week layout](#week-by-week-layout)
- [Project layout](#project-layout)
- [Speech-to-text backends](#speech-to-text-backends)
- [Simulator](#simulator)
- [Simulator troubleshooting](#simulator-troubleshooting)
- [Hardware](#hardware)
- [License](#license)

## 5-minute PC quick start

Python 3.11 or 3.12. `pyproject.toml` requires `>=3.11`. Pollen's Reachy Mini docs recommend 3.12 for the SDK: https://huggingface.co/docs/reachy_mini/SDK/installation

Plug in a USB camera and a USB headset (for example a Jabra 510) first. From the repo folder:

```bash
python3.12 -m venv .venv
# Windows: .venv\Scripts\activate      macOS / Linux: source .venv/bin/activate
python -m pip install -r requirements.txt
python scripts/download_models.py --vosk     # optional: local speech-to-text model for the mic button

# Optional real cloud. Leave unset and the offline mock cloud is used.
# Windows PowerShell: $env:OPENAI_API_KEY="sk-..."
# macOS / Linux:      export OPENAI_API_KEY=sk-...

python -m adapters.pc_demo                   # http://localhost:8000
python -m adapters.pc_demo --port 8001       # when port 8000 is taken (reachy-mini-daemon)
```

`requirements.txt` installs `rapidocr-onnxruntime`, so on-camera OCR redaction can turn on. If that import fails, the dashboard still runs and OCR stays off.

| Flag | What it does |
| --- | --- |
| `--camera 1` | pick another webcam index (the dashboard also has a "Find cameras" button) |
| `--audio-device 3` | pick the mic by index (the dashboard lists inputs and preselects a Jabra if it sees one) |
| `--port 8001` | use another port (needed if `reachy-mini-daemon` is already on 8000) |
| `--synthetic` | no webcam or mic: synthetic test frames and a scripted transcript, for headless testing |
| `--backend mock` | force the offline mock cloud even when `OPENAI_API_KEY` is set |
| `--stt vosk` / `--stt faster-whisper` / `--stt none` | choose the local speech-to-text backend |

What to try for a 60-second demo recording: wave at the camera (raw on the left, pixelated on the right), click "Sample: phone" then "Redact and send" (or speak into the headset), watch the exact outbound body appear in the inspector with `raw_media_bytes_sent: 0`, then click "View receipt" and "Print / Save PDF". Hold a handwritten note with a fictional phone or email in frame while OCR is on, and the privacy-safe side should cover the lines the PII engine flags.

Each run writes to `outputs/pc_demo/<session id>/` (hash-chained log, inspector records, mock-cloud inbox with the redacted text only, and the receipts). Raw frames, raw audio, and the raw transcript stay in RAM. The server binds to 127.0.0.1 by default so the raw preview never leaves the PC.

If the mic button reports that `sounddevice` or the Vosk model is missing, typing an utterance in the text box exercises the same redaction, inspector, and receipt path.

### Tests and evals (no robot)

```bash
python3.12 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt    # or: pip install -e ".[dev,ner,pc-demo]"

# Tests (mock the SDK; no daemon, no microphone; spaCy tests skip if the model is missing)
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

Recorded pytest counts from the build box: 27 passed on 23 November 2026 (`results/BOX_RUN.md`); 57 passed on 12 December 2026 (`results/V1_BOX_RUN.md`). That December note describes the 57 as the original 27 plus 30 tests for spoken-number and NER redaction, the inspector, receipts, the PC adapter endpoints, the Layer 1 import boundary, and the adversarial set. This tree also contains `tests/test_ocr_redaction.py` and `tests/test_proxy.py`. Run `python -m pytest` and use the number it prints.

## Drop-in OpenAI proxy

The PC demo exposes `POST /v1/chat/completions` and `GET /v1/models`. Point any OpenAI client at it. With `--port 8001`, change the base URL port to match.

```python
from openai import OpenAI
client = OpenAI(base_url="http://localhost:8000/v1", api_key="roboveil-local")
client.chat.completions.create(model="gpt-4o-mini", messages=[{"role": "user", "content": "hello"}])
```

Every message is redacted locally. Image and audio parts are blocked (counted in `roboveil.raw_media_blocked`). Health sentences stay local. Each proxied call appears in the payload inspector and the Privacy / IRB receipt. The `api_key` the client sends is ignored. Tool calls and other request fields are not forwarded. `usage` comes from the upstream provider when it sends one, and is 0 with the mock cloud.

The default cloud backend is an in-process mock. No API key is required, and nothing leaves the machine. Both backends record every call in the outbound payload inspector, with the API key shown only as `[REDACTED]`.

```bash
export OPENAI_API_KEY=...          # optional, you must provide this
export OPENAI_BASE_URL=https://api.openai.com/v1
python scripts/speech_demo.py --backend openai
```

If no key is set, the openai backend refuses to start rather than sending text without auth.

Any OpenAI-compatible base URL works for the upstream call, for example Google Gemini:

```
set ROBOVEIL_OPENAI_API_KEY=<your Gemini key>      (or GEMINI_API_KEY / GOOGLE_API_KEY)
python -m adapters.pc_demo --backend openai --model <a Gemini model id> --base-url https://generativelanguage.googleapis.com/v1beta/openai
```

The base URL may be the API root or the full `/chat/completions` URL, and can also come from `ROBOVEIL_OPENAI_BASE_URL` or `OPENAI_BASE_URL`. A personal `OPENAI_API_KEY` is never sent to Google.

An Anthropic-compatible path, if added, belongs in Layer 1 (`roboveil/cloud.py`), not in a device adapter. It is not implemented yet.

## How it works

Two layers. Do not collapse them.

| Layer | Where | Rule |
| --- | --- | --- |
| Layer 1, Core Privacy Gateway | `roboveil/` | Device-agnostic. No `reachy_mini` import, and no hardware SDK, hostname, serial port, or dashboard URL baked into redaction, logging, vision, STT, or the proxy. |
| Layer 2, thin adapters | `adapters/`, plus Reachy calls in `scripts/sim_smoke.py` and `scripts/side_by_side.py --sim` | Hardware and dashboard glue. Calls Layer 1. |

**Layer 1** (`roboveil/`). Camera-frame pixelation, optional on-camera text redaction, audio and text PII masking, tamper-evident hash-chained logging, the outbound payload inspector, the Privacy / IRB receipt, and optional OpenAI-compatible forwarding. `PrivateMedia` talks to a duck-typed object with `get_frame()` (and optional audio methods). `get_frame()` returns a face-pixelated frame and can write a log entry. `get_raw_frame()` is local preview only.

**Layer 2.** All hardware and dashboard glue lives here.

- **Adapter #1:** Reachy Mini (simulator or Wireless) plus Dio's LLM dashboard. The recommended first dashboard hook is Pattern A, a reversible local sidecar. See `governance/DIO_DASHBOARD_INTEGRATION_PLAN.md`. Reachy SDK usage today is in `scripts/sim_smoke.py` and `scripts/side_by_side.py` (the `--sim` path).
- **Adapter #2:** the live PC demo in `adapters/pc_demo/` (USB webcam, USB headset, local FastAPI dashboard). Webcam, microphone, and web UI code live there. This is the path in the screenshots above.
- **Future adapters:** a Jetson or Raspberry Pi camera, other robots, or an iOS or Android app, each calling the same Layer 1 interface.

```mermaid
flowchart TB
  subgraph L2[Layer 2: Thin Device Adapters]
    a1["Adapter 1: Reachy Mini and Dio's LLM dashboard"]
    a2["Adapter 2: PC demo, USB webcam, headset, local dashboard"]
    future["Future: Jetson or Pi, other robots, mobile apps"]
  end
  subgraph L1[Layer 1: Core Privacy Gateway]
    pm[PrivateMedia / face pixelation]
    ocr[OCRRedactor when rapidocr is installed]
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
  a2 --> ocr
  future --> pm
  future --> pii
  cam[Camera or sim frame] --> a1
  cam --> a2
  mic[Microphone, wav, or text] --> a1
  mic --> a2
  pm --> blur[YuNet face pixelation]
  ocr --> bars[Solid REDACTED bars on PII text]
  blur --> bars
  bars --> log
  bars --> preview[Privacy-safe frame, local preview]
  pii --> log
  pii --> cloudText[Cleaned text only]
  cloudText --> cloud
  cloud --> insp
  insp --> rcpt
  log --> rcpt
```

On the PC dashboard, each frame is face-pixelated first (`PrivateMedia.blur_frame`). If OCR is on, `OCRRedactor` reads the raw frame locally, the same PII engine decides which lines are personal, and `redact_text_region` paints a solid dark bar on the pixelated copy. The cloud proxy sends cleaned text. Image and audio parts are blocked. The raw frame and the raw transcript stay on the machine for the before/after view.

`VisionVeil` in `roboveil/vision.py` can also blur text regions and screen-like quadrilaterals. The PC dashboard does not call it. Screen detection is not on the live path shown above.

### What the core masks

`roboveil/pii.py` is deterministic and fail-closed. Regex covers US SSN, phone, email, credit card (Luhn), address, health terms, and date of birth. Spoken-number runs, spoken emails, spoken addresses, and spoken dates of birth are included, along with contextual name, place, and organization rules. spaCy `en_core_web_sm` supplies PERSON, ORGANIZATION, and LOCATION when the model is installed, with a rules fallback when it is not. No LLM decides what is allowed or blocked. Presidio is optional and is not required.

The outbound payload inspector (`roboveil/inspector.py`) records, for every cloud call: URL, method, sanitized headers (secret header names shown as `[REDACTED]`), the exact redacted body, `raw_media_bytes_sent`, and `payload_sha256` (the same hash is in the log). Text payloads that look like raw media are blocked.

## Measured results

Every figure below is copied from `results/`. Nothing here is a field accuracy claim, a Raspberry Pi number, or a lab-laptop number. The screenshots are one live PC session, not an eval score.

### Adversarial PII eval (13 December 2026)

Source: `results/pii_adversarial_eval.md` and `results/pii_adversarial_eval.json`. Run `2026-12-13T01:15:18Z` UTC. Host: Linux x86_64, Python 3.12.16, 8 CPUs, spaCy 3.8.21. Command: `python scripts/eval_pii_adversarial.py` on `data/pii_adversarial_testset.json` (146 items, 122 gold spans, 40 hard negatives with no PII: prices, room numbers, scores, model numbers, years, and similar).

| Config | Precision | Recall | F1 | Full-coverage recall | p50 latency | p95 latency |
| --- | --- | --- | --- | --- | --- | --- |
| Default (spaCy NER + rules) | 0.974 | 0.910 | 0.941 | 0.885 | 2.88 ms | 3.49 ms |
| Rules only (no spaCy model) | 0.981 | 0.861 | 0.917 | 0.828 | 0.12 ms | 0.20 ms |

Redaction-level means any label counts (what matters for leakage). Full-coverage recall counts a gold span only if every letter and digit of it was masked. On the default config, typed recall matched any-label recall (0 spans caught under a different label).

Default config, from the same file:

- Gold spans caught: 111 of 122 (11 missed). Fully covered: 108.
- Predicted spans scored: 116. False positives: 3 (PERSON, PHONE_NUMBER, ACCOUNT_NUMBER).
- Hard negatives: 2 of 40 items had at least one false positive.

| Entity | Support | Caught (any label) | Fully covered |
| --- | --- | --- | --- |
| CREDIT_CARD | 9 | 8 (0.89) | 8 (0.89) |
| DATE_OF_BIRTH | 11 | 11 (1.00) | 11 (1.00) |
| EMAIL_ADDRESS | 12 | 12 (1.00) | 10 (0.83) |
| LOCATION | 15 | 8 (0.53) | 7 (0.47) |
| ORGANIZATION | 14 | 13 (0.93) | 13 (0.93) |
| PERSON | 24 | 22 (0.92) | 22 (0.92) |
| PHONE_NUMBER | 15 | 15 (1.00) | 15 (1.00) |
| US_ADDRESS | 13 | 13 (1.00) | 13 (1.00) |
| US_SSN | 9 | 9 (1.00) | 9 (1.00) |

Spoken and written SSNs (9 of 9), phone numbers (15 of 15), addresses (13 of 13), and dates of birth (11 of 11) were all caught. Weakest area: locations (8 of 15). Three gold spans were only partly covered (two emails, and a city/state span that left the city visible). A card number with a wrong checksum was missed. False positives: a 10-digit product SKU, a spoken 9-digit tracking number, and "james street" as a person.

Rules only: 105 of 122 gold spans caught, 101 fully covered, 2 false positives, and the same 2 of 40 hard negatives.

The set was written by the same developer who wrote the detectors, so the final numbers are optimistic for this set. Text is typed to look like speech-to-text output. It was not produced by a microphone. All values are fictional. Treat the table as a regression baseline. Measure again on real headset recordings before quoting accuracy.

The detectors were run once before any fixes, at `2026-12-13T01:04:30Z` UTC (`results/pii_adversarial_eval_first_run.json`). After that run, three general fixes were made (phone numbers in parentheses, spoken toll-free "eight hundred", and ignoring spaCy entities that are only cue words such as "SSN" or "zip code"), and full coverage was changed to ignore punctuation. First-run numbers used the older coverage rule, which also counted punctuation:

| Config | Precision | Recall | F1 | Full-coverage recall | p50 | p95 |
| --- | --- | --- | --- | --- | --- | --- |
| Default (spaCy NER + rules) | 0.942 | 0.910 | 0.925 | 0.861 | 2.94 ms | 3.91 ms |
| Rules only (no spaCy model) | 0.981 | 0.861 | 0.917 | 0.811 | 0.12 ms | 0.20 ms |

Every miss and false positive is listed in `results/pii_adversarial_eval.md`.

### Earlier build-machine run (23 November 2026)

Source: `results/BOX_RUN.md`, `results/bench.json`, `results/eval_pii.json`, `results/eval_faces.json`. Host: 8-core Intel Xeon, about 15.6 GiB RAM, Python 3.12.16, OpenCV 5.0.0. These are not Raspberry Pi or lab-laptop numbers.

`python -m pytest`: 27 passed (SDK mocked; no daemon, no microphone, no Vosk or Whisper).

`scripts/eval_pii.py`, regex only, 18 labeled items in `data/pii_testset.json`: precision 1.000, recall 1.000, F1 1.000 (tp=18, fp=0, fn=0). This is a small fixture set, separate from the adversarial eval above.

`scripts/eval_faces.py`, YuNet, IoU 0.3: one synthetic portrait (no real people) plus a generated empty sketch. Detection tp=1, fp=0, fn=0. `blur_region` changed pixels in the 1 gold box. Side-by-side still: `results/side_by_side.jpg`.

`scripts/bench.py` on that same synthetic still:

| Step | n | median |
| --- | --- | --- |
| PII regex, 223-character utterance | 50 | 0.313 ms (mean 0.314, p95 0.343) |
| 640x360 detect | 50 | 4.980 ms |
| 640x360 blur | 50 | 5.377 ms |
| 640x360 full `get_frame` (detect, blur, JPEG, log) | 25 | 5.669 ms |
| 1280x720 detect | 50 | 16.742 ms |
| 1280x720 blur | 50 | 18.606 ms |
| 1280x720 full `get_frame` | 25 | 19.948 ms |

Process RSS at the end of that bench: 139.3 MiB.

On that box, `reachy-mini-daemon --sim --headless` started and `http://127.0.0.1:8000/docs` returned 200. `scripts/sim_smoke.py` connected after falling back to `media_backend=no_media` and reported `head_move: ok`. A live simulator camera frame and microphone capture were not verified there (the daemon logged a missing GStreamer WebRTC plugin, `get_frame()` returned None, and no audio samples arrived). Face blur was verified on still images. Vosk and whisper.cpp were not installed or timed. The optional OpenAI-compatible path was not sent a real request.

### V1 box run (12 December 2026)

Source: `results/V1_BOX_RUN.md`. Host: Linux x86_64, Python 3.12.16, 8 CPUs, spaCy 3.8.21 with `en_core_web_sm` 3.8.0. No webcam, no microphone, no PortAudio, and no OpenAI key on that box.

- `python -m pytest`: 57 passed.
- `python -m adapters.pc_demo --synthetic --backend mock --port 8780` answered the dashboard, frame, audio-device, verify, redact, inspector, and receipt routes, then was stopped with SIGTERM. The receipt on that run: `calls_sent` 2, `raw_media_bytes_sent` 0, hashes matched 2, frames 62, `verify_log` PASS. Cloud text included `my social security number is <US_SSN>`.
- The HTML receipt printed to 1 US Letter page in headless Chrome. The dashboard loaded with no JavaScript errors.

Not verified on that box: a real USB webcam, the Jabra microphone path, Vosk, a real OpenAI request (the OpenAI-compatible path was tested only against a local fake HTTP server in `tests/test_inspector.py`), and latency on Ed's PC. The screenshots at the top are from a live webcam session. They are not that headless synthetic run. There is no OCR recall or OCR latency figure in `results/`.

## Privacy / IRB receipt and log verification

`roboveil/receipt.py` writes a one-page printable HTML receipt and a JSON twin for each session. The receipt includes session ID, start and end time, destination hosts, proof of zero raw media bytes, redacted entity counts, face-blur frame counts, the SHA-256 chain root, and a live `verify_log` PASS / FAIL.

The dashboard "Privacy / IRB receipt" panel is the same document: View receipt (Print / Save PDF), Download HTML, Download JSON. The footer on that panel states that RoboVeil is a technical safeguard that helps meet privacy and IRB requirements, and that it is not legal advice and not automatic legal or IRB compliance.

The log (`roboveil/log.py`) is a hash-chained JSONL file. It stores counts, categories, actions, and a payload hash. It does not store raw pixels or raw source text.

Check a log from the repo root:

```bash
python verify_log.py outputs/speech/roboveil_log.jsonl outputs/speech/cloud/cloud_inbox.jsonl
# or: python -m roboveil.verify_log path/to/log.jsonl [cloud_inbox.jsonl]
```

Exit code 0 means the chain is intact (`RESULT: INTACT`). Exit code 1 means tampering, or a cloud payload with no matching log entry. The checker prints `RESULT: TAMPERING DETECTED` in that case.

`raw_media_bytes_sent: 0` means every outbound body was scanned for image, audio, and video signatures and for base64 data-URI markers, and none were found. It is evidence that no recognizable media file was in the payload. It is not evidence that the redacted text is free of every personal detail. See [Honest limits](#honest-limits).

The hash chain is tamper-evident. Someone with write access can rewrite the file if they also rewrite later hashes. Anchoring the latest hash on a second machine closes that gap. The receipt is a lab record of what this software did. It is not an IRB approval.

## Honest limits

- **Raw audio streaming is unprotected.** If a robot app streams the microphone to a realtime cloud API (for example Pollen's Conversation app and the OpenAI Realtime API), spoken digits still reach the model even when a later transcript is cleaned. The supported path is local speech-to-text, then PII masking, then text only to the cloud. Transcript-only redaction is not enough for raw audio.
- Face pixelation uses OpenCV YuNet. It can miss faces that are small, turned, or poorly lit, and it can pixelate things that are not faces. The published face check is one synthetic portrait and one empty sketch (tp=1, fp=0, fn=0 at IoU 0.3). That is not a recall study.
- The PII engine is measured on a hand-written adversarial set, not on real speech. It still misses lowercase place names without a cue ("the clinic in fayetteville"), some organizations, and letter-by-letter spelling, and it flags some product codes and tracking numbers as phone or account numbers. See `results/pii_adversarial_eval.md`. Presidio is optional and is not required.
- On-camera text redaction runs in the PC demo when `rapidocr-onnxruntime` imports. `OCRRedactor` (`roboveil/ocr.py`) reads lines on the CPU, the PII engine selects personal lines, and `redact_text_region` covers those boxes with a solid dark bar labeled REDACTED. Faces stay pixelated. The dashboard toggle is `POST /api/ocr_toggle`. If RapidOCR is missing, OCR stays off and text in the frame is left as the camera saw it. Between full OCR scans, cached boxes are moved with pyramidal Lucas-Kanade on a local patch. That tracking is not a measured handwriting accuracy. `results/` has no OCR recall or latency number. A missed line stays visible. A false hit covers text that is not personal. Raw OCR text is not logged.
- `PrivateMedia` itself pixelates faces only. Screen-shaped regions are not detected on the PC dashboard path.
- `raw_media_bytes_sent: 0` is a signature scan of outbound bodies (image, audio, video, and base64 data-URI markers). It shows that no recognizable media file was in the payload.
- The hash-chained log is tamper-evident. Anchoring the latest hash elsewhere is still required if you need a record that this machine cannot rewrite alone.
- Simulator timings on a desktop are not Raspberry Pi or lab-laptop timings. Measure again on Dio's laptop (and on a Wireless CM4 only if that is in scope). See `governance/PRIVACY_EVAL_REPORT.md`.
- Publication of work that involves people requires IRB approval and a faculty sponsor. Phase 1 is synthetic and self-test only. The governance kit is supporting material for that conversation. It is not legal advice and not an approved IRB protocol.
- This project does not promise that a photo or clip cannot be misused once it has left the robot.

## LinkLab and Reachy Mini

The first deployment target is [Pollen Robotics Reachy Mini](https://huggingface.co/docs/reachy_mini) in LinkLab, including Dio's LLM dashboard. The core is not Reachy-specific.

This is a first working version. The same Layer 1 path is meant to run on LinkLab's Reachy Mini Wireless units, preferably on the laptop that already supports them, without changing robot firmware.

**Confirmed LinkLab setup** (Dr. Jaime Banks, November 2026): three Reachy Mini Wireless units, choreographed and supported from Dio's laptop, plus a dashboard Dio built for LLM connections. The lab's original Reachy (dedicated computer, unused for many months) is out of scope. Integration should be non-disruptive: a reversible sidecar is the recommended first test. See `governance/DIO_DASHBOARD_INTEGRATION_PLAN.md`.

Connect with Dio before writing integration glue. Prefer a reversible sidecar or a one-unit sandbox so her setup is not disrupted.

### Unpaid open-source research

This project is unpaid, open-source research. It is not a commercial product and is not offered for sale. There is no billing, license-key, or telemetry path. If you are in the United States on an F-1 visa, confirm any use with your DSO or counsel before you do paid work or a formal lab deployment.

## Responsible AI Governance Kit

Lab and IRB supporting documents live in `governance/`:

- `governance/NIST_AI_RMF_RISK_REGISTER.md`: NIST AI RMF (Govern, Map, Measure, Manage) risks for LinkLab.
- `governance/SYSTEM_MODEL_CARD.md`: components, intended use, limits, and a data-flow and retention table (what stays in RAM, what is logged, what may leave to an LLM).
- `governance/PRIVACY_EVAL_REPORT.md`: measured box results from 23 November 2026, pending measurements, and commands to reproduce them on Dio's or Edouard's laptop.
- `governance/DIO_DASHBOARD_INTEGRATION_PLAN.md`: three non-disruptive patterns (sidecar proxy, SDK middleware, one-unit sandbox) and a five-question checklist for Dio.

The kit helps a lab prepare a privacy and IRB conversation. It does not make a deployment approved.

## Week-by-week layout

Updated after the LinkLab confirmation. Phase 2 (human-subjects evaluation, and any preprint that uses those data) starts only after IRB approval and a faculty sponsor.

| Week | Focus | What you should see |
| --- | --- | --- |
| 1 | Dio first: discovery checklist, rerun `pytest` and eval scripts on a laptop, keep the simulator path warm | Answers on dashboard stack and audio vs text; pytest green (build box recorded 27 passed on 23 November 2026 and 57 passed on 12 December 2026); no change to her production robots |
| 2 | Pattern A sidecar against a mock or test endpoint; scripted PII and face stills; optional local STT | A reversible base-URL toggle; mock inbox contains only cleaned text; instant rollback documented |
| 3 | If Dio agrees, Pattern C: same sidecar or wrappers on one sandbox Wireless unit only | Side-by-side stills and a verified log from that unit; the other two units untouched; Phase 1 only (no human-subjects study) |
| 4 | Share the governance kit with Dr. Banks; Phase 1 metrics write-up; preprint outline that does not use human-subjects data | IRB and faculty-sponsor conversation for Phase 2; public repo and honest limits page |

## Project layout

```
roboveil/           Layer 1: Core Privacy Gateway (device-agnostic; no hardware SDK imports)
  pii.py            regex + spoken-number + contextual rules + spaCy NER, fail-closed
  ocr.py            local OCR (rapidocr) plus motion tracking; raw OCR text is not logged
  vision.py         YuNet face pixelation; solid REDACTED bars for OCR text boxes
  media.py          PrivateMedia: duck-typed get_frame(), face-pixelated frame, log entry
  inspector.py      outbound payload inspector (sanitized headers, exact body, raw-media check)
  receipt.py        one-page HTML and JSON Privacy / IRB receipt
  cloud.py          mock cloud and optional OpenAI-compatible adapter
  log.py            hash-chained JSONL
scripts/            Layer 2 Adapter #1 helpers, plus eval and bench (Reachy SDK only in sim_smoke and side_by_side --sim)
  eval_pii_adversarial.py, build_pii_adversarial_testset.py
adapters/           Layer 2: pc_demo/ (Adapter #2, live PC dashboard) and notes for Adapter #1 and future adapters
tests/              pytest, all mocked; no robot or daemon required
data/               scripted utterances, labeled PII set, synthetic face fixtures
models/             YuNet (shipped); Vosk / Whisper download instructions
governance/         Responsible AI Governance Kit (risk register, system card, eval report, Dio plan)
results/            measured box run from 23 November 2026, V1 box run from 12 December 2026, pii_adversarial_eval.* from 13 December 2026 UTC
docs/images/        live PC dashboard screenshots (roboveil-live-dashboard.png, roboveil-ocr-redaction.png)
verify_log.py       check a log for tampering
```

## Speech-to-text backends

The default in demos that do not need a recognizer is `ScriptedSTT` (the text is already known). For real audio:

- **Vosk small** (default real backend): `pip install vosk` and `python scripts/download_models.py --vosk`
- **faster-whisper** (optional): `pip install faster-whisper`
- **whisper.cpp** (optional): install `pywhispercpp` and a ggml model

See `models/README.md`. The live dashboard screenshots show a session that selected faster-whisper on a Jabra SPEAK 510. That is one supported backend, not a measured word-error rate. There is no word-error figure in `results/`.

## Simulator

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

The daemon listens on port 8000. Run the PC demo with `--port 8001` if both are up.

API used (from the official SDK, not guessed):

- Connect: `from reachy_mini import ReachyMini` then `with ReachyMini() as mini:`
- Head motion: `mini.goto_target(head=create_head_pose(...), antennas=..., duration=...)`
- Camera: `mini.media.get_frame()` returns a BGR `uint8` array of shape `(height, width, 3)`, or `None`
- Audio: `mini.media.start_recording()`, `get_audio_sample()`, `stop_recording()`, `get_input_audio_samplerate()`

`PrivateMedia` (Layer 1) wraps any media object that provides `get_frame()`, so a pixelated frame is returned and a log entry is written. The Reachy Mini SDK calls stay in the Layer 2 adapter scripts.

## Simulator troubleshooting

- The daemon HTTP API should open at http://localhost:8000/docs (http://reachy-mini.local:8000/docs on Wireless).
- Headless mode: `reachy-mini-daemon --sim --headless`. If MuJoCo cannot open a GL context, try `MUJOCO_GL=egl` or `MUJOCO_GL=osmesa`, or wrap the command with `xvfb-run -a`.
- Linux needs system GStreamer, PyGObject, and the Cairo/GObject development packages to install the SDK. See Pollen's installation guide.
- If the daemon logs `Failed to create webrtcsink element`, the GStreamer WebRTC Rust plugin is missing. On the 23 November 2026 build box that error meant the media server did not start, so `ReachyMini()` with the default backend could not open the camera or microphone. `scripts/sim_smoke.py` then falls back to `media_backend=no_media` and still tests head motion. Face pixelation against a live sim frame was not verified there; use `scripts/side_by_side.py --image ...` or run the sim on a machine with a complete media stack. Pollen documents the plugin as a Linux requirement for WebRTC.
- Simulation has no Reachy Mini Audio USB card. A host microphone is used when media starts; a machine without a mic will record no samples.

## Hardware

LinkLab has three Reachy Mini Wireless units (onboard Raspberry Pi CM4, 4 GB). They are supported from Dio's laptop. Run RoboVeil on that laptop first (sidecar or library), not as a required on-device process on all three robots. Face pixelation at a reduced resolution is a realistic later on-board target. Local speech-to-text plus pixelation plus the official daemon on 4 GB is likely tight and is not yet measured on the lab hardware. The original Reachy is out of scope.

## License

Apache License 2.0. See `LICENSE`.
