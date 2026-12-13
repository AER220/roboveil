#!/usr/bin/env python3
"""Week 4: precision and recall of PII masking on a small labeled set.

    python scripts/eval_pii.py
    python scripts/eval_pii.py --out outputs/eval_pii.json
"""
from __future__ import annotations

import argparse
import json
import sys
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from roboveil.pii import PIIEngine  # noqa: E402


def overlap_frac(a, b) -> float:
    inter = max(0, min(a[1], b[1]) - max(a[0], b[0]))
    denom = max(a[1] - a[0], b[1] - b[0], 1)
    return inter / denom


def match_spans(gold, pred, min_overlap=0.5):
    """Greedy match by entity type and character overlap. Returns tp, fp, fn, pairs."""
    used = set()
    pairs = []
    tp = fp = 0
    for p in pred:
        hit = None
        best = 0.0
        for i, g in enumerate(gold):
            if i in used or g["type"] != p[2]:
                continue
            frac = overlap_frac((p[0], p[1]), (g["start"], g["end"]))
            if frac >= min_overlap and frac > best:
                best = frac
                hit = i
        if hit is None:
            fp += 1
        else:
            used.add(hit)
            tp += 1
            pairs.append((gold[hit], p))
    fn = len(gold) - len(used)
    return tp, fp, fn, pairs


def prf(tp, fp, fn):
    prec = tp / (tp + fp) if (tp + fp) else 1.0
    rec = tp / (tp + fn) if (tp + fn) else 1.0
    f1 = (2 * prec * rec / (prec + rec)) if (prec + rec) else 0.0
    return {"precision": round(prec, 4), "recall": round(rec, 4), "f1": round(f1, 4),
            "tp": tp, "fp": fp, "fn": fn}


def main(argv=None) -> int:
    p = argparse.ArgumentParser()
    p.add_argument("--set", type=Path, default=ROOT / "data" / "pii_testset.json")
    p.add_argument("--out", type=Path, default=ROOT / "outputs" / "eval_pii.json")
    p.add_argument("--presidio", action="store_true", help="enable Presidio if installed")
    args = p.parse_args(argv)

    items = json.loads(args.set.read_text())
    engine = PIIEngine(use_presidio=args.presidio)
    per_type = defaultdict(lambda: {"tp": 0, "fp": 0, "fn": 0})
    tp = fp = fn = 0
    rows = []
    for item in items:
        pred = engine.analyze(item["text"])
        t_tp, t_fp, t_fn, _pairs = match_spans(item["spans"], pred)
        tp += t_tp
        fp += t_fp
        fn += t_fn
        # Per-type tallies
        gold_by = defaultdict(list)
        for s in item["spans"]:
            gold_by[s["type"]].append(s)
        pred_by = defaultdict(list)
        for s in pred:
            pred_by[s[2]].append(s)
        types = set(gold_by) | set(pred_by)
        type_scores = {}
        for t in sorted(types):
            a, b, c, _ = match_spans(gold_by[t], pred_by[t])
            per_type[t]["tp"] += a
            per_type[t]["fp"] += b
            per_type[t]["fn"] += c
            type_scores[t] = prf(a, b, c)
        redacted = engine.redact(item["text"], pred)
        rows.append({
            "id": item["id"],
            "tp": t_tp, "fp": t_fp, "fn": t_fn,
            "predicted": [{"start": s, "end": e, "type": t, "score": sc} for s, e, t, sc in pred],
            "redacted": redacted,
            "per_type": type_scores,
        })

    overall = prf(tp, fp, fn)
    by_type = {t: prf(v["tp"], v["fp"], v["fn"]) for t, v in sorted(per_type.items())}
    report = {
        "engine": "presidio+regex" if engine.presidio is not None else "regex only",
        "n_items": len(items),
        "overall": overall,
        "by_type": by_type,
        "items": rows,
    }
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(report, indent=2))
    print(f"engine: {report['engine']}")
    print(f"items:  {len(items)}")
    print(f"overall precision={overall['precision']:.3f} recall={overall['recall']:.3f} f1={overall['f1']:.3f}  tp={tp} fp={fp} fn={fn}")
    for t, s in by_type.items():
        print(f"  {t:16} P={s['precision']:.3f} R={s['recall']:.3f} F1={s['f1']:.3f}  tp={s['tp']} fp={s['fp']} fn={s['fn']}")
    print(f"wrote {args.out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
