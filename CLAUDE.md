# CLAUDE.md

Guidance for Claude Code (and any other coding agent) working in this repository.

## Who and why

Edouard (Ed) Agbor is building RoboVeil, a device-agnostic privacy gateway, with Reachy Mini in LinkLab as the first adapter. The goal is a tool a lab can actually run: faces are blurred and personal details in speech are masked before any camera frame, audio, or text reaches a cloud model, and a tamper-evident log records what left the device.

This first version targets the official Reachy Mini simulator so Ed can develop on a laptop, then take the same code to LinkLab. The lab has three Reachy Mini Wireless units, supported from Dio's laptop and her LLM dashboard. The original Reachy is out of scope. Connect with Dio before writing integration glue, and prefer a reversible sidecar or a one-unit sandbox so her setup is not disrupted. Ed writes the project and uses Claude Code to improve it. Keep changes small, tested, and honest about limits.

The work is unpaid, open-source research. Do not add billing, licenses keys, telemetry, or a commercial packaging path unless Ed asks, and flag F-1 / DSO questions if paid work comes up.

## What this is not

- It is not a guarantee that a photo or clip cannot be misused once it has left the robot.
- It does not protect raw microphone streams sent to a realtime API. If you wrap Pollen's Conversation app, you must keep speech-to-text local and send cleaned text only. Call that out in any Conversation-app integration.
- It is not legal advice and not an approved IRB protocol. The documents in `governance/` are supporting materials for lab and IRB conversations. Policy hooks should stay configurable. Phase 1 work must stay on synthetic data and self-tests; Phase 2 human-subjects work waits for IRB approval and a faculty sponsor.

## Architectural rule: two layers (mandatory)

Keep a clean Layer 1 / Layer 2 boundary. Do not collapse it in a convenience refactor.

**Layer 1: Core Privacy Gateway, in `roboveil/`.** This layer must stay strictly device-agnostic.

- Do not import `reachy_mini`, or any other robot, camera, or mobile SDK, anywhere under `roboveil/`.
- Do not put hardware-specific hostnames, serial ports, daemon flags, device paths, or dashboard URL assumptions into core redaction, logging, vision, STT, or proxy modules.
- `PrivateMedia` must keep talking to a duck-typed media object with `get_frame()` (and optional audio methods). It must not bind to a vendor class.
- Cloud forwarding in `roboveil/cloud.py` is OpenAI-compatible today. An Anthropic-compatible path, if added, belongs in Layer 1, not in an adapter. Do not claim it exists until it is implemented and tested.
- If a change seems to need a Reachy (or other hardware) import inside `roboveil/`, stop and put that code in a Layer 2 adapter instead.

**Layer 2: Thin Device Adapters.** All hardware and dashboard glue lives outside `roboveil/`.

- Adapter #1 is Reachy Mini plus Dio's LLM dashboard. Pattern A (the reversible sidecar) is the recommended first dashboard hook. Reachy Mini SDK calls today belong in adapter scripts such as `scripts/sim_smoke.py` and the `--sim` path of `scripts/side_by_side.py`.
- Future adapters (a laptop or webcam, a Jetson or Raspberry Pi camera, other robots, or an iOS or Android app) must call Layer 1 rather than forking or rewriting it.

When you touch the Reachy Mini SDK, still read the current docs or source. Do not guess method names. Those references stay in the conventions list below.

## Repository map

