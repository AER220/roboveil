# System and Model Card: RoboVeil

**Version:** 0.1.0 (simulator-first library in this repository).
**Date:** 30 November 2026 (America/New_York).
**Owner:** Edouard Ransome Agbor (unpaid, open-source student research, Apache 2.0).
**Intended readers:** Dr. Jaime Banks, Dio, LinkLab colleagues, and Syracuse IRB.
**This card is not legal advice and is not an IRB application.** It is meant to answer, in one place, what RoboVeil is, what it processes, what it keeps, and what it sends out.

## 1. Purpose

RoboVeil is a local privacy gateway with a two-layer design.

- **Layer 1, the Core Privacy Gateway** (`roboveil/`), is device-agnostic. It blurs detected faces in camera frames, masks personal details in audio transcripts or text, writes a tamper-evident hash-chained log of the outbound payload, and can forward only cleaned text to an OpenAI-compatible LLM endpoint (an Anthropic-compatible path belongs in this layer later; it is not implemented yet). The `roboveil/` package does not import a robot SDK and does not assume Reachy hardware.
- **Layer 2, thin device adapters,** connect a specific device or app to that core. **Adapter #1** is LinkLab's three Reachy Mini Wireless units plus Dio's LLM dashboard, with Pattern A (a reversible sidecar) as the recommended first hook. Future adapters (a laptop or webcam, a Jetson or Raspberry Pi camera, other robots, or a mobile app) should call the same Layer 1 interface.

It is research software, not a guarantee that an image or clip cannot be misused once it has left the device.

## 2. Components

The first six rows are Layer 1 (the `roboveil/` package). The last row is Layer 2, Adapter #1.

| Component | What it is | Where it runs (intended) | Notes |
| --- | --- | --- | --- |
| YuNet face detector (`roboveil/vision.py`) | OpenCV Zoo YuNet ONNX model, about 230 KB, CPU | Laptop by default (Dio's laptop or Edouard's). On-device Raspberry Pi CM4 is optional and unmeasured | Detects face boxes; `blur_region` pixelates and blurs those regions |
| Regex PII masker (`roboveil/pii.py`) | Patterns for US_SSN, phone, email, payment card (Luhn), light street address, DOB, account-like numbers, and a health-term list | Laptop or CM4 (cost is small) | Microsoft Presidio is an optional extra, not required |
| Local speech-to-text path (`roboveil/stt.py`, `roboveil/speech.py`) | Pluggable STT (Vosk small default when used on real audio; faster-whisper and whisper.cpp optional). Demos can use `ScriptedSTT` | Laptop recommended | **Not yet measured** for accuracy or latency. Required if the alternative would be raw audio to a realtime API |
| Speech policy (`roboveil/policy.py`) | Maps entity types to `remove`, `keep_local`, or `allow` | Same process as the masker | Health details default to `keep_local` (sentence is not sent) |
| Hash-chained audit log (`roboveil/log.py`, `verify_log.py`) | Append-only JSONL with per-entry SHA-256 and a previous-hash chain | Local disk on the machine that runs RoboVeil | Tamper-evident, not tamper-proof. Does not store raw pixels or source text |
| Cloud proxy (`roboveil/cloud.py`, `cloud_mock.py`) | Default in-process mock. Optional OpenAI-compatible HTTP client if the operator supplies a key and base URL | Laptop | Layer 1. No vendor key ships with the project. Mock records only the cleaned text. Anthropic-compatible forwarding is not implemented yet. |
| Adapter #1 (Layer 2) | Thin glue for Reachy Mini and Dio's LLM dashboard | Dio's laptop, optional sandbox Wireless unit | Reachy SDK calls and the Pattern A sidecar live here, not in `roboveil/`. The official Reachy Mini API used in adapter scripts was read from Pollen's docs and source, not guessed. |

`PrivateMedia` wraps any media object that provides `get_frame()`, returns a blurred frame, and logs a hash of the outbound JPEG. A Reachy Mini `mini.media` object is one valid Layer 2 source, not a Layer 1 dependency.

## 3. Intended use

- Phase 1: technical development in the official Reachy Mini simulator, plus synthetic stills and scripted fictional utterances. Self-tests and bench scripts on a laptop. Optional, reversible trials beside Dio's dashboard (sidecar or one sandbox Wireless unit) that do not enroll study participants.
- Phase 2 (only with IRB approval and a faculty sponsor): evaluation with human participants in LinkLab, and any preprint or talk that uses those data. Dr. Banks is open to coordinating as faculty sponsor.

