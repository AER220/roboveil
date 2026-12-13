"""Adversarial PII eval for RoboVeil (spoken numbers, NER, messy ASR text, hard negatives).

    python scripts/eval_pii_adversarial.py
    python scripts/eval_pii_adversarial.py --data data/pii_adversarial_testset.json --out results

Writes results/pii_adversarial_eval.json and results/pii_adversarial_eval.md.
Every number in those files is measured by this script on the machine that ran it.

Scoring (span level):
  * Redaction-level: a gold span counts as caught if any predicted span overlaps it,
    whatever the label. This is what matters for leakage. "Full coverage" also
    requires every letter and digit of the gold span to be inside a prediction.
  * Typed: the predicted label must also equal the gold label.
  * Precision: a predicted span is a true positive if it overlaps a gold span
    (typed: with the same label). HEALTH predictions are excluded from scoring
    (the set has no health annotations) and counted separately.
"""
from __future__ import annotations

import argparse
import json
import os
import platform
import statistics
import sys
import time
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from roboveil.pii import PIIEngine  # noqa: E402

IGNORED_PRED = {"HEALTH"}


def _ov(a0, a1, b0, b1):
    return a0 < b1 and b0 < a1


def _pct(values, q):
    if not values:
        return None
    v = sorted(values)
    k = (len(v) - 1) * q
    f = int(k)
    c = min(f + 1, len(v) - 1)
    return v[f] + (v[c] - v[f]) * (k - f)


def _prf(tp_p, n_pred, tp_g, n_gold):
    p = tp_p / n_pred if n_pred else 1.0
    r = tp_g / n_gold if n_gold else 1.0
    f = 2 * p * r / (p + r) if (p + r) else 0.0
    return round(p, 4), round(r, 4), round(f, 4)


def evaluate(items, engine, repeats=3):
    for it in items:  # warm-up
        engine.analyze(it["text"])
    lat = []
    preds = {}
    for _ in range(repeats):
        for it in items:
            t0 = time.perf_counter()
            out = engine.analyze(it["text"])
            lat.append((time.perf_counter() - t0) * 1000.0)
            preds[it["id"]] = out

    n_gold = n_pred = 0
    g_hit = g_hit_typed = g_full = 0
    p_hit = p_hit_typed = 0
    ignored = Counter()
    per_type = defaultdict(lambda: {"support": 0, "caught_any_label": 0, "caught_typed": 0, "fully_covered": 0})
    fp_by_label = Counter()
    misses, partials, mislabels, fps = [], [], [], []
    neg_items = neg_items_flagged = 0

    for it in items:
        text = it["text"]
        pr = [p for p in preds[it["id"]] if p[2] not in IGNORED_PRED]
        for p in preds[it["id"]]:
            if p[2] in IGNORED_PRED:
                ignored[p[2]] += 1
        gold = it["spans"]
        if not gold:
            neg_items += 1
            if pr:
                neg_items_flagged += 1
        n_gold += len(gold)
        n_pred += len(pr)
        for g in gold:
            pt = per_type[g["type"]]
            pt["support"] += 1
            over = [p for p in pr if _ov(p[0], p[1], g["start"], g["end"])]
            if over:
                g_hit += 1
                pt["caught_any_label"] += 1
                covered = set()
                for p in over:
                    covered.update(range(p[0], p[1]))
                need = {i for i in range(g["start"], g["end"]) if text[i].isalnum()}
                if need <= covered:
                    g_full += 1
                    pt["fully_covered"] += 1
                else:
                    partials.append({"id": it["id"], "text": text, "gold_type": g["type"], "gold": g["text"],
                                     "covered": [text[p[0]:p[1]] for p in over],
                                     "uncovered_chars": len(need - covered)})
                if any(p[2] == g["type"] for p in over):
                    g_hit_typed += 1
                    pt["caught_typed"] += 1
                else:
                    mislabels.append({"id": it["id"], "gold_type": g["type"], "gold": g["text"],
                                      "predicted": [p[2] for p in over]})
            else:
                misses.append({"id": it["id"], "text": text, "gold_type": g["type"], "gold": g["text"],
                               "predicted": [[text[p[0]:p[1]], p[2]] for p in pr]})
        for p in pr:
            over = [g for g in gold if _ov(p[0], p[1], g["start"], g["end"])]
            if over:
                p_hit += 1
                if any(g["type"] == p[2] for g in over):
                    p_hit_typed += 1
            else:
                fp_by_label[p[2]] += 1
                fps.append({"id": it["id"], "text": text, "predicted_type": p[2], "predicted": text[p[0]:p[1]],
                            "hard_negative": not gold})

    P, R, F = _prf(p_hit, n_pred, g_hit, n_gold)
    Pt, Rt, Ft = _prf(p_hit_typed, n_pred, g_hit_typed, n_gold)
    per = {}
    for k, v in sorted(per_type.items()):
        v = dict(v)
        v["recall_any_label"] = round(v["caught_any_label"] / v["support"], 4)
        v["recall_typed"] = round(v["caught_typed"] / v["support"], 4)
        v["full_coverage_rate"] = round(v["fully_covered"] / v["support"], 4)
        per[k] = v
    return {
        "ner_backend": engine.ner_backend,
        "n_items": len(items),
        "n_gold_spans": n_gold,
        "n_predicted_spans_scored": n_pred,
        "redaction_level": {"precision": P, "recall": R, "f1": F, "true_positive_predictions": p_hit,
                             "false_positive_predictions": n_pred - p_hit, "gold_caught": g_hit,
                             "gold_missed": n_gold - g_hit, "gold_fully_covered": g_full,
                             "full_coverage_recall": round(g_full / n_gold, 4) if n_gold else 1.0},
        "typed": {"precision": Pt, "recall": Rt, "f1": Ft},
        "per_entity": per,
        "false_positives_by_predicted_label": dict(fp_by_label),
        "hard_negatives": {"items": neg_items, "items_with_any_false_positive": neg_items_flagged},
        "ignored_predictions": dict(ignored),
        "latency_ms": {"p50": round(_pct(lat, 0.5), 3), "p95": round(_pct(lat, 0.95), 3),
                       "mean": round(statistics.mean(lat), 3), "max": round(max(lat), 3),
                       "n_calls": len(lat), "repeats": repeats},
        "failures": {"missed": misses, "partial_coverage": partials, "label_mismatch": mislabels,
                     "false_positives": fps},
    }


