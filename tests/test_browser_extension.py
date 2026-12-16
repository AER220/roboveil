"""Browser adapter: core placeholder output, loopback bridge, and the JS fallback."""
import json
import shutil
import subprocess
import urllib.error
import urllib.request
import zipfile
from pathlib import Path

import pytest

from adapters.browser_extension.bridge import main, origin_allowed, start_server
from roboveil.placeholders import ENTITY_LABELS, redact_with_temps

ROOT = Path(__file__).resolve().parent.parent
EXT = ROOT / "adapters" / "browser_extension"
UNPACKED = EXT / "extension"
SAMPLE = "My name is Jane Doe, email jane@example.com, call 315-555-0100, I live at 12 Main St"
RAW_BITS = ("Jane Doe", "jane@example.com", "315-555-0100", "12 Main St")


@pytest.fixture()
def bridge(tmp_path):
    httpd, state = start_server("127.0.0.1", 0, tmp_path)
    base = f"http://127.0.0.1:{httpd.server_address[1]}"
    yield base, state
    httpd.shutdown()
    httpd.server_close()


def _request(url, payload=None, origin=None):
    data = None if payload is None else json.dumps(payload).encode()
    headers = {}
    if payload is not None:
        headers["Content-Type"] = "application/json"
    if origin:
        headers["Origin"] = origin
    req = urllib.request.Request(url, data=data, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            body = resp.read()
            return resp.status, dict(resp.headers), body
    except urllib.error.HTTPError as exc:
        return exc.code, dict(exc.headers), exc.read()


def test_placeholder_markers_hide_the_sample():
    result = redact_with_temps(SAMPLE)
    blob = json.dumps(result)
    for bit in RAW_BITS:
        assert bit not in blob
    found = {SAMPLE[item["start"]:item["end"]]: item["label"] for item in result["items"]}
    assert found["Jane Doe"] == "NAME"
    assert found["jane@example.com"] == "EMAIL"
    assert found["315-555-0100"] == "PHONE"
    assert found["12 Main St"] == "ADDRESS"
    assert result["counts"]["PERSON"] == 1
    assert result["counts"]["EMAIL_ADDRESS"] == 1


def test_js_labels_match_the_core():
    text = (UNPACKED / "redact.js").read_text()
    # Built-in chips use a shorter label for a few core types. The entity key stays.
    specific = {
        "PERSON": "Person",
        "EMAIL_ADDRESS": "Email",
        "PHONE_NUMBER": "Phone",
        "US_ADDRESS": "Address",
        "LOCATION": "Place",
        "ORGANIZATION": "Org",
        "US_SSN": "SSN",
        "CREDIT_CARD": "Card",
        "ACCOUNT_NUMBER": "Bank",
        "HEALTH": "Health",
    }
    for entity, label in ENTITY_LABELS.items():
        expected = specific.get(entity, label)
        assert f'{entity}: "{expected}"' in text or f'{entity}: "{label}"' in text


def test_bridge_redact_event_and_receipt_keep_raw_values_out(bridge):
    base, state = bridge
    status, _headers, body = _request(base + "/health")
    assert status == 200
    health = json.loads(body)
    assert health["mode"] == "core" and health["bind"] == "127.0.0.1"

    status, _headers, body = _request(base + "/api/redact", {"texts": [SAMPLE]})
    assert status == 200
    payload = json.loads(body)
    assert payload["mode"] == "core"
    for bit in RAW_BITS:
        assert bit not in body.decode()
    counts = payload["results"][0]["counts"]
    assert counts["PERSON"] >= 1 and counts["EMAIL_ADDRESS"] >= 1
    assert counts["PHONE_NUMBER"] >= 1 and counts["US_ADDRESS"] >= 1

    status, _headers, body = _request(base + "/api/event", {
        "counts": counts,
        "host": "127.0.0.1:8787",
        "mode": "core",
    })
    assert status == 200 and json.loads(body)["logged"] is True
    log_text = state.log.path.read_text()
    for bit in RAW_BITS:
        assert bit not in log_text
    assert "PERSON" in log_text and "text_browser" in log_text

    status, _headers, body = _request(base + "/api/receipt")
    receipt = json.loads(body)
    assert receipt["verify_log_status"] == "PASS"
    assert receipt["redacted_entities_total"] >= 4
    assert "helps meet privacy and IRB requirements" in receipt["disclaimer"]
    assert "not automatic legal or IRB compliance" in receipt["disclaimer"]
    for bit in RAW_BITS:
        assert bit not in body.decode()
    assert receipt["entries"][0]["counts"]["EMAIL_ADDRESS"] >= 1


def test_bridge_rejects_raw_fields_and_foreign_origins(bridge):
    base, state = bridge
    before = state.log.path.read_text()
    status, _headers, body = _request(base + "/api/event", {
        "counts": {"PERSON": 1},
        "text": "Jane Doe",
        "host": "chatgpt.com",
        "mode": "core",
    })
    assert status == 400
    assert "Jane Doe" not in state.log.path.read_text()
    assert state.log.path.read_text() == before
    for extra in (
        {"items": [{"placeholder": "[NAME_1]", "entityType": "PERSON", "value": "Jane Doe"}]},
        {"outgoing": "My name is Jane Doe"},
        {"value": "Jane Doe"},
    ):
        payload = {"counts": {"PERSON": 1}, "host": "chatgpt.com", "mode": "core"}
        payload.update(extra)
        status, _headers, _body = _request(base + "/api/event", payload)
        assert status == 400
        assert "Jane Doe" not in state.log.path.read_text()

    status, headers, _body = _request(
        base + "/api/redact",
        {"texts": ["hello"]},
        origin="https://evil.example",
    )
    assert status == 403
    assert "access-control-allow-origin" not in {k.lower() for k in headers}

    status, headers, _body = _request(base + "/health", origin="chrome-extension://abcdefghijklmnop")
    assert status == 200
    assert headers.get("Access-Control-Allow-Origin") == "chrome-extension://abcdefghijklmnop"
    assert headers.get("Access-Control-Allow-Private-Network") == "true"


def test_demo_page_is_served(bridge):
    base, _state = bridge

    class NoRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, req, fp, code, msg, headers, newurl):
            raise urllib.error.HTTPError(req.full_url, code, msg, headers, fp)

    opener = urllib.request.build_opener(NoRedirect)
    try:
        opener.open(base + "/demo", timeout=10)
        raise AssertionError("expected a redirect")
    except urllib.error.HTTPError as exc:
        assert exc.code == 302
        assert exc.headers.get("Location") == "/demo/"
    status, _headers, body = _request(base + "/demo/")
    html = body.decode()
    assert status == 200
    assert 'data-roboveil-demo="1"' in html
    assert "Jane Doe" in html
    assert "\u2014" not in html and "\u2013" not in html
    status, _headers, css = _request(base + "/demo/demo.css")
    assert status == 200 and b"columns" in css


