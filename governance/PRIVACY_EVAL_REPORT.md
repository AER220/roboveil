# Privacy and Evaluation Test Report

**System:** RoboVeil 0.1.0.
**Recorded run:** Monday, 23 November 2026, America/New_York.
**Host (from `results/bench.json`):** Python 3.12.16, Linux 6.12.113+ x86_64, 8 logical CPUs, Intel Xeon, 16002.4 MiB RAM (2600.7 MiB available at start of the bench). OpenCV 5.0.0, as recorded in `results/BOX_RUN.md`. reachy-mini 1.15.0 and MuJoCo 3.3.0 were installed for the simulator smoke test on that host.
**This report does not invent numbers.** Figures below are copied from `results/` in this repository. They are not measurements of a robot host laptop, a Reachy Mini Wireless Raspberry Pi CM4, or a live LLM.

A copy of the raw JSON and the side-by-side still is in `results/`.

## 1. Unit tests

Command:

```bash
python -m pytest
```

Result recorded 23 November 2026: **27 passed**. Tests mock the Reachy Mini SDK. They do not need a daemon, a microphone, Presidio, Vosk, or Whisper.

To verify on a new machine, create a virtualenv (Python 3.11 or 3.12) and run:

```bash
python3.12 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -e ".[dev]"
python -m pytest -v
```

## 2. Measured: regex PII masking

Command:

```bash
python scripts/eval_pii.py
python scripts/speech_demo.py
```

Engine: regex only (Presidio off). Labeled set: `data/pii_testset.json`, 18 items, fictional values only.

Overall (from `results/eval_pii.json`):

| Metric | Value |
| --- | --- |
| Precision | 1.000 |
| Recall | 1.000 |
| F1 | 1.000 |
| tp, fp, fn | 18, 0, 0 |

By type (same file): ACCOUNT_NUMBER 1/1, CREDIT_CARD 2/2, DATE_OF_BIRTH 1/1, EMAIL_ADDRESS 2/2, HEALTH 2/2, PHONE_NUMBER 4/4, US_ADDRESS 3/3, US_SSN 3/3 (all P=R=F1=1.000 on this fixture).

`scripts/speech_demo.py` wrote five scripted utterances to the mock cloud. All five `match_expected` values in `results/speech_demo.json` are true, including a kept-local health sentence that sends an empty cloud string, and masking of `315-555-0142` and `000-12-3456`.

**How to read this:** the fixture is small and was designed around the engine. It is not a claim about spontaneous speech, noisy audio, or names (PERSON is not part of the regex fallback).

Latency (from `results/bench.json`, utterance length 223 characters, n=50, warmup 10):

| Statistic | Time (ms) |
| --- | --- |
| Mean | 0.314 |
| Median | 0.313 |
| p95 | 0.343 |
| Min | 0.277 |
| Max | 0.370 |

## 3. Measured: face detection and blur (synthetic stills)

Commands:

```bash
python scripts/eval_faces.py
python scripts/side_by_side.py --image data/faces/synthetic_livingroom.jpg
python scripts/bench.py --image data/faces/synthetic_livingroom.jpg
```

Fixtures (`data/faces/manifest.json`): one AI-generated demo portrait (no real people) and one generated empty room sketch. Gold box on the portrait was proposed by YuNet and then checked visually.

Detection at IoU 0.3 (`results/eval_faces.json`): **tp=1, fp=0, fn=0** (precision 1.0, recall 1.0) on that two-image set. `blur_region` changed pixels in 1 of 1 gold boxes. The empty sketch had no detections. Side-by-side still: `results/side_by_side.jpg`.

Latency, YuNet (CPU) plus blur, same synthetic still, n=50 for detect and blur, n=25 for the full `get_frame` path (detect, blur, JPEG encode, log write), from `results/bench.json`:

| Stage | 640x360 median (ms) | 640x360 mean (ms) | 640x360 p95 (ms) | 1280x720 median (ms) | 1280x720 mean (ms) | 1280x720 p95 (ms) |
| --- | --- | --- | --- | --- | --- | --- |
| Detect only | 4.980 | 4.966 | 5.387 | 16.742 | 16.700 | 18.797 |
| Blur (includes a detect call inside `blur_frame`) | 5.377 | 5.650 | 6.050 | 18.606 | 18.954 | 21.702 |
| Full `get_frame` | 5.669 | 5.705 | 6.291 | 19.948 | 20.084 | 24.114 |

Process RSS at the end of the bench: 139.3 MiB. (`cpu_percent_start` in the JSON is 588.7, which is not a trustworthy utilization figure and is not used as a result here.)

**How to read this:** one well-framed synthetic face at two resolutions on a Xeon is not face recall in a lab, and it is not a Wireless CM4 timing.

