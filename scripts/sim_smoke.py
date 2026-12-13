#!/usr/bin/env python3
"""Week 1: connect to a running Reachy Mini daemon, move the head, grab a frame, record audio.

Start the simulator first, in another terminal:

    reachy-mini-daemon --sim
    # headless (no GUI window):
    reachy-mini-daemon --sim --headless

Then:

    python scripts/sim_smoke.py
    python scripts/sim_smoke.py --out outputs/smoke --seconds 3
"""
from __future__ import annotations

import argparse
import sys
import time
import wave
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))


def write_wav(path: Path, samples: np.ndarray, sample_rate: int):
    samples = np.asarray(samples)
    if samples.ndim == 1:
        samples = samples.reshape(-1, 1)
    pcm = np.clip(samples, -1.0, 1.0)
    pcm = (pcm * 32767.0).astype(np.int16)
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as w:
        w.setnchannels(pcm.shape[1])
        w.setsampwidth(2)
        w.setframerate(int(sample_rate))
        w.writeframes(pcm.tobytes())


def save_frame(path: Path, frame) -> bool:
    import cv2

    path.parent.mkdir(parents=True, exist_ok=True)
    return bool(cv2.imwrite(str(path), frame))


def main(argv=None) -> int:
    p = argparse.ArgumentParser(description="Reachy Mini simulator smoke test")
    p.add_argument("--out", type=Path, default=ROOT / "outputs" / "smoke")
    p.add_argument("--seconds", type=float, default=3.0, help="audio capture length")
    p.add_argument("--media-backend", default="default",
                   help="SDK media backend: default, local, webrtc, or no_media")
    args = p.parse_args(argv)

    try:
        from reachy_mini import ReachyMini
        from reachy_mini.utils import create_head_pose
    except ImportError:
        print("reachy-mini is not installed. Install it with:")
        print('  pip install "reachy-mini[mujoco]"')
        print("Then start the daemon: reachy-mini-daemon --sim")
        return 2

    args.out.mkdir(parents=True, exist_ok=True)
    notes = []
    print("Connecting to Reachy Mini daemon ...")

    def _connect(backend):
        try:
            return ReachyMini(media_backend=backend)
        except TypeError:
            # Older SDKs may not accept media_backend.
            return ReachyMini()

    try:
        mini_ctx = _connect(args.media_backend)
    except Exception as e:
        if args.media_backend in {"default", "local", "webrtc"}:
            print(f"Media backend '{args.media_backend}' failed: {e}")
            print("Retrying with media_backend=no_media so head motion can still be tested.")
            notes.append(f"media_backend {args.media_backend} failed: {e}")
            try:
                mini_ctx = _connect("no_media")
                notes.append("fallback: media_backend=no_media")
            except Exception as e2:
                print("Could not connect to the Reachy Mini daemon.")
                print("Start it first: reachy-mini-daemon --sim --headless")
                print(f"Error: {e2}")
                return 1
        else:
            print("Could not connect to the Reachy Mini daemon.")
            print("Start it first: reachy-mini-daemon --sim --headless")
            print(f"Error: {e}")
            return 1

    try:
        with mini_ctx as mini:
            print("Connected.")
            print("Moving head and antennas ...")
            try:
                mini.goto_target(
                    head=create_head_pose(z=20, roll=10, mm=True, degrees=True),
                    duration=1.0,
                )
                mini.goto_target(antennas=[0.5, -0.5], duration=0.4)
                mini.goto_target(antennas=[-0.5, 0.5], duration=0.4)
                mini.goto_target(
                    head=create_head_pose(),
                    antennas=[0, 0],
                    duration=1.0,
                )
                notes.append("head_move: ok")
                print("Head move: ok")
            except Exception as e:
                notes.append(f"head_move: FAILED ({e})")
                print(f"Head move failed: {e}")

            frame_path = args.out / "frame.png"
            try:
                frame = mini.media.get_frame()
                if frame is None:
                    notes.append("frame: None (camera not available)")
                    print("Frame: daemon returned None. In sim this can happen if media failed to start.")
                else:
                    h, w = frame.shape[:2]
                    save_frame(frame_path, frame)
                    notes.append(f"frame: ok {w}x{h} saved {frame_path}")
                    print(f"Frame: {w}x{h} saved to {frame_path}")
            except Exception as e:
                notes.append(f"frame: FAILED ({e})")
                print(f"Frame failed: {e}")

            wav_path = args.out / "audio.wav"
            try:
                mini.media.start_recording()
                chunks = []
                t0 = time.time()
                empty = 0
                while time.time() - t0 < args.seconds:
                    sample = mini.media.get_audio_sample()
                    if sample is not None:
                        chunks.append(np.asarray(sample, dtype=np.float32))
                    else:
                        empty += 1
                        if empty >= 5 and not chunks:
                            break
                        time.sleep(0.02)
                try:
                    sr = int(mini.media.get_input_audio_samplerate())
                except Exception:
                    sr = 16000
                mini.media.stop_recording()
                if chunks:
                    audio = np.concatenate(chunks, axis=0)
                    write_wav(wav_path, audio, sr)
                    notes.append(f"audio: ok {audio.shape} @ {sr} Hz saved {wav_path}")
                    print(f"Audio: shape={audio.shape} sr={sr} saved to {wav_path}")
                else:
                    notes.append("audio: no samples received")
                    print("Audio: no samples received. Sim uses the host microphone; this box may have none.")
            except Exception as e:
                notes.append(f"audio: FAILED ({e})")
                print(f"Audio failed: {e}")
    except Exception as e:
        print("Could not connect to the Reachy Mini daemon.")
        print("Start it first:")
        print("  reachy-mini-daemon --sim")
        print("  reachy-mini-daemon --sim --headless")
        print(f"Error: {e}")
        return 1

    (args.out / "smoke_notes.txt").write_text("\n".join(notes) + "\n")
    print("Done. Notes written to", args.out / "smoke_notes.txt")
    return 0


if __name__ == "__main__":
    sys.exit(main())
