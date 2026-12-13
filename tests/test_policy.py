from roboveil.policy import load_policy, DEFAULT_POLICY


def test_default_speech_policy_covers_core_types():
    pol = load_policy()
    speech = pol["speech"]
    assert speech["US_SSN"] == "remove"
    assert speech["PHONE_NUMBER"] == "remove"
    assert speech["EMAIL_ADDRESS"] == "remove"
    assert speech["CREDIT_CARD"] == "remove"
    assert speech["HEALTH"] == "keep_local"
    assert pol["vision"]["face"] == "blur"


def test_load_policy_from_file(tmp_path):
    p = tmp_path / "policy.json"
    p.write_text('{"speech": {"US_SSN": "allow"}, "vision": {"face": "allow"}}')
    pol = load_policy(p)
    assert pol["speech"]["US_SSN"] == "allow"


def test_load_policy_none_is_a_copy():
    a = load_policy()
    a["speech"]["US_SSN"] = "allow"
    assert DEFAULT_POLICY["speech"]["US_SSN"] == "remove"