def host_info():
    info = {"platform": platform.platform(), "python": platform.python_version(),
            "machine": platform.machine(), "cpu_count": os.cpu_count()}
    try:
        import spacy

        info["spacy"] = spacy.__version__
    except Exception:
        info["spacy"] = None
    return info


def to_markdown(report):
    L = []
    L.append("# RoboVeil adversarial PII eval")
    L.append("")
    L.append(f"Run: {report['run_at_utc']} (UTC). Host: {report['host']['platform']}, Python {report['host']['python']}, "
             f"{report['host']['cpu_count']} CPUs, spaCy {report['host']['spacy']}.")
    L.append(f"Data: {report['data']} ({report['n_items']} items, {report['n_gold_spans']} gold spans, "
             f"{report['n_hard_negatives']} hard negatives with no PII).")
    L.append("")
    L.append("Honesty notes: the test set was written by the same developer who wrote the detectors, so it is not a "
             "held-out benchmark. All values are fictional. Text is typed to look like speech-to-text output; it was "
             "not produced by a real microphone and ASR model. Treat these numbers as a regression baseline, not as a "
             "field accuracy claim.")
    L.append("")
    L.append("## Headline")
    L.append("")
    L.append("| Config | NER backend | Precision | Recall | F1 | Full-coverage recall | Typed P / R / F1 | p50 ms | p95 ms |")
    L.append("|---|---|---|---|---|---|---|---|---|")
    for name, r in report["configs"].items():
        rl, ty, la = r["redaction_level"], r["typed"], r["latency_ms"]
        L.append(f"| {name} | {r['ner_backend']} | {rl['precision']:.3f} | {rl['recall']:.3f} | {rl['f1']:.3f} | "
                 f"{rl['full_coverage_recall']:.3f} | {ty['precision']:.3f} / {ty['recall']:.3f} / {ty['f1']:.3f} | "
                 f"{la['p50']:.2f} | {la['p95']:.2f} |")
    L.append("")
    L.append("Redaction-level means any label counts (what matters for leakage). Typed means the label must match too. "
             "Full-coverage recall counts a gold span only if every letter and digit of it was masked.")
    fr = report.get("first_run")
    if fr:
        L.append("")
        L.append("### First run, before any fixes")
        L.append("")
        L.append(f"The detectors were run once on this set before any changes ({fr['run_at_utc']} UTC). After reading the "
                 "failures, three general fixes were made (phone numbers in parentheses, spoken toll-free 'eight hundred', "
                 "and ignoring spaCy entities that are only cue words such as 'SSN' or 'zip code'), and full coverage was "
                 "changed to ignore punctuation. Because those fixes were made after seeing this set, the final numbers above "
                 "are optimistic for this set. First-run numbers (old coverage rule, which also counted punctuation):")
        L.append("")
        L.append("| Config | Precision | Recall | F1 | Full-coverage recall | p50 ms | p95 ms |")
        L.append("|---|---|---|---|---|---|---|")
        for name, r in fr["configs"].items():
            rl, la = r["redaction_level"], r["latency_ms"]
            L.append(f"| {name} | {rl['precision']:.3f} | {rl['recall']:.3f} | {rl['f1']:.3f} | "
                     f"{rl['full_coverage_recall']:.3f} | {la['p50']:.2f} | {la['p95']:.2f} |")
    for name, r in report["configs"].items():
        rl = r["redaction_level"]
        L.append("")
        L.append(f"## {name}")
        L.append("")
        L.append(f"- Gold spans caught: {rl['gold_caught']} of {report['n_gold_spans']} (missed {rl['gold_missed']}); "
                 f"fully covered: {rl['gold_fully_covered']}.")
        L.append(f"- Predicted spans scored: {r['n_predicted_spans_scored']}; false positives: {rl['false_positive_predictions']} "
                 f"(by label: {r['false_positives_by_predicted_label'] or 'none'}).")
        hn = r["hard_negatives"]
        L.append(f"- Hard negatives: {hn['items_with_any_false_positive']} of {hn['items']} items had at least one false positive.")
        if r["ignored_predictions"]:
            L.append(f"- Ignored (not scored) predictions: {r['ignored_predictions']}.")
        L.append("")
        L.append("| Entity | Support | Caught (any label) | Caught (typed) | Fully covered |")
        L.append("|---|---|---|---|---|")
        for k, v in r["per_entity"].items():
            L.append(f"| {k} | {v['support']} | {v['caught_any_label']} ({v['recall_any_label']:.2f}) | "
                     f"{v['caught_typed']} ({v['recall_typed']:.2f}) | {v['fully_covered']} ({v['full_coverage_rate']:.2f}) |")
        fl = r["failures"]
        L.append("")
        L.append(f"### Failure modes ({name})")
        L.append("")
        L.append(f"Missed gold spans ({len(fl['missed'])}):")
        L.append("")
        for m in fl["missed"] or []:
            L.append(f"- [{m['id']}] {m['gold_type']}: \"{m['gold']}\" in \"{m['text']}\"")
        if not fl["missed"]:
            L.append("- none")
        L.append("")
        L.append(f"Partially covered gold spans ({len(fl['partial_coverage'])}):")
        L.append("")
        for m in fl["partial_coverage"] or []:
            L.append(f"- [{m['id']}] {m['gold_type']}: gold \"{m['gold']}\", masked {m['covered']}, "
                     f"{m['uncovered_chars']} characters left visible")
        if not fl["partial_coverage"]:
            L.append("- none")
        L.append("")
        L.append(f"False positives ({len(fl['false_positives'])}):")
        L.append("")
        for m in fl["false_positives"] or []:
            tag = " (hard negative)" if m["hard_negative"] else ""
            L.append(f"- [{m['id']}]{tag} flagged \"{m['predicted']}\" as {m['predicted_type']} in \"{m['text']}\"")
        if not fl["false_positives"]:
            L.append("- none")
        L.append("")
        L.append(f"Caught but labeled differently ({len(fl['label_mismatch'])}):")
        L.append("")
        for m in fl["label_mismatch"] or []:
            L.append(f"- [{m['id']}] gold {m['gold_type']} \"{m['gold']}\" predicted {m['predicted']}")
        if not fl["label_mismatch"]:
            L.append("- none")
    L.append("")
    return "\n".join(L)


