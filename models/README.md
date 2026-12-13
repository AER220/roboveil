# Models

## Shipped with the repo

- `face_detection_yunet_2023mar.onnx` (~230 KB), OpenCV Zoo YuNet face detector.
  License and source: https://github.com/opencv/opencv_zoo
  If the file is missing it is downloaded automatically on first `FaceDetector()` use,
  or you can run `python scripts/download_models.py --yunet`.

## Optional, not shipped (download on the machine that will run them)

### Vosk small English (default STT backend) ~40 MB

```bash
python scripts/download_models.py --vosk
```

This unpacks `models/vosk-model-small-en-us-0.15/`.
Source: https://alphacephei.com/vosk/models

Then: `pip install vosk` and `python scripts/speech_demo.py --stt vosk --audio path.wav`

### faster-whisper tiny (optional STT)

```bash
pip install faster-whisper
```

The tiny English weights are downloaded by the library on first use (about 75 MB)
into its own cache, not into this `models/` folder.

```bash
python scripts/speech_demo.py --stt faster-whisper --audio path.wav
```

### whisper.cpp (optional STT)

Install `pywhispercpp` or a `whisper-cli` build, and place a ggml model
(for example `ggml-tiny.bin`) wherever you like:

```bash
python scripts/speech_demo.py --stt whisper.cpp --audio path.wav
```

You may need to pass a model path in code (`make_stt("whisper.cpp", model_path=...)`).

Do not commit Vosk or Whisper weights. They are large and are listed in `.gitignore`.
