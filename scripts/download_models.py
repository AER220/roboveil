#!/usr/bin/env python3
"""Download optional models. YuNet is small and is fetched automatically on first use.

    python scripts/download_models.py --yunet          # ~230 KB, face detector
    python scripts/download_models.py --vosk           # ~40 MB, default STT
    python scripts/download_models.py --yunet --vosk
"""
from __future__ import annotations

import argparse
import sys
import urllib.request
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MODELS = ROOT / "models"

YUNET_NAME = "face_detection_yunet_2023mar.onnx"
YUNET_URL = (
    "https://github.com/opencv/opencv_zoo/raw/main/models/face_detection_yunet/"
    "face_detection_yunet_2023mar.onnx"
)
VOSK_NAME = "vosk-model-small-en-us-0.15"
VOSK_URL = "https://alphacephei.com/vosk/models/vosk-model-small-en-us-0.15.zip"


def _download(url: str, dest: Path):
    dest.parent.mkdir(parents=True, exist_ok=True)
    print(f"downloading {url}")
    urllib.request.urlretrieve(url, dest)
    print(f"saved {dest} ({dest.stat().st_size} bytes)")


def main(argv=None) -> int:
    p = argparse.ArgumentParser()
    p.add_argument("--yunet", action="store_true")
    p.add_argument("--vosk", action="store_true")
    args = p.parse_args(argv)
    if not args.yunet and not args.vosk:
        p.print_help()
        print("\nNothing selected. Pass --yunet and/or --vosk.")
        return 2
    MODELS.mkdir(parents=True, exist_ok=True)
    if args.yunet:
        dest = MODELS / YUNET_NAME
        if dest.exists():
            print(f"already present: {dest}")
        else:
            _download(YUNET_URL, dest)
    if args.vosk:
        dest_dir = MODELS / VOSK_NAME
        if dest_dir.exists():
            print(f"already present: {dest_dir}")
        else:
            zpath = MODELS / f"{VOSK_NAME}.zip"
            _download(VOSK_URL, zpath)
            with zipfile.ZipFile(zpath) as zf:
                zf.extractall(MODELS)
            zpath.unlink(missing_ok=True)
            print(f"extracted {dest_dir}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