def main(argv=None):
    ap = argparse.ArgumentParser()
    ap.add_argument("--data", default=str(ROOT / "data" / "pii_adversarial_testset.json"))
    ap.add_argument("--out", default=str(ROOT / "results"))
    ap.add_argument("--repeats", type=int, default=3)
    ap.add_argument("--first-run", default=str(ROOT / "results" / "pii_adversarial_eval_first_run.json"),
                    help="optional earlier report to show as the first, pre-fix run")
    a = ap.parse_args(argv)
    items = json.loads(Path(a.data).read_text())
    configs = {
        "default (spaCy NER if installed + rules)": PIIEngine(use_presidio=False, use_ner="auto"),
        "rules only (no spaCy model)": PIIEngine(use_presidio=False, use_ner=False),
    }
    report = {
        "run_at_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "host": host_info(),
        "data": str(Path(a.data).relative_to(ROOT)) if Path(a.data).resolve().is_relative_to(ROOT) else a.data,
        "n_items": len(items),
        "n_gold_spans": sum(len(i["spans"]) for i in items),
        "n_hard_negatives": sum(1 for i in items if not i["spans"]),
        "scoring": __doc__.split("Scoring (span level):")[1].strip(),
        "configs": {name: evaluate(items, eng, a.repeats) for name, eng in configs.items()},
    }
    fr_path = Path(a.first_run) if a.first_run else None
    if fr_path and fr_path.exists():
        fr = json.loads(fr_path.read_text())
        report["first_run"] = {"run_at_utc": fr["run_at_utc"], "source": str(fr_path.name),
                               "configs": {k: {"redaction_level": v["redaction_level"], "typed": v["typed"],
                                               "latency_ms": v["latency_ms"]} for k, v in fr["configs"].items()}}
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    (out / "pii_adversarial_eval.json").write_text(json.dumps(report, indent=1, ensure_ascii=False) + "\n")
    (out / "pii_adversarial_eval.md").write_text(to_markdown(report))
    for name, r in report["configs"].items():
        rl, la = r["redaction_level"], r["latency_ms"]
        print(f"{name}: P={rl['precision']:.3f} R={rl['recall']:.3f} F1={rl['f1']:.3f} "
              f"full={rl['full_coverage_recall']:.3f} p50={la['p50']:.2f}ms p95={la['p95']:.2f}ms "
              f"missed={rl['gold_missed']} fp={rl['false_positive_predictions']}")
    print(f"wrote {out / 'pii_adversarial_eval.json'} and {out / 'pii_adversarial_eval.md'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
