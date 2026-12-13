#!/usr/bin/env python3
"""Week 4: measure latency, CPU, and RAM for face blur and PII masking.

Reports only numbers measured in this run. Hardware is recorded from the host.
This is not a Raspberry Pi or Reachy Mini Wireless measurement unless you run
it on that hardware.

    python scripts/bench.py
    python scripts/bench.py --out outputs/bench.json --repeat 50
"""
from __future__ import annotations

import argparse
import json
import os
import platform
import statistics
import sys
import time
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from roboveil.log import ChainLog  # noqa: E402
from roboveil.media import PrivateMedia  # noqa: E402
from roboveil.pii import PIIEngine  # noqa: E402
from roboveil.speech import SpeechVeil  # noqa: E402
from roboveil.vision import FaceDetector, blur_region  # noqa: E402

UTTERANCE = (
    "Hi robot, this is a test. Please call 315-555-0142. "
    "I accidentally said my Social Security number, 000-12-3456. "
    "Send the refill to 123 Maple Street. My email is alex.morgan@example.com. "
    "The test card is 4111-1111-1111-1111."
)


def _timed(fn, repeat: int, warmup: int = 3):
    for _ in range(warmup):
        fn()
    times = []
    for _ in range(repeat):
        t0 = time.perf_counter()
        fn()
        times.append((time.perf_counter() - t0) * 1000)
    times.sort()
    return {
        "n": repeat,
        "mean_ms": round(statistics.fmean(times), 3),
        "median_ms": round(statistics.median(times), 3),
        "p95_ms": round(times[min(len(times) - 1, int(0.95 * (len(times) - 1)))], 3),
        "min_ms": round(times[0], 3),
        "max_ms": round(times[-1], 3),
    }


def host_info():
    info = {
        "python": platform.python_version(),
        "platform": platform.platform(),
        "processor": platform.processor() or platform.machine(),
        "cpu_count_logical": os.cpu_count(),
    }
    try:
        import psutil

        info["cpu_model"] = _cpu_model()
        vm = psutil.virtual_memory()
        info["ram_total_mib"] = round(vm.total / (1024 * 1024), 1)
        info["ram_available_mib"] = round(vm.available / (1024 * 1024), 1)
        proc = psutil.Process()
        info["process_rss_mib_start"] = round(proc.memory_info().rss / (1024 * 1024), 1)
        info["cpu_percent_start"] = proc.cpu_percent(interval=0.1)
    except Exception as e:
        info["psutil_error"] = str(e)
    return info


def _cpu_model():
    path = Path("/proc/cpuinfo")
    if path.exists():
        for line in path.read_text().splitlines():
            if line.lower().startswith("model name"):
                return line.split(":", 1)[1].strip()
    return platform.processor() or platform.machine()


class ArrayMedia:
    def __init__(self, frame):
        self._frame = frame

    def get_frame(self):
        return self._frame


def synthetic_frame(width: int, height: int, with_skin_blob: bool = True):
    """A plain generated image. Not a real photograph, not used as a face-accuracy score."""
    rng = np.random.default_rng(0)
    img = rng.integers(80, 160, size=(height, width, 3), dtype=np.uint8)
    if with_skin_blob:
        # A skin-toned ellipse so blur_region has something to cover when we inject a box.
        cx, cy = width // 2, height // 2
        cv2.ellipse(img, (cx, cy), (width // 10, height // 6), 0, 0, 360, (180, 200, 230), -1)
    return img


def main(argv=None) -> int:
    p = argparse.ArgumentParser()
    p.add_argument("--repeat", type=int, default=50)
    p.add_argument("--out", type=Path, default=ROOT / "outputs" / "bench.json")
    p.add_argument("--image", type=Path, help="optional real/synthetic photo for the vision bench")
    args = p.parse_args(argv)

    info = host_info()
    results = {"host": info, "note": "Numbers below were measured in this process. They are not Pi or lab-laptop figures."}

    # PII
    engine = PIIEngine(use_presidio=False)
    veil = SpeechVeil(pii_engine=engine)
    def run_pii():
        veil.clean_text(UTTERANCE)
    results["pii_regex"] = {
        "engine": "regex only (US_SSN, phone, email, credit card with Luhn, address-lite)",
        "utterance_chars": len(UTTERANCE),
        "sample_redacted": veil.clean_text(UTTERANCE)["cloud_text"],
        "timing": _timed(run_pii, args.repeat, warmup=10),
    }

    # Vision at a few resolutions. Detection is YuNet; blur is pixelate + Gaussian.
    resolutions = [(640, 360), (1280, 720)]
    detector = None
    try:
        detector = FaceDetector()
        results["face_detector"] = "opencv YuNet (CPU)"
    except Exception as e:
        results["face_detector"] = f"unavailable: {e}"

    vision = []
    for w, h in resolutions:
        if args.image and Path(args.image).exists():
            frame = cv2.imread(str(args.image))
            frame = cv2.resize(frame, (w, h))
            source = str(args.image)
        else:
            frame = synthetic_frame(w, h)
            source = "synthetic_noise_and_ellipse"
        n_faces = 0
        if detector is not None:
            n_faces = len(detector(frame) or [])
        log = ChainLog(ROOT / "outputs" / "bench_log.jsonl")
        media = PrivateMedia(ArrayMedia(frame), log=log, detector=detector, resolution=None, auto_detector=False)

        def run_blur():
            media.blur_frame(frame)

        entry = {
            "resolution": f"{w}x{h}",
            "source": source,
            "faces_detected_on_first_frame": n_faces,
            "timing_blur_ms": _timed(run_blur, args.repeat, warmup=3),
        }
        if detector is not None:
            def run_detect():
                detector(frame)
            entry["timing_detect_ms"] = _timed(run_detect, args.repeat, warmup=3)
        # Full get_frame path including JPEG encode and log write, on a copy of PrivateMedia
        def run_full():
            media.get_frame()
        entry["timing_get_frame_ms"] = _timed(run_full, max(5, args.repeat // 2), warmup=1)
        vision.append(entry)
    results["vision"] = vision

    try:
        import psutil

        proc = psutil.Process()
        results["host"]["process_rss_mib_end"] = round(proc.memory_info().rss / (1024 * 1024), 1)
        results["host"]["cpu_percent_end"] = proc.cpu_percent(interval=0.2)
    except Exception:
        pass

    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(results, indent=2))
    print(json.dumps(results, indent=2))
    print(f"wrote {args.out}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
