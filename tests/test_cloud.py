import json
from pathlib import Path

import pytest

from roboveil.cloud import CloudAdapter
from roboveil.cloud_mock import MockCloud


def test_mock_backend_records_cleaned_text(tmp_path):
    cloud = CloudAdapter(backend="mock", mock_dir=str(tmp_path / "cloud"))
    rec = cloud.complete("Hello <US_SSN>, please help.")
    assert rec["backend"] == "mock"
    assert "payload_sha256" in rec
    inbox = json.loads((tmp_path / "cloud" / "cloud_inbox.jsonl").read_text().splitlines()[-1])
    assert inbox["text"] == "Hello <US_SSN>, please help."
    assert inbox["kind"] == "text"


def test_openai_backend_requires_key():
    with pytest.raises(RuntimeError, match="API key"):
        CloudAdapter(backend="openai", api_key="")


def test_mock_image_payload(tmp_path):
    mock = MockCloud(tmp_path / "cloud")
    rec = mock.receive("image", b"\xff\xd8fakejpeg", {"via": "test"})
    stored = tmp_path / "cloud" / "images" / rec["stored_as"]
    assert stored.exists()
