# Measurements from the build machine

Recorded on Monday, 23 November 2026, America/New_York, on an 8-core Intel Xeon (about 15.6 GiB RAM), Python 3.12.16, OpenCV 5.0.0, reachy-mini 1.15.0, MuJoCo 3.3.0. These are not Raspberry Pi or lab-laptop numbers. Nothing here was invented.

## Tests

`python -m pytest`: 27 passed (SDK mocked; no daemon, no microphone, no Vosk or Whisper).

## PII (`scripts/eval_pii.py`, regex only, 18 labeled items)

Overall precision 1.000, recall 1.000, F1 1.000 (tp=18, fp=0, fn=0) on `data/pii_testset.json`. This is a small fixture set, not a claim about real speech.

## Faces (`scripts/eval_faces.py`, YuNet)

One synthetic portrait (no real people) plus a generated empty sketch. Detection: tp=1, fp=0, fn=0 at IoU 0.3. `blur_region` changed pixels in the 1 gold box. Side-by-side still: `results/side_by_side.jpg`.

## Latency (`scripts/bench.py`, n=50, same synthetic still)

- PII regex on a 223-character utterance: median 0.313 ms (mean 0.314, p95 0.343).
- 640x360 detect median 4.980 ms; blur median 5.377 ms; full `get_frame` (detect, blur, JPEG, log) median 5.669 ms (n=25).
- 1280x720 detect median 16.742 ms; blur median 18.606 ms; full `get_frame` median 19.948 ms (n=25).
- Process RSS at end of the bench: 139.3 MiB.

## Simulator

`reachy-mini-daemon --sim --headless` started. HTTP API at http://127.0.0.1:8000/docs returned 200. `scripts/sim_smoke.py` connected after falling back to `media_backend=no_media` and reported `head_move: ok`.

Not verified on this box: a live simulator camera frame and microphone capture. The daemon logged `Failed to create webrtcsink element. Is the GStreamer webrtc rust plugin installed?` and the media server did not start, so `get_frame()` returned None and no audio samples arrived. Face blur was verified on still images, not on a MuJoCo frame. Vosk and whisper.cpp were not installed or timed. The optional OpenAI-compatible path was not sent a real request.

Raw JSON: `bench.json`, `eval_pii.json`, `eval_faces.json`, `speech_demo.json`, `smoke_notes.txt`.
