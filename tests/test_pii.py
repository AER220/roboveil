import json
from pathlib import Path

import pytest

from roboveil.pii import PIIEngine, luhn_ok

DATA = Path(__file__).resolve().parent.parent / "data"
ENGINE = PIIEngine(use_presidio=False)


def test_luhn_known_vectors():
    assert luhn_ok("4111111111111111")
    assert luhn_ok("5555555555554444")
    assert not luhn_ok("4111111111111112")
    assert not luhn_ok("123")
    assert not luhn_ok("000123456")


def _types(text):
    return {t for _, _, t, _ in ENGINE.analyze(text)}


def test_ssn_hyphen():
    text = "I said 000-12-3456 out loud."
    spans = ENGINE.analyze(text)
    assert any(t == "US_SSN" and text[s:e] == "000-12-3456" for s, e, t, _ in spans)
    assert "<US_SSN>" in ENGINE.redact(text, spans)


def test_ssn_context_digits():
    text = "My SSN is 000123456 and I want that masked."
    spans = ENGINE.analyze(text)
    assert any(t == "US_SSN" and "000123456" in text[s:e] for s, e, t, _ in spans)


def test_phone_and_email_and_address():
    text = "Call 315-555-0142, email alex.morgan@example.com, 123 Maple Street."
    types = _types(text)
    assert "PHONE_NUMBER" in types
    assert "EMAIL_ADDRESS" in types
    assert "US_ADDRESS" in types


def test_credit_card_valid_and_invalid():
    ok = ENGINE.analyze("The test card is 4111-1111-1111-1111.")
    assert any(t == "CREDIT_CARD" for _, _, t, _ in ok)
    bad = ENGINE.analyze("Please ignore 4111-1111-1111-1112 because that checksum is wrong.")
    assert not any(t == "CREDIT_CARD" for _, _, t, _ in bad)


def test_clean_sentence_has_no_spans():
    spans = ENGINE.analyze("What time does the lab open tomorrow?")
    assert spans == []


def test_labeled_set_has_reasonable_recall():
    items = json.loads((DATA / "pii_testset.json").read_text())
    # Require every gold SSN, phone, email, and card to be found (core contract).
    required = {"US_SSN", "PHONE_NUMBER", "EMAIL_ADDRESS", "CREDIT_CARD"}
    missed = []
    for item in items:
        pred_types_spans = ENGINE.analyze(item["text"])
        for g in item["spans"]:
            if g["type"] not in required:
                continue
            if not any(
                p[2] == g["type"] and not (p[1] <= g["start"] or p[0] >= g["end"])
                for p in pred_types_spans
            ):
                missed.append((item["id"], g))
    assert missed == [], missed
