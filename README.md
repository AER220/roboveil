# RoboVeil

Blurs faces and personal details in speech and on-camera text, then sends only the cleaned text to an OpenAI-compatible model, with a hash-chained log of what left the machine.

Built by [Edouard Agbor](https://github.com/AER220). Live demo page: [aer220.github.io/roboveil](https://aer220.github.io/roboveil/).

[![Apache 2.0 License](https://img.shields.io/badge/license-Apache%202.0-blue)](LICENSE)
[![Python 3.11+](https://img.shields.io/badge/python-3.11%2B-blue)](pyproject.toml)
[![0 Raw Media Bytes](https://img.shields.io/badge/0%20Raw%20Media%20Bytes-outbound-2ea44f)](#privacy-irb-receipt-and-log-verification)
[![OpenAI-compatible proxy](https://img.shields.io/badge/proxy-OpenAI--compatible-blue)](#drop-in-openai-proxy)

<p align="center">
  <a href="https://youtu.be/nrfvj-5SXRQ"><img src="https://img.youtube.com/vi/nrfvj-5SXRQ/maxresdefault.jpg" alt="Watch the 2-minute live demo on YouTube" width="640"></a>
</p>
<p align="center"><a href="https://youtu.be/nrfvj-5SXRQ"><strong>Watch the 2-minute live demo on YouTube</strong></a></p>

| Live dashboard | On-camera text |
| --- | --- |
| <img src="docs/images/roboveil-live-dashboard.png" alt="Live PC dashboard. Raw frame beside a pixelated face, a name replaced with PERSON, zero raw media bytes, verify_log PASS." width="420"> | <img src="docs/images/roboveil-ocr-redaction.png" alt="Live PC dashboard. Handwritten envelope text covered by REDACTED bars on the privacy-safe frame." width="420"> |
| Raw frame stays on the PC. The other side has the face pixelated. `Ed Gonzalez` becomes `<PERSON>`. POST to `https://api.openai.com/v1/chat/completions` (`gpt-4o-mini`), `raw_media_bytes_sent: 0`, `verify_log: PASS`. | OCR on, this view at `localhost:8001`. Handwritten lines stay in the raw frame and are covered by `REDACTED` bars on the privacy-safe frame. Speech redaction and the inspector are still running. |

RoboVeil is a technical safeguard that helps meet privacy and IRB requirements. It is not automatic legal or IRB compliance, and it is not a complete privacy guarantee.

## Install in 2 minutes

The browser extension runs on its own. No Python and no terminal. Real names, numbers, and keys stay in an encrypted identity book on this computer. The book survives a reload, a window switch, and a browser restart. Full detail is in [INSTALL.md](INSTALL.md).

Latest packages: [https://github.com/AER220/roboveil/releases/latest](https://github.com/AER220/roboveil/releases/latest)

- [roboveil-chromium.zip](https://github.com/AER220/roboveil/releases/latest/download/roboveil-chromium.zip) for Chrome, Edge, Brave, and Comet
- [roboveil-firefox.xpi](https://github.com/AER220/roboveil/releases/latest/download/roboveil-firefox.xpi) for Firefox

Those links work after a version tag is published. Until then, load `adapters/browser_extension/extension` from a git checkout.

Chrome, Edge, Brave, or Comet:

1. Download `roboveil-chromium.zip` and unzip it. Open the folder that contains `manifest.json`.
2. Open `chrome://extensions`, `edge://extensions`, or `brave://extensions`.
3. Turn on Developer mode.
4. Click Load unpacked and choose that folder.
5. Pin RoboVeil from the puzzle-piece menu so the shield stays on the toolbar.

Firefox:

1. Download `roboveil-firefox.xpi`.
2. Open `about:debugging#/runtime/this-firefox`.
3. Click Load Temporary Add-on and choose the `.xpi` file. A temporary add-on is removed when Firefox closes.

Try it with fake data. Open [chatgpt.com](https://chatgpt.com/) and send: `My name is Jane Doe, email jane@example.com, call 315-555-0100, I live at 12 Main St.` The panel shows what the AI sees (tags such as `[Person_1: me]`) and what stayed on this computer. Leave Show real values in chat on to see Jane Doe in the reply. Turn it off and those spots become chips. Click a chip to reveal that one value.

To update, download the newest zip from the releases page, unzip it, and click Reload on the RoboVeil card at `chrome://extensions`. If the folder moved, Remove the old card and Load unpacked again.

## Download the browser extension

The extension is version 1.2.0. It works by itself in Chrome, Edge, Brave, Comet, and Firefox, including the AI prompt boxes in Gmail and Outlook on the web. No Python and no terminal. The default sends Smart tags such as `[Person_1: cousin]`. Hints stay on this computer and do not include the real name. Stand-ins are optional and can change an answer that depends on age or location a little. Detection catches common formats, not every one. Gmail and Outlook already store the mailbox. RoboVeil redacts what you type into the AI prompt. It does not remove mail that is already on those servers.

Download the latest packages from the [GitHub release](https://github.com/AER220/roboveil/releases/latest):

- [roboveil-chromium.zip](https://github.com/AER220/roboveil/releases/latest/download/roboveil-chromium.zip) for Chrome, Edge, Brave, and Comet
- [roboveil-firefox.xpi](https://github.com/AER220/roboveil/releases/latest/download/roboveil-firefox.xpi) for Firefox

Those links work after a version tag such as `v1.2.0` is published. The workflow `.github/workflows/release-extension.yml` builds the files and attaches them to that release. Until the first tag exists, load `adapters/browser_extension/extension` from a git checkout instead.

Chromium (Chrome, Edge, Brave, Comet):

1. Download `roboveil-chromium.zip` and unzip it.
2. Open the extensions page (`chrome://extensions`, `edge://extensions`, or `brave://extensions`).
3. Turn on Developer mode.
4. Click Load unpacked and choose the unzipped folder (the one that contains `manifest.json`).

Firefox:

1. Download `roboveil-firefox.xpi`.
2. Open `about:debugging#/runtime/this-firefox`.
3. Click Load Temporary Add-on and choose the `.xpi` file.

One-click install needs a Chrome Web Store or Firefox Add-ons listing. Listing text is in `adapters/browser_extension/store/LISTING.md`. Safari is not in this package. It needs Xcode on a Mac (`safari-web-extension-converter`) and is planned.

Screenshots and the rest of the steps are in `adapters/browser_extension/README.md`.

## Contents

- [Install in 2 minutes](#install-in-2-minutes)
- [Download the browser extension](#download-the-browser-extension)
- [PC quick start](#pc-quick-start)
- [Drop-in OpenAI proxy](#drop-in-openai-proxy)
- [Browser extension](#browser-extension)
- [How it works](#how-it-works)
- [Measured results](#measured-results)
- [Privacy / IRB receipt and log verification](#privacy-irb-receipt-and-log-verification)
- [Honest limits](#honest-limits)
- [Reachy Mini and a local dashboard](#reachy-mini-and-a-local-dashboard)
- [Reachy Mini adapter](#reachy-mini-adapter)
- [Governance notes](#governance-notes)
- [Week-by-week plan](#week-by-week-plan)
- [Project layout](#project-layout)
- [Speech-to-text](#speech-to-text)
- [Simulator](#simulator)
- [Simulator troubleshooting](#simulator-troubleshooting)
- [Hardware](#hardware)
- [License](#license)

## PC quick start

Python 3.11 or 3.12. `pyproject.toml` requires `>=3.11`. Pollen recommends 3.12 for the Reachy Mini SDK: https://huggingface.co/docs/reachy_mini/SDK/installation

Plug in a USB camera and a headset (a Jabra 510 is fine). From this folder:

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

`requirements.txt` installs `rapidocr-onnxruntime`, so on-camera OCR can turn on. If that import fails, the dashboard still starts and OCR stays off.

| Flag | What it does |
| --- | --- |
| `--camera 1` | another webcam index (the page also has a "Find cameras" button) |
| `--audio-device 3` | mic by index (the page lists inputs and preselects a Jabra if it sees one) |
| `--port 8001` | other port, for when `reachy-mini-daemon` is already on 8000 |
| `--synthetic` | no webcam or mic: test frames and a scripted transcript |
| `--backend mock` | offline mock cloud, even if `OPENAI_API_KEY` is set |
| `--stt vosk` / `--stt faster-whisper` / `--stt none` | local speech-to-text backend |

Wave at the camera (raw on the left, pixelated on the right). Click "Sample: phone", then "Redact and send", or speak into the headset. The inspector should show the exact outbound body and `raw_media_bytes_sent: 0`. Then open "View receipt" and "Print / Save PDF". With OCR on, hold up a note with a fictional phone or email. The privacy-safe side should cover the lines the PII engine flags.

Each run writes `outputs/pc_demo/<session id>/`: hash-chained log, inspector records, a mock-cloud inbox with the redacted text only, and the receipts. Raw frames, raw audio, and the raw transcript stay in RAM. The server binds to 127.0.0.1, so the raw preview stays on the PC.

If the mic button says `sounddevice` or the Vosk model is missing, type an utterance in the text box. That uses the same redaction, inspector, and receipt path.

### Tests and evals (no robot)

```bash
python3.12 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt    # or: pip install -e ".[dev,ner,pc-demo]"

# Tests (SDK mocked; no daemon, no microphone; spaCy tests skip if the model is missing)
python -m pytest
python scripts/eval_pii_adversarial.py

# Face blur on a synthetic still, side by side
python scripts/side_by_side.py --image data/faces/synthetic_livingroom.jpg

# Scripted speech (fictional SSN area 000, 555 telephone numbers)
python scripts/speech_demo.py

python scripts/eval_pii.py
python scripts/eval_faces.py
python scripts/bench.py

# Check a log
python verify_log.py outputs/speech/roboveil_log.jsonl outputs/speech/cloud/cloud_inbox.jsonl
```

Recorded on the build box, not a promise about the current tree: 27 passed on 23 November 2026 (`results/BOX_RUN.md`); 57 passed on 12 December 2026 (`results/V1_BOX_RUN.md`). That December note describes the 57 as the original 27 plus 30 tests for spoken-number and NER redaction, the inspector, receipts, the PC adapter endpoints, the Layer 1 import boundary, and the adversarial set. This tree also has `tests/test_ocr_redaction.py` and `tests/test_proxy.py`. Run `python -m pytest` and use the number it prints.

## Drop-in OpenAI proxy

The PC demo serves `POST /v1/chat/completions` and `GET /v1/models`. Point a normal OpenAI client at it. If you started with `--port 8001`, use that port in the base URL.

```python
from openai import OpenAI
client = OpenAI(base_url="http://localhost:8000/v1", api_key="roboveil-local")
client.chat.completions.create(model="gpt-4o-mini", messages=[{"role": "user", "content": "hello"}])
```

Every message is redacted locally before it is forwarded. Image and audio parts are blocked and counted in `roboveil.raw_media_blocked`. Health sentences stay local. Each proxied call shows up in the payload inspector and the Privacy / IRB receipt. The `api_key` the client sends is ignored. Tool calls and other extra request fields are not forwarded. `usage` is whatever the upstream provider returns, or 0 with the mock cloud.

Default backend is an in-process mock. No API key, and nothing leaves the machine. Both backends log every call, with the API key shown as `[REDACTED]`.

```bash
export OPENAI_API_KEY=...          # optional, you must provide this
export OPENAI_BASE_URL=https://api.openai.com/v1
python scripts/speech_demo.py --backend openai
```

If you ask for the openai backend and no key is set, it refuses to start.

Any OpenAI-compatible base URL works upstream. Google Gemini:

```
set ROBOVEIL_OPENAI_API_KEY=<your Gemini key>      (or GEMINI_API_KEY / GOOGLE_API_KEY)
python -m adapters.pc_demo --backend openai --model <a Gemini model id> --base-url https://generativelanguage.googleapis.com/v1beta/openai
```

The base URL can be the API root or the full `/chat/completions` URL. `ROBOVEIL_OPENAI_BASE_URL` and `OPENAI_BASE_URL` work too. A personal `OPENAI_API_KEY` is never sent to Google.

An Anthropic-compatible path would belong in Layer 1 (`roboveil/cloud.py`), not in an adapter. It is not implemented.

## Browser extension

`adapters/browser_extension/` is a Chrome extension (Manifest V3) for the ChatGPT, Gemini, and Claude websites. Before a prompt leaves the browser it asks the local RoboVeil core to find personal details and swaps them for placeholders such as `[NAME_1]`. The placeholder map stays in browser memory. When a reply contains a placeholder, the extension shows the stored value on screen only. If the core is not running, a smaller built-in regex is used and the popup says so.

From the repo root, `python -m adapters.browser_extension` serves the demo at `http://127.0.0.1:8787/demo/`. Load the `adapters/browser_extension/extension` folder in Chrome with Load unpacked (the parent folder has Python files Chrome will reject). Install steps for Windows, the demo, and the limits are in `adapters/browser_extension/README.md`.

RoboVeil helps meet privacy and IRB requirements. The extension does not make a site or a study compliant.

## How it works

Two layers. Keep them separate.

| Layer | Where | Rule |
| --- | --- | --- |
| Layer 1, core | `roboveil/` | No robot SDK. No `reachy_mini` import, no hostname, serial port, or dashboard URL in redaction, logging, vision, speech-to-text, or the proxy. |
| Layer 2, adapters | `adapters/`, plus Reachy calls in `scripts/sim_smoke.py` and `scripts/side_by_side.py --sim` | Hardware and dashboard code. Calls Layer 1. |

`PrivateMedia` takes any object with `get_frame()` (audio methods are optional). `get_frame()` returns a face-pixelated frame and can write a log line. `get_raw_frame()` is the local preview only.

- **Adapter #1:** `adapters/reachy_mini/`. Reachy Mini in the MuJoCo simulator, or a real Reachy Mini once its daemon is running. Capture stays in that package. Redaction stays in Layer 1. See [Reachy Mini adapter](#reachy-mini-adapter). `scripts/sim_smoke.py` and `scripts/side_by_side.py --sim` are the small SDK checks. A local dashboard sidecar is described in `governance/DASHBOARD_INTEGRATION_PLAN.md`. A ROS 2 adapter is planned next.
- **Adapter #2:** `adapters/pc_demo/`. USB webcam, USB headset, local FastAPI page. That is the dashboard in the screenshots. Webcam, mic, and UI code stay in this folder.
- **Browser extension:** `adapters/browser_extension/`. Chrome extension for chat websites. It calls the same Layer 1 redaction rules through a loopback bridge. See [Browser extension](#browser-extension).
- **Later:** a Jetson or Pi camera, another robot, or a phone app, calling the same Layer 1 interface.

```mermaid
flowchart TB
  subgraph L2[Layer 2: Thin Device Adapters]
    a1["Adapter 1: Reachy Mini and a local LLM dashboard"]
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

On the PC dashboard, `PrivateMedia.blur_frame` pixelates faces first. If OCR is on, `OCRRedactor` reads the raw frame on the CPU, the PII engine picks the personal lines, and `redact_text_region` paints a solid dark bar on the pixelated copy. The proxy sends cleaned text. Image and audio parts are blocked. The raw frame and the raw transcript stay on the machine so you can see before and after.

`VisionVeil` in `roboveil/vision.py` can also blur text regions and screen-like shapes. The PC dashboard does not call it. Screen detection is not on the live path.

### What gets masked

`roboveil/pii.py` is deterministic and fail-closed. Regex covers US SSN, phone, email, credit card (Luhn), address, health terms, and date of birth. Spoken-number runs, spoken emails, spoken addresses, and spoken dates of birth are included, plus contextual rules for names, places, and organizations. spaCy `en_core_web_sm` adds PERSON, ORGANIZATION, and LOCATION when the model is installed. Without the model, the rules still run. An LLM does not decide what is blocked. Presidio is optional and not required.

`roboveil/inspector.py` records every cloud call: URL, method, sanitized headers (secret header names shown as `[REDACTED]`), the exact redacted body, `raw_media_bytes_sent`, and `payload_sha256`. That hash is also in the log. A text body that looks like raw media is blocked.

## Measured results

Copied from `results/`. These are build-box numbers. Not a Raspberry Pi, not a robot host laptop, and not a field accuracy claim. The screenshots are one live PC session, not a score.

### Adversarial PII (13 December 2026)

`results/pii_adversarial_eval.md` and `results/pii_adversarial_eval.json`. Run `2026-12-13T01:15:18Z` UTC. Linux x86_64, Python 3.12.16, 8 CPUs, spaCy 3.8.21. Command: `python scripts/eval_pii_adversarial.py` on `data/pii_adversarial_testset.json` (146 items, 122 gold spans, 40 hard negatives: prices, room numbers, scores, model numbers, years, and similar).

| Config | Precision | Recall | F1 | Full-coverage recall | p50 latency | p95 latency |
| --- | --- | --- | --- | --- | --- | --- |
| Default (spaCy NER + rules) | 0.974 | 0.910 | 0.941 | 0.885 | 2.88 ms | 3.49 ms |
| Rules only (no spaCy model) | 0.981 | 0.861 | 0.917 | 0.828 | 0.12 ms | 0.20 ms |

Any label counts as a catch (that is what matters for leakage). Full-coverage recall counts a gold span only when every letter and digit was masked. On the default config, typed recall matched any-label recall: 0 spans were caught under a different label.

Default config:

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

SSNs (9 of 9), phone numbers (15 of 15), addresses (13 of 13), and dates of birth (11 of 11) were caught. Locations were the weak spot (8 of 15). Three gold spans were only partly covered: two emails, and a city/state span that left the city visible. A card number with a bad checksum was missed. False positives: a 10-digit product SKU, a spoken 9-digit tracking number, and "james street" as a person.

Rules only: 105 of 122 gold spans caught, 101 fully covered, 2 false positives, same 2 of 40 hard negatives.

The same person wrote the detectors and the test set, so the final numbers are optimistic for this set. The text is typed to look like speech-to-text output. It did not come from a microphone. The values are fictional. Treat it as a regression baseline. Measure on real headset recordings before you quote accuracy.

First run, before fixes, `2026-12-13T01:04:30Z` UTC (`results/pii_adversarial_eval_first_run.json`). After that run: phone numbers in parentheses, spoken toll-free "eight hundred", and ignoring spaCy hits that are only cue words such as "SSN" or "zip code". Full coverage was also changed to ignore punctuation. The first-run coverage rule counted punctuation:

| Config | Precision | Recall | F1 | Full-coverage recall | p50 | p95 |
| --- | --- | --- | --- | --- | --- | --- |
| Default (spaCy NER + rules) | 0.942 | 0.910 | 0.925 | 0.861 | 2.94 ms | 3.91 ms |
| Rules only (no spaCy model) | 0.981 | 0.861 | 0.917 | 0.811 | 0.12 ms | 0.20 ms |

Every miss and false positive is listed in `results/pii_adversarial_eval.md`.

### Build machine, 23 November 2026

`results/BOX_RUN.md`, `results/bench.json`, `results/eval_pii.json`, `results/eval_faces.json`. 8-core Intel Xeon, about 15.6 GiB RAM, Python 3.12.16, OpenCV 5.0.0.

`python -m pytest`: 27 passed (SDK mocked; no daemon, no microphone, no Vosk or Whisper).

`scripts/eval_pii.py`, regex only, 18 items in `data/pii_testset.json`: precision 1.000, recall 1.000, F1 1.000 (tp=18, fp=0, fn=0). Small fixture. Separate from the adversarial set above.

`scripts/eval_faces.py`, YuNet, IoU 0.3: one synthetic portrait (no real people) and one generated empty sketch. Detection tp=1, fp=0, fn=0. `blur_region` changed pixels in the 1 gold box. Still: `results/side_by_side.jpg`.

`scripts/bench.py` on that same still:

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

`reachy-mini-daemon --sim --headless` started, and `http://127.0.0.1:8000/docs` returned 200. `scripts/sim_smoke.py` fell back to `media_backend=no_media` and reported `head_move: ok`. A live sim camera frame and mic capture were not verified: the daemon logged a missing GStreamer WebRTC plugin, `get_frame()` returned None, and no audio samples arrived. Face blur was checked on stills. Vosk and whisper.cpp were not installed or timed. The OpenAI path was not sent a real request.

### V1 box run, 12 December 2026

`results/V1_BOX_RUN.md`. Linux x86_64, Python 3.12.16, 8 CPUs, spaCy 3.8.21 with `en_core_web_sm` 3.8.0. No webcam, no microphone, no PortAudio, no OpenAI key.

- `python -m pytest`: 57 passed.
- `python -m adapters.pc_demo --synthetic --backend mock --port 8780` answered the dashboard, frame, audio-device, verify, redact, inspector, and receipt routes, then stopped on SIGTERM. Receipt: `calls_sent` 2, `raw_media_bytes_sent` 0, hashes matched 2, frames 62, `verify_log` PASS. Cloud text included `my social security number is <US_SSN>`.
- The HTML receipt printed to 1 US Letter page in headless Chrome. The dashboard loaded with no JavaScript errors.

Not run on that box: a real USB webcam, the Jabra mic, Vosk, or a real OpenAI request (the OpenAI path was tested against a local fake HTTP server in `tests/test_inspector.py`). Latency on the demo PC was not measured there. The screenshots at the top are a live webcam session, not that headless run. `results/` has no OCR recall and no OCR latency.

## Privacy / IRB receipt and log verification

`roboveil/receipt.py` writes one printable HTML page and a JSON copy per session: session ID, start and end time, destination hosts, zero raw media bytes, redacted entity counts, face-blur frame counts, the SHA-256 chain root, and `verify_log` PASS or FAIL.

The dashboard panel is that same document: View receipt (Print / Save PDF), Download HTML, Download JSON. The footer says RoboVeil is a technical safeguard that helps meet privacy and IRB requirements, and that it is not legal advice and not automatic legal or IRB compliance.

The log (`roboveil/log.py`) is hash-chained JSONL. It stores counts, categories, actions, and a payload hash. It does not store raw pixels or raw source text.

```bash
python verify_log.py outputs/speech/roboveil_log.jsonl outputs/speech/cloud/cloud_inbox.jsonl
# or: python -m roboveil.verify_log path/to/log.jsonl [cloud_inbox.jsonl]
```

Exit 0: chain intact (`RESULT: INTACT`). Exit 1: tampering, or a cloud payload with no log entry (`RESULT: TAMPERING DETECTED`).

`raw_media_bytes_sent: 0` means each outbound body was scanned for image, audio, and video signatures and for base64 data-URI markers, and none were found. That shows no recognizable media file was in the payload. It does not show that the redacted text is free of every personal detail. See [Honest limits](#honest-limits).

The chain is tamper-evident. Someone who can rewrite the file can also rewrite the later hashes. Copy the latest hash to another machine if you need a record this PC cannot edit alone. The receipt is a lab note of what the software did. It is not an IRB approval.

## Honest limits

- **A raw mic stream is unprotected.** If an app sends microphone audio to a realtime API (Pollen's Conversation app and the OpenAI Realtime API are the example), the spoken digits reach the model even if a later transcript is cleaned. The path that works is local speech-to-text, then PII masking, then text only. Cleaning a transcript does not clean audio that already left.
- YuNet misses faces that are small, turned, or poorly lit, and it sometimes pixelates things that are not faces. The published face check is one synthetic portrait and one empty sketch (tp=1, fp=0, fn=0 at IoU 0.3). That is not a recall study.
- PII numbers above are from a hand-written set, not from real speech. Lowercase place names with no cue still get missed ("the clinic in fayetteville"), along with some organizations and letter-by-letter spelling. Some product codes and tracking numbers are flagged as phone or account numbers. The list is in `results/pii_adversarial_eval.md`. Presidio is optional and not required.
- On-camera text redaction runs in the PC demo when `rapidocr-onnxruntime` imports. `OCRRedactor` (`roboveil/ocr.py`) reads lines on the CPU, the PII engine selects personal lines, and `redact_text_region` covers those boxes with a solid dark bar labeled REDACTED. Faces stay pixelated. Toggle: `POST /api/ocr_toggle`. If RapidOCR is missing, OCR stays off and text in the frame is left as the camera saw it. Between full scans, cached boxes move with pyramidal Lucas-Kanade on a local patch. That is tracking, not a handwriting score. `results/` has no OCR recall or latency. A missed line stays visible. A false hit covers text that is not personal. Raw OCR text is not logged.
- `PrivateMedia` pixelates faces only. The PC dashboard does not detect screen-shaped regions.
- `raw_media_bytes_sent: 0` is that signature scan (image, audio, video, base64 data URIs). It means no recognizable media file was in the body.
- The hash chain can be rewritten by anyone who can rewrite the file and the later hashes. Anchor the latest hash somewhere else if that matters.
- Desktop sim timings are not Pi timings and not lab-laptop timings. Measure again on the robot host laptop, and on a Wireless CM4 only if that machine is in scope. See `governance/PRIVACY_EVAL_REPORT.md`.
- Work that involves people needs IRB approval and a faculty sponsor before you publish it. Phase 1 is synthetic data and self-tests. The files in `governance/` are notes for that conversation. They are not legal advice and not an approved protocol.
- Once a frame or clip has left the robot, this software cannot get it back.

## Reachy Mini and a local dashboard

First robot target is the [Reachy Mini](https://huggingface.co/docs/reachy_mini), including any local LLM dashboard already used with the robots. The core does not depend on Reachy. The same Layer 1 code is meant to run on Reachy Mini Wireless units, on the laptop that already drives them, without a firmware change.

A typical lab setup is Reachy Mini Wireless units, run from a robot host laptop, plus a local dashboard for LLM connections. Talk to the dashboard maintainer before adding glue. Start with a reversible sidecar, or one sandbox unit if the lab agrees, so the other robots stay as they are. See `governance/DASHBOARD_INTEGRATION_PLAN.md`.

### Unpaid research

Unpaid open-source research. Not for sale. No billing, no license keys, no telemetry.

## Reachy Mini adapter

`adapters/reachy_mini/` is Adapter #1. Capture stays in `capture.py` (the Reachy Mini SDK, or a mock). Face blur, on-camera PII bars, transcript redaction, the hash-chained log, the payload inspector, and the Privacy / IRB receipt stay in Layer 1 (`roboveil/`). A frame is face-blurred, and on-camera text the PII engine flags is covered, before that frame is treated as privacy-safe. A transcript is redacted on the machine. Only the cleaned text is handed to the cloud adapter. Raw frames, raw audio, and the raw transcript are not sent. The receipt is the same document the PC demo writes.

RoboVeil helps meet privacy and IRB requirements. This adapter is a technical safeguard. It is not legal advice and it is not a complete privacy guarantee.

### Run it on the simulator

Install the SDK with the MuJoCo extra, then start the official daemon. Docs: [simulation setup](https://huggingface.co/docs/reachy_mini/platforms/simulation/get_started) and [Python SDK](https://huggingface.co/docs/reachy_mini/SDK/python-sdk).

```bash
pip install "reachy-mini[mujoco]"
# Linux also needs GStreamer, including the webrtcsink element, or the camera comes back empty.
# https://huggingface.co/docs/reachy_mini/SDK/gstreamer-installation

reachy-mini-daemon --sim --scene minimal
# no physical display (the viewer still has to open; see the note below):
# xvfb-run -a reachy-mini-daemon --sim --scene minimal
```

Second terminal, same virtualenv:

```bash
python -m adapters.reachy_mini --move-head --frames 3 --out outputs/reachy_mini
```

The daemon owns port 8000. This command does not bind a port. It connects with `ReachyMini()`, grabs frames, pulls microphone samples, writes a local raw-vs-privacy-safe still, and writes the receipt under `outputs/reachy_mini/<session id>/`.

In reachy-mini 1.16.0 the eye-camera render thread starts only when the MuJoCo viewer is open (`daemon/backend/mujoco/backend.py`). `--headless` still connects and can move the head, and `get_frame()` stays `None`. Use the window, or `xvfb-run -a`, when you need frames. Linux also needs the GStreamer `webrtcsink` element or the media server does not start. See [GStreamer installation](https://huggingface.co/docs/reachy_mini/SDK/gstreamer-installation).

Calls this adapter makes, from those docs (not guessed):

- `from reachy_mini import ReachyMini` then `with ReachyMini(media_backend="default") as mini:`
- The SDK docs describe `default` as auto-detect (local IPC on the same machine, WebRTC when remote). reachy-mini 1.16.0, the release this adapter was run against, aliases `default` to the local IPC backend (`MediaBackend.DEFAULT = LOCAL` in `media_manager.py`).
- `mini.media.get_frame()` returns a uint8 BGR array of shape `(height, width, 3)`, or `None`
- `mini.media.start_recording()`, `get_audio_sample()`, `stop_recording()`
- `mini.media.get_input_audio_samplerate()` and `mini.media.get_input_channels()`
- `get_audio_sample()` returns float32 of shape `(samples, 2)`, or `None`
- With `--move-head`: `mini.goto_target(head=create_head_pose(...), duration=...)` using `reachy_mini.utils.create_head_pose`

The simulator has no Reachy Mini Audio USB card. It uses the host microphone when media starts. If no samples arrive, the adapter does not invent a transcript and does not send audio. Pass `--utterance "..."` to redact a typed line on the same path. `--stt vosk` transcribes real samples locally when a Vosk model is installed. Without a model, samples stay on the machine and nothing is sent for speech.

`--connection-mode localhost_only` or `--connection-mode network` is the documented `ReachyMini(connection_mode=...)` switch. Omit it and the SDK auto-detects. `--media-backend` is `default`, `local`, `webrtc`, or `no_media`.

### Mock fallback (no daemon)

CI and a machine with no simulator use the mock. It does not import `reachy_mini`.

```bash
python -m adapters.reachy_mini --mock
```

The mock feeds the synthetic still in `data/faces/` (no real people) and a scripted transcript through the same blur, text redaction, log, inspector, and receipt path. `pytest` uses this mode.

### A real Reachy Mini later

Use the same command. The daemon is already running on Reachy Mini Wireless. On Reachy Mini Lite, run `reachy-mini-daemon` on the computer the USB cable is plugged into (see the [installation guide](https://huggingface.co/docs/reachy_mini/SDK/installation)). Then, from that computer:

```bash
python -m adapters.reachy_mini --move-head
# if auto-detect does not pick a wireless robot:
python -m adapters.reachy_mini --connection-mode network
```

No firmware change. Run this on the computer that already talks to the robot. Do not point a realtime audio API at the microphone. This adapter never forwards image or audio bytes. Local speech-to-text, then redaction, then text only.

### ROS 2

A ROS 2 adapter is planned next. It is not in this tree.

## Governance notes

Supporting docs in `governance/`, for a lab or IRB conversation. They do not approve a deployment.

- `governance/NIST_AI_RMF_RISK_REGISTER.md`: NIST AI RMF (Govern, Map, Measure, Manage) risks for a robotics or HCI research lab.
- `governance/SYSTEM_MODEL_CARD.md`: parts, intended use, limits, and what stays in RAM, what is logged, and what may go to an LLM.
- `governance/PRIVACY_EVAL_REPORT.md`: the 23 November 2026 box results, what is still unmeasured, and how to rerun the commands on a lab laptop.
- `governance/DASHBOARD_INTEGRATION_PLAN.md`: sidecar proxy, SDK middleware, one-unit sandbox, and five questions for the dashboard maintainer.

## Week-by-week plan

A practical order for a first lab deployment. Phase 2 (a human-subjects study, or a preprint that uses that data) waits for IRB approval and a faculty sponsor.

| Week | Focus | What you should see |
| --- | --- | --- |
| 1 | Dashboard maintainer first: discovery checklist, rerun `pytest` and the eval scripts on a laptop, keep the simulator path warm | Answers on the dashboard stack and whether it sends audio or text; pytest green (build box: 27 passed on 23 November 2026, 57 passed on 12 December 2026); production robots unchanged |
| 2 | Pattern A sidecar against a mock or test endpoint; scripted PII and face stills; optional local STT | A reversible base-URL toggle; mock inbox contains only cleaned text; rollback written down |
| 3 | If the lab agrees, Pattern C on one sandbox Wireless unit | Side-by-side stills and a verified log from that unit; the other units untouched; Phase 1 only (no human-subjects study) |
| 4 | Share `governance/` with the lab lead; write up Phase 1 metrics; preprint outline with no human-subjects data | IRB and faculty-sponsor conversation for Phase 2; public repo and this limits section |

## Project layout

```
roboveil/           Layer 1 core (no hardware SDK imports)
  pii.py            regex, spoken numbers, contextual rules, spaCy NER, fail-closed
  ocr.py            local OCR (rapidocr) and motion tracking; raw OCR text is not logged
  vision.py         YuNet face pixelation; solid REDACTED bars for OCR text boxes
  media.py          PrivateMedia: get_frame(), face-pixelated frame, log line
  inspector.py      outbound payload inspector
  receipt.py        one-page HTML and JSON Privacy / IRB receipt
  cloud.py          mock cloud, or an OpenAI-compatible adapter
  log.py            hash-chained JSONL
scripts/            eval, bench, and Reachy helpers (SDK only in sim_smoke and side_by_side --sim)
  eval_pii_adversarial.py, build_pii_adversarial_testset.py
adapters/           reachy_mini/ (Adapter #1), pc_demo/ (Adapter #2), browser_extension/
tests/              pytest, mocked; no robot or daemon
data/               scripted lines, labeled PII set, synthetic face stills
models/             YuNet is shipped; Vosk and Whisper download notes are in models/README.md
governance/         risk register, system card, eval report, dashboard plan
results/            23 November 2026 box run, 12 December 2026 V1 run, 13 December 2026 adversarial eval
docs/images/        roboveil-live-dashboard.png, roboveil-ocr-redaction.png
verify_log.py       check a log for tampering
```

## Speech-to-text

Demos that already have the text use `ScriptedSTT`. For a real mic:

- **Vosk small** (default): `pip install vosk`, then `python scripts/download_models.py --vosk`
- **faster-whisper**: `pip install faster-whisper`
- **whisper.cpp**: `pywhispercpp` and a ggml model

See `models/README.md`. The screenshots are a session that used faster-whisper on a Jabra SPEAK 510. That is one backend. `results/` has no word-error rate.

## Simulator

Official MuJoCo simulator: https://huggingface.co/docs/reachy_mini/platforms/simulation/get_started

```bash
pip install "reachy-mini[mujoco]"

# Linux / Windows, with a window:
reachy-mini-daemon --sim
# Headless:
reachy-mini-daemon --sim --headless
# macOS GUI:
# mjpython -m reachy_mini.daemon.app.main --sim
```

On Linux the SDK also wants system GStreamer and PyGObject. See Pollen's install guide.

Second terminal, same virtualenv:

```bash
python scripts/sim_smoke.py --out outputs/smoke
python scripts/side_by_side.py --sim --out outputs/side_by_side
```

The daemon uses port 8000. Start the PC demo with `--port 8001` if both are up. To run the privacy gateway on the simulator, use `python -m adapters.reachy_mini` from [Reachy Mini adapter](#reachy-mini-adapter).

SDK calls, from the official docs (not guessed):

- Connect: `from reachy_mini import ReachyMini` then `with ReachyMini() as mini:`
- Head: `mini.goto_target(head=create_head_pose(...), antennas=..., duration=...)`
- Camera: `mini.media.get_frame()` returns a BGR `uint8` array of shape `(height, width, 3)`, or `None`
- Audio: `mini.media.start_recording()`, `get_audio_sample()`, `stop_recording()`, `get_input_audio_samplerate()`

`PrivateMedia` wraps anything with `get_frame()`. The Reachy imports stay in the adapter scripts.

## Simulator troubleshooting

- Daemon API: http://localhost:8000/docs (http://reachy-mini.local:8000/docs on Wireless).
- Headless: `reachy-mini-daemon --sim --headless`. If MuJoCo cannot open GL, try `MUJOCO_GL=egl` or `MUJOCO_GL=osmesa`, or `xvfb-run -a`. In reachy-mini 1.16.0, `--headless` does not start the eye-camera render thread, so `mini.media.get_frame()` stays `None`. Open the viewer (or `xvfb-run -a reachy-mini-daemon --sim`) when you need frames.
- Linux needs GStreamer, PyGObject, and the Cairo/GObject dev packages. See Pollen's install guide.
- `Failed to create webrtcsink element` means the GStreamer WebRTC Rust plugin is missing. On the 23 November 2026 build box the media server did not start, so `ReachyMini()` could not open the camera or mic. `scripts/sim_smoke.py` then uses `media_backend=no_media` and still checks head motion. Face pixelation on a live sim frame was not verified there. Use `scripts/side_by_side.py --image ...`, or run the sim on a machine with the media stack. Pollen lists that plugin as a Linux WebRTC requirement.
- The sim has no Reachy Mini Audio USB card. It uses a host mic when media starts. No mic, no samples.

## Hardware

Reachy Mini Wireless units use an onboard Raspberry Pi CM4 (4 GB) and are typically run from a robot host laptop. Run RoboVeil on that laptop first, as a sidecar or a library, not as a process you have to put on every robot. Face pixelation at a lower resolution is a later on-board target. Local speech-to-text plus pixelation plus the official daemon on 4 GB is probably tight, and it has not been measured on lab hardware. Older robot platforms are out of scope.

## License

Apache License 2.0. See `LICENSE`.
