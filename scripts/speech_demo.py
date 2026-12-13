#!/usr/bin/env python3
"""Week 3: clean scripted utterances and send only redacted text to the mock cloud.

All example numbers are fictional (SSN area 000, 555 telephone exchange,
example.com email, well-known payment-card test numbers).

    python scripts/speech_demo.py
    python scripts/speech_demo.py --stt vosk --audio path.wav
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from roboveil.cloud import CloudAdapter  # noqa: E402
from roboveil.log import ChainLog, verify  # noqa: E402
from roboveil.pii import PIIEngine  # noqa: E402
from roboveil.speech import SpeechVeil  # noqa: E402
from roboveil.stt import make_stt  # noqa: E402


def load_utterances(path: Path) -> list[dict]:
    return json.loads(path.read_text())


def main(argv=None) -> int:
    p = argparse.ArgumentParser()
    p.add_argument("--utterances", type=Path, default=ROOT / "data" / "utterances.json")
    p.add_argument("--out", type=Path, default=ROOT / "outputs" / "speech")
    p.add_argument("--stt", default="scripted", help="scripted, vosk, faster-whisper, or whisper.cpp")
    p.add_argument("--audio", type=Path, help="optional wav to transcribe with --stt")
    p.add_argument("--backend", default="mock", help="cloud backend: mock (default) or openai")
    args = p.parse_args(argv)

    args.out.mkdir(parents=True, exist_ok=True)
    log = ChainLog(args.out / "roboveil_log.jsonl")
    cloud = CloudAdapter(backend=args.backend, mock_dir=str(args.out / "cloud"))
    pii = PIIEngine(use_presidio=False)
    rows = []

    if args.audio:
        import wave
        import numpy as np

        stt = make_stt(args.stt)
        with wave.open(str(args.audio), "rb") as w:
            sr = w.getframerate()
            ch = w.getnchannels()
            pcm = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16)
            audio = pcm.astype(np.float32) / 32768.0
            if ch > 1:
                audio = audio.reshape(-1, ch)
        veil = SpeechVeil(pii_engine=pii, stt=stt, cloud=cloud, log=log)
        result = veil.process_audio(audio, sample_rate=sr, send=True)
        rows.append({
            "id": args.audio.name,
            "source_text": result["source_text"],
            "cloud_text": result["cloud_text"],
            "counts": result["counts"],
            "cloud_answer": (result["cloud_response"] or {}).get("answer"),
        })
    else:
        veil = SpeechVeil(pii_engine=pii, stt=make_stt("scripted"), cloud=cloud, log=log)
        for item in load_utterances(args.utterances):
            result = veil.process_text(item["text"], send=True)
            rows.append({
                "id": item["id"],
                "source_text": result["source_text"],
                "cloud_text": result["cloud_text"],
                "counts": result["counts"],
                "expected_cloud_text": item.get("expected_cloud_text"),
                "match_expected": (
                    result["cloud_text"] == item["expected_cloud_text"]
                    if item.get("expected_cloud_text") is not None else None
                ),
                "cloud_answer": (result["cloud_response"] or {}).get("answer"),
            })

    out_json = args.out / "speech_demo.json"
    out_json.write_text(json.dumps(rows, indent=2))
    ok, msgs = verify(log.path, args.out / "cloud" / "cloud_inbox.jsonl")
    print(f"wrote {out_json}")
    for r in rows:
        print(f"- {r['id']}")
        print(f"    before: {r['source_text']}")
        print(f"    after:  {r['cloud_text']}")
    print("log:", "INTACT" if ok else "TAMPERING DETECTED")
    for m in msgs:
        print(" ", m)
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
