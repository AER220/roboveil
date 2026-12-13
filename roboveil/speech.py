"""Local speech path: transcribe on the robot, mask personal details, then send text.

If you stream raw microphone audio to a realtime cloud API (for example the
OpenAI Realtime API used by Pollen's Conversation app), spoken digits still
reach the model even if a later transcript is cleaned. Use this text-only path
instead: STT stays local, and only redacted text is handed to CloudAdapter.
"""
from __future__ import annotations

import re

from roboveil.log import sha256_bytes
from roboveil.pii import PIIEngine
from roboveil.policy import load_policy


class SpeechVeil:
    def __init__(self, policy=None, pii_engine=None, stt=None, cloud=None, log=None):
        self.policy = policy if policy is not None else load_policy()
        self.pii = pii_engine if pii_engine is not None else PIIEngine(use_presidio=False)
        self.stt = stt
        self.cloud = cloud
        self.log = log

    def clean_text(self, text: str) -> dict:
        """Apply the speech policy. Returns cleaned text plus counts, never for the log's raw field."""
        pol = self.policy.get("speech", {})
        sentences = [s for s in re.split(r"(?<=[.!?])\s+", (text or "").strip()) if s]
        cloud_parts, local_parts = [], []
        counts, actions = {}, {}
        all_spans = []
        cursor = 0
        for s in sentences:
            spans = self.pii.analyze(s)
            # Report spans against the whole utterance (the dashboard highlights source_text).
            base = (text or "").find(s, cursor)
            if base < 0:
                base = cursor
            cursor = base + len(s)
            all_spans.extend((a + base, b + base, t, c) for a, b, t, c in spans)
            for _, _, t, _ in spans:
                counts[t] = counts.get(t, 0) + 1
                actions[t] = pol.get(t, "remove")
            if any(pol.get(t) == "keep_local" for _, _, t, _ in spans):
                local_parts.append(self.pii.redact(s, spans))
                continue
            to_remove = [sp for sp in spans if pol.get(sp[2], "remove") == "remove"]
            cloud_parts.append(self.pii.redact(s, to_remove))
        cloud_text = " ".join(cloud_parts)
        return {
            "source_text": text,
            "cloud_text": cloud_text,
            "n_sentences": len(sentences),
            "n_kept_local": len(local_parts),
            "local_redacted_preview": local_parts,
            "counts": counts,
            "actions": actions,
            "spans": all_spans,
        }

    def transcribe(self, audio, sample_rate: int = 16000) -> str:
        if self.stt is None:
            raise RuntimeError("No STT backend is configured. Pass stt=make_stt(...) or ScriptedSTT.")
        return self.stt.transcribe(audio, sample_rate=sample_rate)

    def process_audio(self, audio, sample_rate: int = 16000, send: bool = False) -> dict:
        text = self.transcribe(audio, sample_rate=sample_rate)
        return self.process_text(text, send=send)

    def process_text(self, text: str, send: bool = False) -> dict:
        result = self.clean_text(text)
        result["cloud_response"] = None
        if send and not result["cloud_text"].strip():
            # Nothing left to send (empty input, or every sentence was kept local): do not call the cloud.
            result["kept_local_only"] = True
            if self.log is not None:
                self._log_text(result, sent=False, digest=sha256_bytes(b""))
        elif send:
            result["cloud_response"] = self.send_to_cloud(result["cloud_text"], result)
        elif self.log is not None:
            self._log_text(result, sent=False, digest=sha256_bytes(result["cloud_text"].encode()))
        return result

    def send_to_cloud(self, cleaned_text: str, result: dict | None = None) -> dict:
        if self.cloud is None:
            raise RuntimeError("No cloud adapter is configured.")
        if result is None:
            result = self.clean_text(cleaned_text)
            # If the caller already cleaned, cleaned_text is what we send.
        payload = cleaned_text.encode("utf-8")
        digest = sha256_bytes(payload)
        response = self.cloud.complete(cleaned_text)
        if self.log is not None:
            self._log_text(result, sent=True, digest=response.get("payload_sha256") or digest)
        return response

    def _log_text(self, result: dict, sent: bool, digest: str):
        # Never write the source transcript or the raw PII into the log.
        self.log.append(
            event="text_outbound" if sent else "text_cleaned",
            detected={"counts": result.get("counts", {}), "n_sentences": result.get("n_sentences", 0),
                      "n_kept_local": result.get("n_kept_local", 0)},
            actions=result.get("actions", {}),
            payload_sha256=digest,
            sent_to_cloud=sent,
            extra={"cloud_text_chars": len(result.get("cloud_text") or "")},
        )
