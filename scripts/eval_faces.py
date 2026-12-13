#!/usr/bin/env python3
"""Week 4: face-blur evaluation on synthetic or permissive-license stills.

Default fixtures in data/faces/ are synthetic (no real people). If YuNet
misses a drawn or generated face, this script still reports that honestly
and measures the blur path on annotated boxes.

    python scripts/eval_faces.py
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from roboveil.vision import FaceDetector, blur_region  # noqa: E402


def iou(a, b) -> float:
    ax1, ay1 = a[0] + a[2], a[1] + a[3]
    bx1, by1 = b[0] + b[2], b[1] + b[3]
    ix = max(0, min(ax1, bx1) - max(a[0], b[0]))
    iy = max(0, min(ay1, by1) - max(a[1], b[1]))
    inter = ix * iy
    union = a[2] * a[3] + b[2] * b[3] - inter + 1e-6
    return inter / union


def region_changed(raw, blurred, box, pad=0.3) -> bool:
    h, w = raw.shape[:2]
    x, y, bw, bh = [int(v) for v in box[:4]]
    px, py = int(bw * pad), int(bh * pad)
    x0, y0 = max(0, x - px), max(0, y - py)
    x1, y1 = min(w, x + bw + px), min(h, y + bh + py)
    if x1 <= x0 or y1 <= y0:
        return False
    return not np.array_equal(raw[y0:y1, x0:x1], blurred[y0:y1, x0:x1])


def main(argv=None) -> int:
    p = argparse.ArgumentParser()
    p.add_argument("--manifest", type=Path, default=ROOT / "data" / "faces" / "manifest.json")
    p.add_argument("--out", type=Path, default=ROOT / "outputs" / "eval_faces.json")
    p.add_argument("--iou", type=float, default=0.3)
    args = p.parse_args(argv)

    manifest = json.loads(args.manifest.read_text())
    try:
        detector = FaceDetector()
        det_status = "ok"
    except Exception as e:
        detector = None
        det_status = f"unavailable: {e}"

    rows = []
    tp = fp = fn = 0
    blur_ok = 0
    blur_n = 0
    for item in manifest["images"]:
        path = ROOT / item["path"]
        img = cv2.imread(str(path))
        if img is None:
            rows.append({"id": item["id"], "error": f"could not read {path}"})
            continue
        gold = [tuple(b) for b in item.get("boxes", [])]
        pred = []
        if detector is not None:
            pred = [tuple(int(v) for v in b[:4]) + (float(b[4]) if len(b) > 4 else 0.0,) for b in detector(img)]
        used = set()
        hits = 0
        for pr in pred:
            best_i, best = None, 0.0
            for i, g in enumerate(gold):
                if i in used:
                    continue
                v = iou(pr[:4], g)
                if v > best:
                    best, best_i = v, i
            if best_i is not None and best >= args.iou:
                used.add(best_i)
                hits += 1
            else:
                fp += 1
        tp += hits
        fn += len(gold) - hits

        # Blur using gold boxes (and also using detections when present).
        blurred_gold = img.copy()
        for g in gold:
            blur_region(blurred_gold, g, pad=0.3, blocks=6)
            blur_n += 1
            if region_changed(img, blurred_gold, g):
                blur_ok += 1
        out_path = args.out.parent / "faces" / f"{item['id']}_blurred.jpg"
        out_path.parent.mkdir(parents=True, exist_ok=True)
        if gold or pred:
            cv2.imwrite(str(out_path), blurred_gold)
        rows.append({
            "id": item["id"],
            "path": item["path"],
            "license": item.get("license", ""),
            "n_gold": len(gold),
            "n_pred": len(pred),
            "hits_at_iou": hits,
            "predicted_boxes": [list(map(float, pr)) for pr in pred],
            "blurred_preview": str(out_path) if (gold or pred) else None,
        })

    prec = tp / (tp + fp) if (tp + fp) else None
    rec = tp / (tp + fn) if (tp + fn) else None
    report = {
        "detector": det_status,
        "iou_threshold": args.iou,
        "detection": {
            "tp": tp, "fp": fp, "fn": fn,
            "precision": None if prec is None else round(prec, 4),
            "recall": None if rec is None else round(rec, 4),
        },
        "blur_on_gold_boxes": {
            "regions": blur_n,
            "changed": blur_ok,
            "note": "Counts how often blur_region altered pixels inside each labeled box.",
        },
        "images": rows,
        "fixture_note": manifest.get("note", ""),
    }
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(report, indent=2))
    print(f"detector: {det_status}")
    print(f"detection  tp={tp} fp={fp} fn={fn}  P={prec} R={rec}")
    print(f"blur on gold boxes: {blur_ok}/{blur_n} regions changed")
    print(f"wrote {args.out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
