import json
from pathlib import Path

from roboveil.pii import PIIEngine

DATA = Path(__file__).resolve().parent.parent / "data" / "pii_adversarial_testset.json"


def test_testset_shape():
    items = json.loads(DATA.read_text())
    assert len(items) >= 100
    assert sum(1 for i in items if not i["spans"]) >= 25  # hard negatives
    for it in items:
        for s in it["spans"]:
            assert it["text"][s["start"]:s["end"]] == s["text"]


def test_core_spoken_identifiers_caught_by_rules_alone():
    """Regression floor: spoken SSN, phone, email items in the set are caught without spaCy."""
    eng = PIIEngine(use_presidio=False, use_ner=False)
    items = [i for i in json.loads(DATA.read_text()) if i["category"] in {"spoken_ssn", "spoken_phone", "spoken_email"}]
    missed = []
    for it in items:
        preds = eng.analyze(it["text"])
        for g in it["spans"]:
            if not any(p[0] < g["end"] and g["start"] < p[1] for p in preds):
                missed.append((it["id"], g["text"]))
    assert missed == [], missed
