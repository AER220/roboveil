"""One-page Privacy / IRB receipt for a RoboVeil session (Layer 1).

Reads a session's hash-chained log (roboveil/log.py) and the outbound payload
inspector records (roboveil/inspector.py) and produces:
  * a structured JSON receipt, and
  * a self-contained, printable one-page HTML receipt.

The receipt holds counts, categories, hashes, and hosts only. It never holds a
raw transcript, a raw PII value, or a raw frame.

RoboVeil is a technical safeguard that helps meet privacy and IRB requirements.
A receipt is not legal advice, not an approved IRB protocol, and not proof of
automatic legal or IRB compliance.
"""
from __future__ import annotations

import html
import json
import platform
import time
import uuid
from collections import Counter
from pathlib import Path

from roboveil import __version__
from roboveil.inspector import load_records
from roboveil.log import GENESIS, canonical, sha256_bytes, verify

DISCLAIMER = (
    "RoboVeil is a technical safeguard that helps meet privacy and IRB requirements. "
    "This receipt is not legal advice, not an approved IRB protocol, and not automatic legal or IRB compliance. "
    "Detectors can miss faces and personal details; see the measured eval results for known failure modes."
)
RAW_KEYS = {"text", "source_text", "transcript", "raw_text", "cloud_text", "image", "frame", "pixels", "audio"}
MEDIA_MARKERS = ("data:image/", "data:audio/", "/9j/4", "iVBORw0KGgo", "UklGR")


def _read_log(path: Path):
    if not path.exists():
        return []
    return [json.loads(l) for l in path.read_text().splitlines() if l.strip()]


def _walk_keys(obj, found: set):
    if isinstance(obj, dict):
        for k, v in obj.items():
            if k in RAW_KEYS:
                found.add(k)
            _walk_keys(v, found)
    elif isinstance(obj, list):
        for v in obj:
            _walk_keys(v, found)


def build_receipt(log_path, inspector_records=None, inspector_path=None, cloud_inbox=None,
                  session_id: str | None = None, device: str | None = None,
                  cloud_backend: str | None = None) -> dict:
    log_path = Path(log_path)
    entries = _read_log(log_path)
    if inspector_records is None:
        inspector_records = load_records(inspector_path) if inspector_path else []
    ok, msgs = verify(log_path, cloud_inbox, cloud_backend=cloud_backend) if log_path.exists() else (False, [f"log not found: {log_path}"])

    entity_counts = Counter()
    actions = Counter()
    utterances = sent_utts = kept_local_sentences = 0
    frames = frames_with_faces = faces = pii_text_boxes = 0
    log_payload_hashes = set()
    for e in entries:
        det = e.get("detected") or {}
        if e.get("payload_sha256"):
            log_payload_hashes.add(e["payload_sha256"])
        if e.get("event", "").startswith("text_"):
            utterances += 1
            sent_utts += 1 if e.get("sent_to_cloud") else 0
            kept_local_sentences += int(det.get("n_kept_local", 0) or 0)
            for k, v in (det.get("counts") or {}).items():
                entity_counts[k] += int(v)
            for k, v in (e.get("actions") or {}).items():
                actions[f"{k}:{v}"] += 1
        elif e.get("event") == "frame_outbound":
            frames += 1
            n = int(det.get("faces", 0) or 0)
            faces += n
            frames_with_faces += 1 if n else 0
            pii_text_boxes += int(det.get("pii_text_boxes", 0) or 0)
        elif e.get("event") == "frame_batch":
            frames += int(det.get("frames", 0) or 0)
            frames_with_faces += int(det.get("frames_with_faces", 0) or 0)
            faces += int(det.get("faces", 0) or 0)
            pii_text_boxes += int(det.get("pii_text_boxes", 0) or 0)

    raw_keys_found: set = set()
    _walk_keys(entries, raw_keys_found)
    log_text = log_path.read_text() if log_path.exists() else ""
    media_in_log = [m for m in MEDIA_MARKERS if m in log_text]

    sent = [r for r in inspector_records if r.get("status") in {"sent", "sending"}]
    blocked = [r for r in inspector_records if r.get("status") == "blocked"]
    hosts = sorted({r.get("destination_host", "") for r in sent})
    raw_media_total = sum(int(r.get("raw_media_bytes_sent", 0) or 0) for r in sent)
    processed_media = sum(int(r.get("processed_media_bytes_sent", 0) or 0) for r in sent)
    unmatched = [r["seq"] for r in sent if r.get("payload_sha256") not in log_payload_hashes]

    started = entries[0]["ts"] if entries else None
    ended = entries[-1]["ts"] if entries else None
    receipt = {
        "receipt_version": 1,
        "roboveil_version": __version__,
        "session_id": session_id or uuid.uuid4().hex[:12],
        "generated_at_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "device": device or platform.node() or "local device",
        "session_start_utc": started,
        "session_end_utc": ended,
        "outbound": {
            "calls_sent": len(sent),
            "calls_blocked": len(blocked),
            "destination_hosts": hosts,
            "body_bytes_sent": sum(int(r.get("body_bytes", 0) or 0) for r in sent),
            "raw_media_bytes_sent": raw_media_total,
            "processed_media_bytes_sent": processed_media,
            "zero_raw_media_verified": raw_media_total == 0,
            "raw_media_check": "every outbound body scanned for image, audio, and video signatures and base64 data-URI markers",
            "payload_hashes_matched_in_log": len(sent) - len(unmatched),
            "payload_hashes_unmatched": unmatched,
        },
        "speech_text": {
            "utterances_processed": utterances,
            "utterances_sent_to_cloud": sent_utts,
            "sentences_kept_local": kept_local_sentences,
            "redacted_entities_by_type": dict(sorted(entity_counts.items())),
            "redacted_entities_total": sum(entity_counts.values()),
            "policy_actions": dict(sorted(actions.items())),
        },
        "vision": {
            "frames_processed": frames,
            "frames_with_faces_blurred": frames_with_faces,
            "faces_blurred": faces,
            "pii_text_boxes_blurred": pii_text_boxes,
            "raw_frames_sent": 0 if raw_media_total == 0 else None,
        },
        "storage": {
            "raw_pii_values_stored_in_log": 0 if not raw_keys_found else None,
            "raw_frames_stored_in_log": 0 if not media_in_log else None,
            "raw_fields_found": sorted(raw_keys_found),
            "media_markers_found": media_in_log,
            "note": "The log stores counts, categories, actions, and SHA-256 hashes only. Raw camera frames, "
                    "raw audio, and raw transcripts stay in RAM on this device.",
        },
        "chain": {
            "log_file": log_path.name,
            "entries": len(entries),
            "genesis": GENESIS,
            "chain_root_sha256": entries[-1]["hash"] if entries else GENESIS,
            "chain_root_note": "hash of the latest log entry; it commits to every earlier entry",
            "verify_log_ok": bool(ok),
            "verify_log_status": "PASS" if ok else "FAIL",
            "verify_log_messages": msgs,
        },
        "disclaimer": DISCLAIMER,
    }
    receipt["receipt_sha256"] = sha256_bytes(canonical(receipt))
    return receipt


