import json

from roboveil.cloud import CloudAdapter
from roboveil.log import ChainLog
from roboveil.receipt import build_receipt, render_receipt_html, write_receipt
from roboveil.speech import SpeechVeil


def _session(tmp_path):
    log = ChainLog(tmp_path / "log.jsonl")
    cloud = CloudAdapter(backend="mock", mock_dir=str(tmp_path / "cloud"))
    veil = SpeechVeil(cloud=cloud, log=log)
    veil.process_text("my name is maria gonzalez and my number is 315-555-0142", send=True)
    veil.process_text("I take metformin for diabetes.", send=True)
    log.append("frame_batch", {"frames": 20, "frames_with_faces": 7, "faces": 8}, {"face": "blur"}, None, False)
    return log, cloud


def test_receipt_contents(tmp_path):
    log, cloud = _session(tmp_path)
    r = build_receipt(log.path, cloud.inspector.records(), cloud_inbox=tmp_path / "cloud" / "cloud_inbox.jsonl",
                      session_id="s1")
    assert r["chain"]["verify_log_ok"] is True and r["chain"]["verify_log_status"] == "PASS"
    assert r["chain"]["chain_root_sha256"] == json.loads(log.path.read_text().splitlines()[-1])["hash"]
    assert r["outbound"]["raw_media_bytes_sent"] == 0 and r["outbound"]["zero_raw_media_verified"]
    assert r["outbound"]["destination_hosts"] == ["roboveil-mock-cloud"]
    assert r["outbound"]["payload_hashes_matched_in_log"] == r["outbound"]["calls_sent"] == 1
    assert r["speech_text"]["redacted_entities_by_type"]["PHONE_NUMBER"] == 1
    assert r["vision"] == {"frames_processed": 20, "frames_with_faces_blurred": 7, "faces_blurred": 8, "pii_text_boxes_blurred": 0, "raw_frames_sent": 0}
    assert r["storage"]["raw_pii_values_stored_in_log"] == 0
    assert "helps meet privacy and IRB requirements" in r["disclaimer"]
    dump = json.dumps(r)
    assert "maria" not in dump and "315-555-0142" not in dump and "metformin" not in dump


def test_receipt_html_one_page_and_no_dashes(tmp_path):
    log, cloud = _session(tmp_path)
    r = build_receipt(log.path, cloud.inspector.records(), session_id="s2")
    page = render_receipt_html(r)
    assert "Print / Save PDF" in page and "@page" in page
    assert "\u2014" not in page and "\u2013" not in page
    assert "automatic legal or IRB compliance" in page
    hp, jp = write_receipt(r, tmp_path / "out")
    assert hp.exists() and json.loads(jp.read_text())["session_id"] == "s2"


def test_receipt_detects_tampering(tmp_path):
    log, cloud = _session(tmp_path)
    lines = log.path.read_text().splitlines()
    e = json.loads(lines[0])
    e["detected"]["counts"] = {}
    lines[0] = json.dumps(e, sort_keys=True)
    log.path.write_text("\n".join(lines) + "\n")
    r = build_receipt(log.path, cloud.inspector.records(), session_id="s3")
    assert r["chain"]["verify_log_ok"] is False and r["chain"]["verify_log_status"] == "FAIL"
    assert "FAIL" in render_receipt_html(r)