def test_public_bind_is_refused():
    with pytest.raises(SystemExit):
        main(["--host", "0.0.0.0", "--port", "9"])


def test_origin_allow_list():
    assert origin_allowed(None)
    assert origin_allowed("https://chatgpt.com")
    assert origin_allowed("https://claude.ai")
    assert origin_allowed("http://127.0.0.1:8787")
    assert not origin_allowed("https://evil.example")
    assert not origin_allowed("http://chatgpt.com")


def test_unpacked_folder_has_no_reserved_names():
    """Chrome refuses Load unpacked when any file or folder name starts with '_'."""
    assert (UNPACKED / "manifest.json").is_file()
    bad = [str(p.relative_to(UNPACKED)) for p in UNPACKED.rglob("*") if p.name.startswith("_")]
    assert bad == [], bad


def test_release_packages_have_no_underscore_names(tmp_path, monkeypatch):
    from adapters.browser_extension.pack import build

    monkeypatch.setattr("adapters.browser_extension.pack.OUT", tmp_path)
    chrome, firefox = build()
    for path in (chrome, firefox):
        with zipfile.ZipFile(path) as archive:
            names = archive.namelist()
        assert "manifest.json" in names
        assert "background.js" in names
        assert not any(part.startswith("_") for name in names for part in name.split("/"))
        manifest = json.loads(zipfile.ZipFile(path).read("manifest.json"))
    assert manifest["manifest_version"] == 3
    assert manifest["background"]["service_worker"] == "background.js"
    assert manifest["browser_specific_settings"]["gecko"]["id"] == "roboveil@roboveil.addon"


def test_js_redact_and_unmask():
    node = shutil.which("node")
    if node is None:
        pytest.skip("node is not installed")
    for name in ("redact.test.js", "composer.test.js", "secrets.test.js", "names.test.js", "ids.test.js", "custom.test.js", "standin.test.js", "copy.test.js", "book.test.js", "hints.test.js", "adversarial.test.js", "screen.test.js", "storage.test.js"):
        proc = subprocess.run(
            [node, "--test", str(EXT / name)],
            cwd=EXT,
            capture_output=True,
            text=True,
            check=False,
        )
        assert proc.returncode == 0, name + "\n" + proc.stdout + proc.stderr