## 4. Measured: simulator smoke (partial)

Command:

```bash
reachy-mini-daemon --sim --headless
python scripts/sim_smoke.py --out outputs/smoke
```

Recorded in `results/smoke_notes.txt` and `results/BOX_RUN.md`: the daemon started and `http://127.0.0.1:8000/docs` returned HTTP 200. `sim_smoke.py` fell back to `media_backend=no_media` after the default backend failed with "Connection refused." **Head move: ok.** Frame: None (camera not available). Audio: no samples received.

Cause recorded on that box: the daemon logged that it could not create a `webrtcsink` element (GStreamer WebRTC Rust plugin missing), so the media server did not start. Live MuJoCo camera frames and microphone capture were **not verified**. Face blur was verified on still images only.

## 5. Not yet measured (pending)

Do not treat the box figures above as substitutes for these. Each line includes the command or procedure to measure it later.

| Pending measurement | Why it matters | How to measure |
| --- | --- | --- |
| Latency, CPU, and RAM on the robot host laptop | The robots are already supported from that laptop; this is the intended first lab host | On that laptop: `pip install -e ".[dev]"` then `python scripts/bench.py --out outputs/bench_lab_laptop.json --image data/faces/synthetic_livingroom.jpg`. Keep the `host` block from the JSON. |
| Latency, CPU, and RAM on a Reachy Mini Wireless CM4 | 4 GB device; may be too tight with the official daemon | Only if the lab agrees, and preferably on the sandbox unit: run a reduced-resolution `scripts/bench.py` on-device or over the same SSH session the lab already uses. Label the JSON with the hostname and `640x360` or smaller. |
| Live `get_frame()` from a real Wireless camera or a working sim camera | Box smoke test did not obtain a frame | After media works: `python scripts/sim_smoke.py` and `python scripts/side_by_side.py --sim` (or a small script that wraps `mini.media` on the real robot). Save notes and a side-by-side still. |
| Vosk / faster-whisper / whisper.cpp accuracy and latency | Regex can only mask what STT actually transcribes | `pip install vosk` and `python scripts/download_models.py --vosk`. Record scripted lines that use only fictional values (SSN area 000, 555 numbers). Then `python scripts/speech_demo.py --stt vosk --audio path.wav`. Time the `transcribe` call and compare the transcript to the script (word error, and whether `000-12-3456` and `315-555-0142` survive well enough to be masked). Repeat for `--stt faster-whisper` if installed. |
| Richer face false positives and false negatives | Need profiles, two people, low light, lab background | Add synthetic or permissive-license stills to `data/faces/`, extend `data/faces/manifest.json`, rerun `python scripts/eval_faces.py --out outputs/eval_faces_extended.json`. Do not photograph lab visitors until Phase 2 IRB approval. |
| Live LLM token use, latency, and cost | Not measured; the recorded speech demo used the in-process mock | Only with a test key and cleaned text: `python scripts/speech_demo.py --backend openai` against a non-production endpoint, or a short script that logs prompt tokens, completion tokens, wall time, and vendor cost from the API response. Never send raw audio or unmasked text. Report the model name and date. |
| End-to-end dashboard sidecar overhead | Pattern A is not yet implemented or timed | After Pattern A exists, measure request time with the dashboard pointed at the original base URL versus the sidecar, using the same cleaned-text prompts. |

## 6. Reproducing this report on a lab laptop

```bash
git clone <this-repo>
cd roboveil-reachy-mini
python3.12 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"

python -m pytest -v
python scripts/eval_pii.py --out outputs/eval_pii.json
python scripts/eval_faces.py --out outputs/eval_faces.json
python scripts/speech_demo.py --out outputs/speech
python scripts/side_by_side.py --image data/faces/synthetic_livingroom.jpg --out outputs/side_by_side
python scripts/bench.py --repeat 50 --image data/faces/synthetic_livingroom.jpg --out outputs/bench.json

python verify_log.py outputs/speech/roboveil_log.jsonl outputs/speech/cloud/cloud_inbox.jsonl
```

Compare new JSON to `results/` for PII and face counts (those should match on the same fixtures). Do **not** overwrite the 23 November 2026 timings with new numbers and call them the same run. Save laptop results under a new filename (for example `outputs/bench_lab_laptop.json`) and record the date, OS, CPU, and RAM from the `host` block.

Optional simulator (needs `pip install "reachy-mini[mujoco]"` and a working media stack):

```bash
reachy-mini-daemon --sim          # or --headless
python scripts/sim_smoke.py --out outputs/smoke
python scripts/side_by_side.py --sim --out outputs/side_by_side_sim
```
