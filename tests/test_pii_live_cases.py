"""Regression tests from real faster-whisper transcripts of Ed's Jabra 510 test."""
import pytest

from roboveil.pii import PIIEngine

LIVE = (
    "Okay, you need a social security number. So the social security number is actually going to be 3081964. "
    "Yes, thank you very much. Okay. Not that. Not that. So Emily is going to call you and send you $1,000 "
    "to the bank account, any with the zeros."
)


@pytest.fixture(params=["rules", "ner"])
def engine(request):
    e = PIIEngine(use_presidio=False, use_ner="auto" if request.param == "ner" else False)
    if request.param == "ner" and e.nlp is None:
        pytest.skip("spaCy en_core_web_sm not installed")
    return e


def test_live_whisper_transcript_redacts_number_and_name(engine):
    spans = engine.analyze(LIVE)
    out = engine.redact(LIVE, spans)
    assert "3081964" not in out
    assert "Emily" not in out
    assert "<US_SSN>" in out
    assert "<PERSON>" in out
    assert "$1,000" in out  # the amount is not personal data and must survive


@pytest.mark.parametrize("text,secret,label", [
    ("my social security number is 308196", "308196", "US_SSN"),
    ("my SSN: 123 45 678", "123 45 678", "US_SSN"),
    ("the account number is actually 12345678", "12345678", "ACCOUNT_NUMBER"),
    ("my account number is 123456", "123456", "ACCOUNT_NUMBER"),
    ("passport number is 12345678", "12345678", "ACCOUNT_NUMBER"),
    ("my driver's license is 1234567", "1234567", "ACCOUNT_NUMBER"),
    ("my card number is 4111 1111", "4111 1111", "CREDIT_CARD"),
    ("the social security number is three zero eight one nine six four", "three zero eight one nine six four", "US_SSN"),
])
def test_labeled_ids_are_redacted_even_when_digits_are_dropped(engine, text, secret, label):
    spans = engine.analyze(text)
    assert any(t == label for _, _, t, _ in spans), spans
    assert secret not in engine.redact(text, spans)


@pytest.mark.parametrize("text", [
    "The tracking number is 1234567 for your order.",
    "SKU 4455667 is back in stock.",
    "order number is 123456, thanks",
    "The part is 3081964 in the catalog.",
    "Your social security number is needed. The tracking number is 1234567.",
    "I paid $1,000 for the lab chair.",
])
def test_unlabeled_numbers_are_not_labeled_ids(engine, text):
    spans = engine.analyze(text)
    assert not any(t in {"US_SSN", "CREDIT_CARD"} for _, _, t, _ in spans), spans
    assert not any(t == "ACCOUNT_NUMBER" and text[s:e].replace(" ", "").isdigit() and len(text[s:e]) < 8
                   for s, e, t, _ in spans), spans


@pytest.mark.parametrize("text,name", [
    ("So Emily is going to call you", "Emily"),
    ("Emily is going to call you tomorrow", "Emily"),
    ("Okay Emily is coming at noon", "Emily"),
    ("Then Emily will send it over", "Emily"),
    ("I think Carlos said hello", "Carlos"),
])
def test_single_first_name_subject_is_redacted(engine, text, name):
    out = engine.redact(text, engine.analyze(text))
    assert name not in out and "<PERSON>" in out


@pytest.mark.parametrize("text", [
    "So Monday is going to be fine",
    "Everyone is going to love the demo",
    "Python is going to be great for this",
    "Google said the API is down",
    "Tomorrow will be busy",
    "Nothing is going to change",
])
def test_non_name_subjects_are_not_redacted(engine, text):
    assert "<PERSON>" not in engine.redact(text, engine.analyze(text))


# 7-digit local phone numbers ("NNN NNNN") near phone/call cues, from Ed's live PC test.
@pytest.mark.parametrize("text,secret", [
    ("Please call the number 685 9467.", "685 9467"),
    ("Call me at 555 0199 tomorrow.", "555 0199"),
    ("Please call 685-9467 after lunch.", "685-9467"),
    ("My phone is 6859467.", "6859467"),
    ("You can reach me at 685.9467.", "685.9467"),
    ("text me at 685 9467", "685 9467"),
    ("my number is 685 9467", "685 9467"),
    ("the number to call is 685 9467", "685 9467"),
])
def test_local_7_digit_phone_after_cue_is_redacted(engine, text, secret):
    spans = engine.analyze(text)
    out = engine.redact(text, spans)
    assert secret not in out, out
    assert "<PHONE_NUMBER>" in out, out


@pytest.mark.parametrize("text,number", [
    ("Order 685 9467 shipped", "685 9467"),
    ("SKU 685 9467", "685 9467"),
    ("The tracking number is 685 9467.", "685 9467"),
    ("The order number is 685 9467.", "685 9467"),
    ("call the order number 685 9467", "685 9467"),
    ("Your confirmation number is 123 4567.", "123 4567"),
    ("Tracking number 1234567", "1234567"),
    ("The serial number is 6859467", "6859467"),
    ("the number of units is 123 4567", "123 4567"),
    ("I paid 123 4567 dollars", "123 4567"),
    ("685 9467", "685 9467"),
    ("Order 685 9467, please call us", "685 9467"),
    ("call me. order 685 9467", "685 9467"),
    ("The meeting is in room 685 9467? No, room 12.", "685 9467"),
])
def test_local_7_digit_numbers_without_phone_cue_survive(engine, text, number):
    out = engine.redact(text, engine.analyze(text))
    assert number in out, out
