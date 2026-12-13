# NIST AI RMF Risk Register: RoboVeil on Reachy Mini Wireless

**System:** RoboVeil, a local privacy gateway for Pollen Reachy Mini.
**Setting:** A robotics or HCI research lab. Reachy Mini Wireless units, supported from a robot host laptop and a local LLM dashboard.
**Framework:** NIST AI Risk Management Framework 1.0 functions (Govern, Map, Measure, Manage).
**Date:** 30 November 2026 (America/New_York).
**Status:** Draft for lab discussion. Not legal advice. Not an approved IRB protocol.
**Project framing:** Unpaid, open-source (Apache 2.0) research software.

Likelihood and impact below are qualitative judgments for planning, not measured frequencies. Residual risk remains until a control is demonstrated on the robot host laptop or a sandbox robot.

## Context (Map)

RoboVeil sits between robot sensors (camera, microphones) and any cloud or local LLM. Default intent: blur faces, mask personal details in text, and write a tamper-evident hash-chained log of what left the robot. Raw frames and raw transcripts are for local preview only. The official Conversation-style path that streams raw microphone audio to a realtime API is not protected unless the text-only path is used.

Stakeholders: lab lead (potential faculty sponsor), dashboard maintainer (current robot and dashboard operator), study participants (Phase 2 only), the institutional review board, and the project developers. Older robot platforms are out of scope.

## Register

### GOV-1. Roles, purpose, and unpaid status
- **Function:** Govern
- **Risk:** Unclear ownership, or a commercial use of software that is framed as unpaid open-source research, could stall or end the project.
- **Affected:** Lab trust, future publication.
- **Existing controls:** README and this kit state that RoboVeil is unpaid open-source research, not a product for sale. The dashboard maintainer remains the operator of the live dashboard unless the lab chooses otherwise.
- **Open work:** Confirm with the dashboard maintainer who can change LLM endpoints. Do not alter firmware or the production dashboard without agreement.
- **Next step:** Start with the dashboard maintainer (see `DASHBOARD_INTEGRATION_PLAN.md`).

### GOV-2. IRB and human-subjects boundary
- **Function:** Govern
- **Risk:** Collecting or publishing identifiable data from people without IRB approval and a faculty sponsor.
- **Affected:** Participants, the lab, publication plans.
- **Existing controls:** Phase 1 is limited to simulator code, synthetic fixtures, scripted fictional utterances, and self-tests. No raw video or audio is saved by default. Data capture, use, storage, and publication need an exact plan, coordinated with a faculty sponsor.
- **Open work:** A Phase 2 protocol (consent, retention, publication) must be approved before any human-subjects evaluation or any preprint that uses those data.
- **Next step:** After alignment with the dashboard maintainer, review this register and the system card with the lab lead.

### MAP-1. Visual and biometric privacy
- **Function:** Map
- **Risk:** Camera frames sent to an LLM, saved, or shown in a dashboard can contain faces and other visual identifiers.
- **Affected:** Anyone in the camera field of view, including bystanders.
- **Existing controls:** `PrivateMedia.get_frame()` runs OpenCV YuNet and blurs detected face regions before an outbound JPEG is hashed and logged. `get_raw_frame()` is documented as local preview only. Default policy is not to persist raw frames.
- **Open work:** YuNet can miss small, turned, or poorly lit faces, and can blur non-faces. Current face eval is one synthetic portrait and one empty sketch (see `PRIVACY_EVAL_REPORT.md`). Multi-angle and lighting recall is not yet measured. Text and screen blur exist in `vision.py` but are not wired into `PrivateMedia` yet.
- **Next step:** Richer synthetic or permissive-license eval; measure on the robot host laptop and, if agreed, one sandbox Wireless unit.

### MAP-2. Verbal PII leakage
- **Function:** Map
- **Risk:** A speaker may say a phone number, Social Security number, email, payment card, address, or health detail that reaches an LLM or a log.
- **Affected:** Study participants and anyone who speaks near the robot.
- **Existing controls:** Local `PIIEngine` (regex; Presidio optional) plus speech policy (`remove` or `keep_local`). Default cloud adapter is an in-process mock. The log stores category counts and a payload hash, not the source transcript.
- **Open work:** Regex recall on a small 18-item fixture is not a claim about real speech. Unusual formats will be missed. Local STT accuracy (Vosk, whisper.cpp, faster-whisper) is not yet measured, and a misheard number may escape the patterns.
- **Next step:** Scripted audio fixtures with fictional values only; measure STT plus masking on the lab laptop.