def _row(k, v):
    return f"<tr><th>{html.escape(str(k))}</th><td>{v}</td></tr>"


def _code(v):
    return f"<code>{html.escape(str(v))}</code>"


def render_receipt_html(r: dict) -> str:
    o, s, v, st, c = r["outbound"], r["speech_text"], r["vision"], r["storage"], r["chain"]
    ok = c["verify_log_ok"]
    badge = ('<span class="badge pass">Chain verified: PASS</span>' if ok
             else '<span class="badge fail">Chain verified: FAIL</span>')
    zero = ('<span class="badge pass">0 raw media bytes sent</span>' if o["zero_raw_media_verified"]
            else f'<span class="badge fail">{o["raw_media_bytes_sent"]} raw media bytes sent</span>')
    ents = ", ".join(f"{html.escape(k)}: {n}" for k, n in s["redacted_entities_by_type"].items()) or "none detected"
    hosts = ", ".join(_code(h) for h in o["destination_hosts"]) or "none (nothing was sent)"
    stored_raw = "0" if st["raw_pii_values_stored_in_log"] == 0 else "CHECK: raw fields found " + html.escape(str(st["raw_fields_found"]))
    stored_frames = "0" if st["raw_frames_stored_in_log"] == 0 else "CHECK: media markers found"
    match = f'{o["payload_hashes_matched_in_log"]} of {o["calls_sent"]}'
    return f"""<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<title>RoboVeil Privacy / IRB Receipt {html.escape(r['session_id'])}</title>
<style>
@page {{ size: letter; margin: 0.5in; }}
* {{ box-sizing: border-box; }}
body {{ font-family: -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; color: #1a1a1a; margin: 0; background: #f3f4f6; }}
.page {{ max-width: 7.5in; margin: 16px auto; background: #fff; padding: 0.45in 0.5in; border: 1px solid #ddd; }}
h1 {{ font-size: 19px; margin: 0 0 2px; }}
.sub {{ color: #555; font-size: 11.5px; margin-bottom: 10px; }}
h2 {{ font-size: 12.5px; text-transform: uppercase; letter-spacing: .04em; color: #374151; margin: 12px 0 4px; border-bottom: 1px solid #e5e7eb; padding-bottom: 2px; }}
table {{ width: 100%; border-collapse: collapse; font-size: 11.5px; }}
th {{ text-align: left; font-weight: 600; width: 38%; padding: 2.5px 6px 2.5px 0; vertical-align: top; color: #374151; }}
td {{ padding: 2.5px 0; vertical-align: top; word-break: break-all; }}
code {{ font-family: ui-monospace, Menlo, Consolas, monospace; font-size: 10.5px; }}
.badges {{ margin: 6px 0 4px; }}
.badge {{ display: inline-block; font-size: 11px; font-weight: 700; padding: 3px 8px; border-radius: 10px; margin-right: 6px; }}
.pass {{ background: #dcfce7; color: #166534; border: 1px solid #86efac; }}
.fail {{ background: #fee2e2; color: #991b1b; border: 1px solid #fca5a5; }}
.disc {{ margin-top: 12px; font-size: 10.5px; color: #374151; background: #f9fafb; border: 1px solid #e5e7eb; padding: 7px 9px; border-radius: 4px; }}
.foot {{ margin-top: 8px; font-size: 9.5px; color: #6b7280; }}
.btn {{ font-size: 12px; padding: 6px 12px; border: 1px solid #2563eb; background: #2563eb; color: #fff; border-radius: 4px; cursor: pointer; }}
.toolbar {{ max-width: 7.5in; margin: 12px auto 0; text-align: right; }}
@media print {{ body {{ background: #fff; }} .page {{ border: 0; margin: 0; padding: 0; max-width: none; }} .toolbar {{ display: none; }} }}
</style></head>
<body>
<div class="toolbar"><button class="btn" onclick="window.print()">Print / Save PDF</button></div>
<div class="page">
<h1>RoboVeil Privacy / IRB Session Receipt</h1>
<div class="sub">Session {_code(r['session_id'])} &middot; device {html.escape(str(r['device']))} &middot; RoboVeil {html.escape(r['roboveil_version'])} &middot; generated {html.escape(r['generated_at_utc'])} UTC</div>
<div class="badges">{badge}{zero}</div>
<h2>Session</h2>
<table>
{_row("Start (UTC)", html.escape(str(r['session_start_utc'])))}
{_row("End (UTC)", html.escape(str(r['session_end_utc'])))}
{_row("Destination host(s)", hosts)}
{_row("Outbound calls", f"{o['calls_sent']} sent, {o['calls_blocked']} blocked by the raw-media check")}
</table>
<h2>Proof of zero raw media</h2>
<table>
{_row("Raw media bytes transmitted", f"<b>{o['raw_media_bytes_sent']}</b>")}
{_row("Face-blurred media bytes transmitted", o['processed_media_bytes_sent'])}
{_row("Text body bytes transmitted", o['body_bytes_sent'])}
{_row("How it was checked", html.escape(o['raw_media_check']))}
{_row("Outbound payload hashes found in log", match)}
</table>
<h2>What was redacted</h2>
<table>
{_row("Utterances processed / sent", f"{s['utterances_processed']} / {s['utterances_sent_to_cloud']}")}
{_row("Sentences kept local (not sent)", s['sentences_kept_local'])}
{_row("Entities redacted or kept local, by type", ents)}
{_row("Frames processed", v['frames_processed'])}
{_row("Frames with faces blurred", f"{v['frames_with_faces_blurred']} ({v['faces_blurred']} face detections blurred)")}
{_row("On-camera PII text boxes covered", v['pii_text_boxes_blurred'])}
{_row("Raw PII values stored", stored_raw)}
{_row("Raw frames stored", stored_frames)}
</table>
<h2>Tamper-evident log</h2>
<table>
{_row("Log entries", c['entries'])}
{_row("SHA-256 chain root", _code(c['chain_root_sha256']))}
{_row("verify_log result", f"<b>{c['verify_log_status']}</b> ({html.escape('; '.join(c['verify_log_messages'][:2]))})")}
{_row("Receipt SHA-256", _code(r['receipt_sha256']))}
</table>
<div class="disc"><b>Scope.</b> {html.escape(r['disclaimer'])}</div>
<div class="foot">Free, open-source software (Apache 2.0). The chain root is the hash of the latest log entry and commits to every earlier entry. Re-check any time with: python verify_log.py {html.escape(c['log_file'])}</div>
</div>
</body></html>
"""


def write_receipt(receipt: dict, outdir) -> tuple[Path, Path]:
    outdir = Path(outdir)
    outdir.mkdir(parents=True, exist_ok=True)
    jp = outdir / f"receipt_{receipt['session_id']}.json"
    hp = outdir / f"receipt_{receipt['session_id']}.html"
    jp.write_text(json.dumps(receipt, indent=2, sort_keys=True) + "\n")
    hp.write_text(render_receipt_html(receipt))
    return hp, jp