Default operator model: RoboVeil runs on the laptop that already talks to the robots, not as a required process on all three Wireless units.

## 4. Out of scope / do not use for

- The lab's original Reachy (dedicated computer, unused for many months). Out of scope.
- A claim that images are impossible to deepfake or reuse after a screenshot or re-upload.
- Streaming raw microphone audio to a realtime LLM API and treating later transcript redaction as sufficient.
- A shared online registry of face fingerprints, or any tool that names a suspected "leaker."
- Clinical, law-enforcement, or employment decision-making.
- Paid or commercial deployment unless Edouard's DSO or counsel reviews it (F-1 unpaid-research framing).
- Storing a corpus of lab participants' faces, voices, or transcripts by default.

## 5. Known limitations (honest)

- Raw realtime audio bypass: if raw audio leaves the machine, spoken digits can reach the model.
- YuNet misses some faces (small, turned, low light) and can blur non-faces. Face eval so far is two synthetic fixtures. Richer conditions are not yet measured.
- Regex PII is only as good as its patterns. The 18-item labeled set is a fixture, not real speech. STT errors can hide a number from the regex.
- The log can be rewritten by someone who also rewrites later hashes, unless the latest hash is anchored elsewhere.
- Box timings (23 November 2026, Intel Xeon) are not Dio's laptop or CM4 timings.
- `PrivateMedia` currently blurs faces only. Document and screen blur in `vision.py` are not yet on the robot path.

## 6. Data flow and retention

This table is the proposed default for LinkLab discussion. "Discarded" means not written to disk by RoboVeil under the default policy. An operator could still capture a screen, or another app on the same machine could record. Phase 2 may tighten or add consent-based exceptions; those would be spelled out in the IRB protocol.

| Data | Processed in RAM? | Saved to disk by default? | Written to the local log? | Leaves to an LLM (or mock)? |
| --- | --- | --- | --- | --- |
| Raw camera frame | Yes, briefly, for local preview (`get_raw_frame`) and for detection | No | No pixels | No |
| Face-blurred frame / outbound JPEG | Yes | No (unless an operator explicitly exports a demo still) | SHA-256 of the JPEG, face count, action, width, height, byte size, timestamp | Only if a later image path is enabled. Current default demos do not upload images to a vendor |
| Raw microphone samples | Yes, briefly, if the local STT path is used | No | No waveforms | **No. Raw audio must not be streamed.** If a dashboard currently streams raw audio, that path is out of policy until it is changed |
| Source transcript (before masking) | Yes, briefly, to run the masker and to show a local before/after view | No | No source text | No |
| Cleaned / redacted text | Yes | No, except the mock cloud inbox on disk when the mock backend is used for testing (`outputs/cloud/`), which should stay off participant machines in Phase 2 | Character length, category counts, actions, payload SHA-256, `sent_to_cloud` flag | Yes, if sending is on: only the cleaned text. Health-tagged sentences stay local (`keep_local`) |
| Detected category counts (for example `US_SSN: 1`) | Yes | Yes, inside the log file | Yes | No |
| Payload SHA-256 and previous-entry hash | Yes | Yes, inside the log file | Yes | No |
| API keys | Not bundled | Not stored by RoboVeil; read from the environment if the operator sets them | No | Used only as an HTTP header when the operator enables the optional OpenAI-compatible backend |

Log location (developer default): a local JSONL path such as `outputs/roboveil_log.jsonl` or a path the operator passes to `ChainLog`. The file stays on the machine that runs RoboVeil. There is no cloud log service.

## 7. Human subjects and publication

- Phase 1 uses synthetic images, fictional identifiers (SSN area 000, 555 telephone numbers, example.com, published test card numbers), and the author's or operators' own self-tests. That work does not, by itself, produce a publishable human-subjects dataset.
- Publishing results that involve people (including recorded lab visitors or study participants) requires IRB approval and a faculty sponsor.
- Retention, who may view raw preview windows, and how long a log is kept for Phase 2 should be set in the IRB protocol, not improvised on the robot.

## 8. Evaluation pointers

Measured box figures, and the exact commands to reproduce or extend them, are in `PRIVACY_EVAL_REPORT.md` and `results/BOX_RUN.md`.