- `roboveil/pii.py`: deterministic, fail-closed PII engine: regex (US_SSN, phone, email, credit card with Luhn, address, health terms, DOB), spoken-number runs, spoken emails and addresses, spoken DOB, contextual name/place/org rules, and spaCy `en_core_web_sm` NER when installed. Optional Presidio.
- `roboveil/inspector.py`: outbound payload inspector (URL, method, sanitized headers, exact body, raw-media check, payload hash).
- `roboveil/receipt.py`: one-page HTML and JSON Privacy / IRB receipt per session.
- `roboveil/policy.py`: maps categories to blur / remove / keep_local / allow.
- `roboveil/log.py` and `verify_log.py`: hash-chained JSONL log and verifier.
- `roboveil/cloud_mock.py` and `roboveil/cloud.py`: mock cloud plus optional OpenAI-compatible adapter. Default is mock, no key.
- `roboveil/vision.py`: YuNet face detector and `blur_region`. Text/screen detection is inherited from the earlier desktop sim and is optional (RapidOCR).
- `roboveil/media.py`: `PrivateMedia` wraps any media object with `get_frame()`. The returned frame is blurred and logged. `get_raw_frame()` is local preview only.
- `roboveil/stt.py` and `roboveil/speech.py`: pluggable local STT and the text-only cloud path.
- `scripts/`: eval, bench, and Adapter #1 helpers. Reachy SDK imports are allowed only in Layer 2 scripts, not in `roboveil/`. `tests/`: run without a robot or daemon.
- `adapters/`: `pc_demo/` (Adapter #2: live PC webcam, mic, and local FastAPI dashboard) plus notes on Adapter #1 and future thin adapters. Webcam, mic, and UI code belongs here, never in `roboveil/`.
- `governance/`: Responsible AI Governance Kit (NIST AI RMF risk register, system card, privacy eval report, Dio dashboard integration plan).
- `results/`: recorded measurements from the 23 November 2026 box run. Do not overwrite them and call the file the same run.

## Conventions

- Do not invent benchmark numbers. If a script did not run, say so. Record the host in `scripts/bench.py` output.
- Do not use em dashes in user-facing docs (README, CLAUDE, comments that might be pasted into a paper or email).
- Test utterances use fictional values only: SSN area 000, 555 telephone numbers, example.com, well-known payment-card test numbers (for example 4111-1111-1111-1111). Never add a real identifier.
- The log must never store raw pixels or raw source text. Store counts, categories, actions, and a payload hash.
- Tests must pass without the Reachy Mini SDK, the daemon, a microphone, Presidio, Vosk, or Whisper. Mock a generic media object (the tests already do this). Do not add a `reachy_mini` import to `tests/` or to `roboveil/`.
- When you touch the Reachy Mini SDK, read the current docs or source. Do not guess method names. Official references:
  - https://huggingface.co/docs/reachy_mini
  - https://huggingface.co/docs/reachy_mini/SDK/python-sdk
  - https://huggingface.co/docs/reachy_mini/platforms/simulation/get_started
  - https://github.com/pollen-robotics/reachy_mini
- Known, verified API: `ReachyMini()` context manager, `mini.goto_target(...)`, `create_head_pose(...)`, `mini.media.get_frame()`, `mini.media.start_recording()`, `get_audio_sample()`, `stop_recording()`, `get_input_audio_samplerate()`. Daemon: `reachy-mini-daemon --sim` and `--headless`. Package: `pip install "reachy-mini[mujoco]"`.
- Prefer the existing modules over rewrites. Extend `pii.py` and `PrivateMedia` rather than starting a second core engine. New devices get a new Layer 2 adapter, not a fork of Layer 1.
- Python 3.11+; 3.12 is the version Pollen documents for the SDK.

## How to test

```bash
python -m pytest
python scripts/speech_demo.py
python scripts/eval_pii.py
python scripts/eval_pii_adversarial.py
python -m adapters.pc_demo --synthetic
python scripts/eval_faces.py
python scripts/side_by_side.py --image data/faces/synthetic_livingroom.jpg
python scripts/bench.py
```

If the simulator is running: `python scripts/sim_smoke.py` and `python scripts/side_by_side.py --sim`.

## Prioritized TODO (for Ed, with Claude Code)

1. **Confirm Dio's LLM path, then wrap it.** Ask whether the dashboard sends text or streams raw audio to a realtime API. If it streams raw audio, intercept that path and force local STT plus cleaned text. Transcript-only redaction is not enough for raw audio. This remains the most important product gap.
2. **Non-disruptive Adapter #1 with Dio.** Hardware is confirmed (three Reachy Mini Wireless units on Dio's laptop). Implement Pattern A (sidecar) first, as Layer 2 glue over the unchanged Layer 1 core, and use one sandbox unit if she agrees (Pattern C). Run `bench.py`, `side_by_side.py`, and `speech_demo.py` on her laptop (and on a CM4 only if in scope). Record new numbers in a new file; do not reuse desktop timings.
3. **Tighten PII.** Measure leftover false positives (account numbers, dates). Add a configurable denylist / allowlist. Consider enabling Presidio only as a clearly labeled extra, and document its PERSON over-tags.
4. **STT quality.** Download Vosk small, record a few scripted lines, and measure word error plus whether "000-12-3456" and "315-555-0142" survive transcription well enough to be masked. Add a small audio fixture (fictional lines only).
5. **Richer face eval.** The current set is one synthetic portrait and one empty sketch. Add more permissive-license or synthetic frames (profile, two people, low light) and report recall honestly.
6. **Text and screen blur on the robot path.** `vision.py` already has text/screen hooks from the desktop sim, but `PrivateMedia` only blurs faces. Wire them behind the existing policy flags, with OCR optional.
7. **Log UX.** A short HTML or terminal report of a session (counts, last hash) for a lab demo. Optional hash anchoring (print the last hash, or write it to a second device).
8. **Packaging.** A one-command demo script, a clear demo video, and a tagged `v0.1` release. Keep the README limits section up to date with measured results.
9. **Preprint measurements.** Face-blur recall, PII precision/recall, and latency on the lab laptop (and CM4 if present). These matter more than GitHub stars.
10. **IRB / study hooks.** Keep Phase 1 free of human-subjects data. Make retention, image saving, and cloud-off modes easy to set from a policy file. Use `governance/SYSTEM_MODEL_CARD.md` and the risk register as supporting docs when Ed meets Dr. Banks about a faculty sponsor and a Phase 2 protocol.

Out of scope unless Ed asks: a shared online fingerprint registry, any claim that names a suspected leaker, paid hosting, or merging this into GritGateway as a single product.
