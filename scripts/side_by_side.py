#!/usr/bin/env python3
"""Week 2: show a raw frame next to the face-blurred frame and write a log entry.

Works in three modes:
  --image path.jpg     process a still image (no robot needed)
  --sim                pull one frame from a running reachy-mini-daemon
  --webcam 0           pull one frame from a local camera (optional)

    python scripts/side_by_side.py --image data/faces/synthetic_livingroom.jpg
"""
from __future__ import annotations

import argparse
import sys
from pathlib import Path

import cv2
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from roboveil.log import ChainLog, verify  # noqa: E402
from roboveil.media import PrivateMedia  # noqa: E402


class ImageMedia:
    def __init__(self, frame):
        self._frame = frame

    def get_frame(self):
        return self._frame.copy()


def compose(raw, blurred, n_faces: int):
    if raw.shape != blurred.shape:
        blurred = cv2.resize(blurred, (raw.shape[1], raw.shape[0]))
    gap = 8
    canvas = np.full((raw.shape[0] + 36, raw.shape[1] * 2 + gap, 3), 30, dtype=np.uint8)
    canvas[36:, :raw.shape[1]] = raw
    canvas[36:, raw.shape[1] + gap:] = blurred
    font = cv2.FONT_HERSHEY_SIMPLEX
    cv2.putText(canvas, "RAW (local preview only)", (8, 24), font, 0.6, (220, 220, 220), 1, cv2.LINE_AA)
    cv2.putText(canvas, f"BLURRED / outbound  faces={n_faces}", (raw.shape[1] + gap + 8, 24),
                font, 0.6, (220, 220, 220), 1, cv2.LINE_AA)
    return canvas


def main(argv=None) -> int:
    p = argparse.ArgumentParser()
    p.add_argument("--image", type=Path, help="still image to process")
    p.add_argument("--sim", action="store_true", help="grab a frame from the running daemon")
    p.add_argument("--webcam", type=int, default=None, help="OpenCV camera index")
    p.add_argument("--resolution", default="640x360", help="WxH, or 'native'")
    p.add_argument("--out", type=Path, default=ROOT / "outputs" / "side_by_side")
    p.add_argument("--display", action="store_true", help="open a window (needs a display)")
    args = p.parse_args(argv)

    resolution = None
    if args.resolution and args.resolution != "native":
        w, h = args.resolution.lower().split("x")
        resolution = (int(w), int(h))

    args.out.mkdir(parents=True, exist_ok=True)
    log = ChainLog(args.out / "roboveil_log.jsonl")

    if args.image:
        frame = cv2.imread(str(args.image))
        if frame is None:
            print(f"Could not read image: {args.image}")
            return 2
        media = ImageMedia(frame)
        source = f"image:{args.image}"
    elif args.sim:
        try:
            from reachy_mini import ReachyMini
        except ImportError:
            print('reachy-mini is not installed. pip install "reachy-mini[mujoco]"')
            return 2
        mini = ReachyMini()
        mini.__enter__()
        media = mini.media
        source = "sim"
    elif args.webcam is not None:
        cap = cv2.VideoCapture(args.webcam)
        ok, frame = cap.read()
        cap.release()
        if not ok:
            print(f"Could not read from webcam index {args.webcam}")
            return 2
        media = ImageMedia(frame)
        source = f"webcam:{args.webcam}"
    else:
        print("Pass --image, --sim, or --webcam.")
        return 2

    private = PrivateMedia(media, log=log, resolution=resolution)
    raw = private.get_raw_frame()
    if raw is None:
        print("No frame available.")
        return 1
    blurred, n_faces, _ = private.blur_frame(raw)
    # Log the outbound blurred JPEG (get_frame would grab a new raw frame).
    payload = private.encode_jpeg(blurred)
    from roboveil.log import sha256_bytes
    log.append(
        event="frame_outbound",
        detected={"faces": n_faces},
        actions={"face": "blur" if n_faces else "none"},
        payload_sha256=sha256_bytes(payload),
        sent_to_cloud=False,
        extra={"source": source, "width": int(blurred.shape[1]), "height": int(blurred.shape[0])},
    )

    panel = compose(raw, blurred, n_faces)
    raw_path = args.out / "raw.jpg"
    blur_path = args.out / "blurred.jpg"
    panel_path = args.out / "side_by_side.jpg"
    cv2.imwrite(str(raw_path), raw)
    cv2.imwrite(str(blur_path), blurred)
    cv2.imwrite(str(panel_path), panel)
    ok, msgs = verify(log.path)
    print(f"source={source} faces={n_faces}")
    print(f"wrote {panel_path}")
    print("log:", "INTACT" if ok else "TAMPERING DETECTED")
    for m in msgs:
        print(" ", m)

    if args.display:
        cv2.imshow("RoboVeil side by side", panel)
        cv2.waitKey(0)
        cv2.destroyAllWindows()

    if args.sim:
        try:
            mini.__exit__(None, None, None)
        except Exception:
            pass
    return 0


if __name__ == "__main__":
    sys.exit(main())
