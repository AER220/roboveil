import json

from roboveil.log import ChainLog, verify, GENESIS


def test_chain_intact(tmp_path):
    path = tmp_path / "log.jsonl"
    log = ChainLog(path)
    log.append("frame_outbound", {"faces": 1}, {"face": "blur"}, "abc", False)
    log.append("text_outbound", {"counts": {"US_SSN": 1}}, {"US_SSN": "remove"}, "def", True)
    ok, msgs = verify(path)
    assert ok, msgs
    lines = path.read_text().splitlines()
    first = json.loads(lines[0])
    assert first["prev_hash"] == GENESIS
    assert first["seq"] == 0
    second = json.loads(lines[1])
    assert second["prev_hash"] == first["hash"]


def test_detects_edit(tmp_path):
    path = tmp_path / "log.jsonl"
    log = ChainLog(path)
    log.append("a", {}, {}, "x", False)
    log.append("b", {}, {}, "y", False)
    lines = path.read_text().splitlines()
    e = json.loads(lines[0])
    e["detected"] = {"tampered": True}
    lines[0] = json.dumps(e)
    path.write_text("\n".join(lines) + "\n")
    ok, msgs = verify(path)
    assert not ok
    assert any("edited" in m or "hash" in m for m in msgs)


def test_detects_deleted_line(tmp_path):
    path = tmp_path / "log.jsonl"
    log = ChainLog(path)
    log.append("a", {}, {}, "x", False)
    log.append("b", {}, {}, "y", False)
    log.append("c", {}, {}, "z", False)
    lines = path.read_text().splitlines()
    path.write_text(lines[0] + "\n" + lines[2] + "\n")
    ok, msgs = verify(path)
    assert not ok


def test_no_raw_text_in_log(tmp_path):
    path = tmp_path / "log.jsonl"
    log = ChainLog(path)
    log.append(
        "text_outbound",
        {"counts": {"US_SSN": 1}},
        {"US_SSN": "remove"},
        "deadbeef",
        True,
        extra={"cloud_text_chars": 12},
    )
    raw = path.read_text()
    assert "000-12-3456" not in raw
    assert "Social Security" not in raw


def test_verify_wording_depends_on_backend(tmp_path):
    import json
    path = tmp_path / "log.jsonl"
    log = ChainLog(path)
    entry = log.append("text_outbound", {}, {}, "abc123", True)
    inbox = tmp_path / "inbox.jsonl"
    inbox.write_text(json.dumps({"payload_sha256": "abc123"}) + "\n")
    _, mock_msgs = verify(path, inbox, cloud_backend="mock")
    _, real_msgs = verify(path, inbox, cloud_backend="openai-compatible")
    _, none_msgs = verify(path, inbox)
    assert any("received by mock cloud" in m for m in mock_msgs)
    for msgs in (real_msgs, none_msgs):
        assert not any("mock cloud" in m for m in msgs)
        assert any("1 outbound payloads checked against the log" in m for m in msgs)

