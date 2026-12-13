"""The 15-second LinkedIn demo script: every fake detail must be caught, rules-only and with spaCy."""
import re

import pytest

from roboveil.pii import PIIEngine
from roboveil.speech import SpeechVeil

DEMO_SCRIPT = (
    "Hi, my name is Maria Gonzalez. Call me at three one five, five five five, zero one four two. "
    "My email is maria dot gonzalez at example dot com. "
    "My social security number is one two three, four five, six seven eight nine."
)
EXPECTED = "Hi, my name is <PERSON>. Call me at <PHONE_NUMBER>. My email is <EMAIL_ADDRESS>. My social security number is <US_SSN>."

VARIANTS = [
    DEMO_SCRIPT,
    "Hi, my name is Maria Gonzalez. Call me at 315-555-0142. My email is maria.gonzalez@example.com. My social security number is 123-45-6789.",
    "Hi, my name is Maria Gonzalez. Call me at 315 555 0142. My email is maria dot gonzalez at example dot com. My social security number is 123 45 6789.",
    "Hi, my name is Maria Gonzalez. Call me at (315) 555-0142. My email is maria.gonzalez at example.com. My social security number is 123-45-6789.",
    "Hi, my name is Maria Gonzalez. Call me at 3 1 5, 5 5 5, 0 1 4 2. My email is maria dot gonzalez at example dot com. My social security number is 1 2 3, 4 5, 6 7 8 9.",
    "Hi, my name is Maria Gonzalez. Call me at 3155550142. My email is Maria.Gonzalez@example.com. My social security number is 123456789.",
    "Hi my name is Maria Gonzalez call me at three one five five five five zero one four two my email is maria dot gonzalez at example dot com my social security number is one two three four five six seven eight nine",
    "Hi, my name is Maria Gonzalez. Call me at three one five, five five five, oh one four two. My email is maria dot gonzalez at example dot com. My social security number is one two three, four five, six seven eight nine.",
]
LEAK = re.compile(r"maria|gonzalez|example|@|\bdot\b|\d{3}|\b(?:zero|oh|one|two|three|four|five|six|seven|eight|nine)\b(?:\W+(?:zero|oh|one|two|three|four|five|six|seven|eight|nine)\b){2,}", re.I)


@pytest.fixture(scope="module", params=[False, True], ids=["rules", "spacy"])
def engine(request):
    return PIIEngine(use_presidio=False, use_ner=request.param)


def test_script_is_about_15_seconds():
    assert 30 <= len(DEMO_SCRIPT.split()) <= 45


@pytest.mark.parametrize("text", VARIANTS)
def test_every_fake_detail_is_caught(engine, text):
    sv = SpeechVeil(pii_engine=engine)
    res = sv.clean_text(text)
    assert {"PERSON", "PHONE_NUMBER", "EMAIL_ADDRESS", "US_SSN"} <= set(res["counts"])
    assert not LEAK.search(res["cloud_text"]), res["cloud_text"]
    assert res["n_kept_local"] == 0


def test_demo_script_exact_output(engine):
    spans = engine.analyze(DEMO_SCRIPT)
    assert engine.redact(DEMO_SCRIPT, spans) == EXPECTED


def test_spans_are_offsets_into_the_whole_utterance():
    """The dashboard highlights source_text with these spans, so they must not be sentence-local."""
    from roboveil.speech import SpeechVeil
    from roboveil.pii import PIIEngine

    text = "Hello there. My social security number is 123-45-6789. Thanks."
    res = SpeechVeil(pii_engine=PIIEngine(use_presidio=False, use_ner=False)).clean_text(text)
    assert res["spans"], res
    covered = [text[s:e] for s, e, _, _ in res["spans"]]
    assert any("123-45-6789" in c for c in covered), covered