### MAP-3. Raw realtime audio bypass
- **Function:** Map
- **Risk:** If the local LLM dashboard or a Conversation-style app streams raw microphone audio to a realtime API (for example the OpenAI Realtime API), spoken digits reach the model even if a later transcript is cleaned. This is the highest-severity technical gap.
- **Affected:** Anyone whose voice is streamed.
- **Existing controls:** Documented honest limit. Supported path is local speech-to-text, then PII masking, then cleaned text only. `scripts/speech_demo.py` and `CloudAdapter` default to the mock and refuse an OpenAI-compatible backend when no key is set.
- **Open work:** Whether the local dashboard uses realtime audio or text is not yet known. A Conversation-app or dashboard wrapper has not been built.
- **Next step:** Ask question 3 in the discovery checklist. Prefer Pattern A (sidecar that accepts text, rejects or does not forward raw audio) until that path is confirmed.

### MAP-4. Coexistence with the local LLM dashboard
- **Function:** Map
- **Risk:** Integration that changes firmware, takes over every robot, or breaks current studies.
- **Affected:** Ongoing lab work, lab operations, trust.
- **Existing controls:** Three non-disruptive patterns, with a sidecar proxy (Pattern A) as the recommended first test and a one-unit sandbox (Pattern C) so active studies stay untouched. See `DASHBOARD_INTEGRATION_PLAN.md`.
- **Open work:** The exact stack, connection path, and sandbox unit are unconfirmed.
- **Next step:** Five-question discovery with the dashboard maintainer before any glue code.

### MEA-1. Redaction false negatives and false positives
- **Function:** Measure
- **Risk:** A false negative leaks PII or a face to the LLM. A false positive removes useful context or blurs a non-face, which can degrade the robot's usefulness and hide systematic errors.
- **Affected:** Privacy, study quality, downstream model quality.
- **Existing controls:** `scripts/eval_pii.py` and `scripts/eval_faces.py` produce precision and recall on checked-in fixtures. On 23 November 2026, regex PII on the 18-item set was P=R=F1=1.000 (small fixture, not real speech). Face detection on the two-image set was tp=1, fp=0, fn=0 at IoU 0.3. Health terms use `keep_local` so those sentences are not sent.
- **Open work:** No measured figures yet for real conversations, STT-induced errors, profile or low-light faces, or live LLM behavior.
- **Next step:** Extend fixtures; rerun the eval commands in `PRIVACY_EVAL_REPORT.md` on a lab laptop.

### MEA-2. Latency, CPU, and RAM
- **Function:** Measure
- **Risk:** Added delay or resource use could disrupt interaction, or could overload the Wireless CM4 (4 GB) if too much is forced on-device.
- **Affected:** Demo quality, robot stability, local dashboard responsiveness.
- **Existing controls:** `scripts/bench.py` records host metadata and only reports numbers from that run. Box measurements (8-core Intel Xeon, 23 November 2026) are in `results/bench.json` and are not Pi or lab-laptop figures. Recommended default is to run analysis on the laptop that already supports the robots.
- **Open work:** Latency, CPU, and RAM on the robot host laptop, on a Wireless CM4, and for local STT and a live LLM call are not yet measured. Live LLM token use and cost are not yet measured.
- **Next step:** Run `scripts/bench.py` on the robot host laptop; add STT and (if approved) a live text-only LLM timing script.

### MAN-1. Tamper-evident log integrity
- **Function:** Manage
- **Risk:** Someone with write access edits, deletes, or reorders log lines; or a log accidentally stores raw PII or pixels.
- **Affected:** Audit claims, IRB evidence, participant trust.
- **Existing controls:** Hash-chained JSONL (`roboveil/log.py`), `verify_log.py`, and tests that detect edits and deletions. Code and tests require that logs store counts, categories, actions, and payload hashes, not raw pixels or source text. This is tamper-evident, not tamper-proof.
- **Open work:** Optional anchoring of the latest hash (print it, or copy it to a second device) is not built. No remote log service is planned, which is intentional for data minimization.
- **Next step:** Session summary that prints the last hash; document who holds the log file in Phase 2.

### MAN-2. Incident and rollback path
- **Function:** Manage
- **Risk:** A failing proxy, a leaked test, or a policy mistake continues unnoticed.
- **Affected:** Participants, ongoing studies, lab reputation.
- **Existing controls:** Pattern A is a single base-URL toggle with instant rollback (point the dashboard back at the original LLM endpoint). Pattern C keeps production units off the experiment. Default cloud is mock, so a misconfigured demo without a key does not call a vendor.
- **Open work:** An incident playbook for Phase 2 (who stops the robot, who checks the log, who notifies IRB if required) is not written.
- **Next step:** Draft a one-page playbook with the dashboard maintainer and the lab lead after the sidecar design is agreed.

## Summary of residual priorities

1. Confirm whether the local dashboard streams raw audio. If it does, do not treat transcript-only redaction as sufficient.
2. Keep Phase 1 free of human-subjects data until IRB and a faculty sponsor are in place for Phase 2.
3. Integrate only as a reversible sidecar or on one sandbox unit.
4. Replace box-only measurements with laptop and (if needed) CM4 measurements before any performance claim about lab hardware.
