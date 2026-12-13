# Integration plan: RoboVeil and a local LLM dashboard

**Audience:** the dashboard maintainer (first), then the lab lead.
**Date:** 30 November 2026 (America/New_York).
**Constraint:** Do not disrupt current choreography of the Reachy Mini Wireless units, and do not change robot firmware.
**Architecture:** This plan is **Adapter #1** in RoboVeil's two-layer design. Layer 1 (the Core Privacy Gateway in `roboveil/`) stays device-agnostic: frame blur, text redaction, the hash-chained log, and OpenAI-compatible forwarding. Layer 2 is thin glue. Reachy Mini plus a local LLM dashboard is the first adapter. Pattern A, B, and C below are Layer 2 options for that adapter. They must call Layer 1 rather than reimplement redaction or logging.

A lab may already have a dashboard for working with the robots' connections to LLMs. RoboVeil should sit beside that path, or plug in only where the dashboard maintainer chooses. The recommended first test is a reversible sidecar (Pattern A). A Python import and a one-unit sandbox are backups. No glue code should be written until the five questions below are answered.

## Pattern A (recommended first test): local sidecar proxy

Pattern A is the preferred Layer 2 hook for Adapter #1. The sidecar is not a second privacy engine. It should call Layer 1 (`PIIEngine`, the speech policy, `ChainLog`, and the cloud proxy) and keep Reachy or dashboard-specific request mapping in the sidecar itself.

A small HTTP or WebSocket process runs on the robot host laptop (or another machine the lab already uses). The dashboard's LLM base URL is pointed at the sidecar instead of at the vendor. The sidecar:

1. Accepts the same chat or completions-style requests the dashboard already sends, as far as we can match them once the stack is known.
2. Masks personal details in any **text** payload with `PIIEngine` and the speech policy.
3. Refuses, or does not forward, raw audio bodies. If the dashboard currently streams microphone audio to a realtime API, the sidecar must not silently pass that traffic through. That limitation has to be visible.
4. Forwards only cleaned text to the real LLM endpoint.
5. Appends a hash-chained log entry (counts, actions, payload hash, no source transcript).
6. Returns the model reply to the dashboard unchanged in shape, so the UI keeps working.

**Why this is first:** zero firmware changes; one base-URL toggle; instant rollback (point the URL back); the robot control path can stay as it is.

**Rollback:** restore the previous base URL and stop the sidecar process.

**Risk if we skip discovery:** a wrong API shape will break the dashboard. That is why the checklist comes first, and why the first toggle should happen on a copy of the config or on a sandbox profile, not on a live study session.

## Pattern B: Python SDK drop-in middleware

If the dashboard is a Python app that a developer is invited to touch, import Layer 1 as a library (this is still Adapter #1 glue, not a change to the core's device-agnostic contract):

- Wrap outgoing text with `SpeechVeil.process_text(...)` / `CloudAdapter`.
- If the app already holds camera frames, wrap them with `PrivateMedia` or `blur_frame`.
- Keep the dashboard maintainer as the author of default configuration. Offer a short patch or a feature flag, not a fork of the whole project.

**Why it is second:** less moving parts once the code is in-tree, but it requires a joint review of the repository and a test branch. It is more work to undo than a URL change.

**Rollback:** feature flag off, or revert the branch.

## Pattern C: standalone shadow or sandbox on one unit

Pattern C is still Adapter #1. It only changes which Wireless unit and which dashboard profile the Layer 2 glue is allowed to touch.

Leave the other Reachy Mini Wireless units and the production dashboard path untouched. Use one unit, plus a separate laptop profile or a second dashboard config, as a sandbox for RoboVeil:

- Same robot software family, real camera and microphones, no interference with active studies on the other units.
- Phase 1 sandbox work stays at technical self-tests and synthetic prompts unless and until Phase 2 IRB approval covers people in the frame or behind the mic.

**Why it is available:** a lab with more than one Wireless unit can reserve one as a sandbox. Which unit can be the sandbox is a question for the dashboard maintainer.

**Rollback:** power or return that unit to the usual dashboard config; the other units never moved.

## How the patterns can combine

A reasonable sequence: answer the checklist, stand up Pattern A against a mock or a cheap test model, then (if the lab agrees) point Pattern A at the sandbox unit only (Pattern C). Pattern B is optional later if the dashboard maintainer would rather have the logic in-process.

## Five-question discovery checklist

Please answer in whatever form is easy (chat, email, or a short call). Approximate answers are useful; exact library names can wait until the code is reviewed together.

1. **Dashboard stack.** What language and framework is the dashboard (for example Python, Node, a browser app, Gradio, FastAPI, Electron)? Is there a public or private repo a developer can read, or a short architecture note?
2. **Connection to the robots.** How does the dashboard talk to the Reachy Mini Wireless units (Reachy Mini SDK on the laptop, the daemon HTTP API, WebRTC, SSH to the CM4, something else)? Does it use `mini.media.get_frame()` and `get_audio_sample()`, or a different path?
3. **LLM path: audio or text?** Does the dashboard send **text** (a transcript or typed prompt) to an OpenAI-compatible HTTP API, or does it stream **raw microphone audio** to a realtime API (for example the OpenAI Realtime API used by some Conversation-style apps)? This question decides whether Pattern A can be a text proxy or whether we must add local speech-to-text first. Raw audio streaming is not protected by transcript-only redaction.
4. **Sandbox unit.** Of the Wireless units, is there one that can be reserved for technical tests so active studies stay on the others?
5. **Sidecar toggle and rollback.** Where is the LLM base URL or API target configured (environment variable, config file, UI field)? Would you be willing to point a non-production profile at a local sidecar (`http://127.0.0.1:...`) for a first test, and keep the original URL as a one-step rollback?

## What not to do without agreement

- Change robot firmware or the default config on every unit.
- Merge into the production dashboard branch without a review.
- Enable a vendor API key or log raw video, audio, or transcripts.
- Run a session that enrolls lab visitors or study participants before IRB approval and a faculty sponsor are in place for that work.
