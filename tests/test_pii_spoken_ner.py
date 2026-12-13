import importlib.util

import pytest

from roboveil.pii import PIIEngine, spoken_number_runs

RULES = PIIEngine(use_presidio=False, use_ner=False)
HAS_SPACY_MODEL = importlib.util.find_spec("en_core_web_sm") is not None


def labels(engine, text):
    return {(text[s:e], t) for s, e, t, _ in engine.analyze(text)}


def types(engine, text):
    return {t for _, _, t, _ in engine.analyze(text)}


def test_spoken_number_runs_digits():
    runs = spoken_number_runs("call three one five, five five five, oh one four two now")
    assert runs and runs[0][2] == "3155550142"


def test_double_and_triple():
    runs = spoken_number_runs("six oh seven five five five double two three four")
    assert runs[0][2] == "6075552234"
    runs = spoken_number_runs("triple five one two three four five six seven")
    assert runs[0][2] == "5551234567"


def test_spoken_ssn_with_context():
    text = "my social security number is zero zero zero one two three four five six"
    assert ("zero zero zero one two three four five six", "US_SSN") in labels(RULES, text)
    assert "zero" not in RULES.redact(text, RULES.analyze(text))


def test_spoken_phone_and_toll_free():
    assert "PHONE_NUMBER" in types(RULES, "you can reach me at five five five one two three four five six seven")
    text = "its one eight hundred five five five oh one nine nine"
    spans = RULES.analyze(text)
    assert any(t == "PHONE_NUMBER" and text[s:e].startswith("one eight hundred") for s, e, t, _ in spans)


def test_spoken_card_luhn():
    text = "card is four one one one one one one one one one one one one one one one"
    assert "CREDIT_CARD" in types(RULES, text)


def test_last_four_with_context():
    assert "US_SSN" in types(RULES, "the last four of my social are six seven eight nine")
    assert "CREDIT_CARD" in types(RULES, "my debit card ends in four four four four")


def test_spoken_emails():
    for text in ["my email is john dot doe at syr dot edu",
                 "send it to maria underscore g at example dot com",
                 "contact kwame.mensah at example.com"]:
        assert "EMAIL_ADDRESS" in types(RULES, text), text
    assert "EMAIL_ADDRESS" not in types(RULES, "the website is example dot com")


def test_spoken_address_and_dob():
    assert "US_ADDRESS" in types(RULES, "my address is four twenty two elm avenue apartment three")
    assert "US_ADDRESS" in types(RULES, "mail it to PO box 1234")
    assert "DATE_OF_BIRTH" in types(RULES, "i was born on march fourteenth nineteen ninety")
    assert "DATE_OF_BIRTH" not in types(RULES, "the meeting is on march fourteenth")


def test_contextual_fallback_without_spacy():
    text = "my name is maria gonzalez and i work at general electric. i live in toronto"
    got = labels(RULES, text)
    assert ("maria gonzalez", "PERSON") in got
    assert ("general electric", "ORGANIZATION") in got
    assert ("toronto", "LOCATION") in got
    assert RULES.ner_backend == "contextual-rules"


def test_hard_negatives_rules():
    for text in ["the iphone 15 pro costs 999 dollars", "meet in room 204 at 3 pm", "we won 21 to 14 last night",
                 "set a timer for five minutes", "what time does the lab open tomorrow"]:
        assert RULES.analyze(text) == [], text


def test_missing_spacy_model_never_crashes(monkeypatch):
    import roboveil.pii as pii

    monkeypatch.setattr(pii, "_NLP", None)
    monkeypatch.setattr(pii, "_NLP_TRIED", True)
    eng = pii.PIIEngine(use_presidio=False, use_ner=True)
    assert eng.nlp is None and eng.ner_backend == "contextual-rules"
    assert "PERSON" in types(eng, "my name is tom baker")


@pytest.mark.skipif(not HAS_SPACY_MODEL, reason="spaCy en_core_web_sm not installed")
def test_spacy_ner_entities():
    eng = PIIEngine(use_presidio=False, use_ner="auto")
    assert eng.ner_backend.startswith("spacy")
    got = types(eng, "Contact Lisa Wong at Microsoft in Toronto.")
    assert {"PERSON", "ORGANIZATION", "LOCATION"} <= got
