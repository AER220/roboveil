"""Pluggable local speech-to-text.

Default backend is Vosk (small English model). faster-whisper and whisper.cpp
are optional. Tests and scripted demos use ScriptedSTT, which needs no model.

Audio is expected as float32 mono or (samples, channels) in the range [-1, 1].
"""
from __future__ import annotations

from pathlib import Path

import numpy as np

DEFAULT_VOSK_MODEL = "vosk-model-small-en-us-0.15"
DEFAULT_VOSK_URL = "https://alphacephei.com/vosk/models/vosk-model-small-en-us-0.15.zip"


def to_mono_float32(audio) -> np.ndarray:
    arr = np.asarray(audio, dtype=np.float32)
    if arr.ndim == 2:
        arr = arr.mean(axis=1)
    return np.clip(arr.reshape(-1), -1.0, 1.0)


def to_int16_mono(audio) -> np.ndarray:
    f = to_mono_float32(audio)
    return (f * 32767.0).astype(np.int16)


def default_models_dir() -> Path:
    return Path(__file__).resolve().parent.parent / "models"


class ScriptedSTT:
    """Return a fixed transcript. Used by tests and by speech_demo.py."""

    name = "scripted"

    def __init__(self, text: str = ""):
        self.text = text

    def transcribe(self, audio, sample_rate: int = 16000) -> str:
        return self.text


class VoskSTT:
    name = "vosk"

    def __init__(self, model_path=None, sample_rate: int = 16000):
        from vosk import KaldiRecognizer, Model, SetLogLevel

        SetLogLevel(-1)
        path = Path(model_path) if model_path else default_models_dir() / DEFAULT_VOSK_MODEL
        if not path.exists():
            raise FileNotFoundError(
                f"Vosk model not found at {path}. Download it with: "
                f"python scripts/download_models.py --vosk"
            )
        self.model = Model(str(path))
        self.sample_rate = int(sample_rate)
        self._Rec = KaldiRecognizer

    def transcribe(self, audio, sample_rate: int = 16000) -> str:
        import json

        sr = int(sample_rate or self.sample_rate)
        rec = self._Rec(self.model, sr)
        rec.SetWords(True)
        pcm = to_int16_mono(audio).tobytes()
        # Feed in chunks so Vosk can process long clips.
        step = sr * 2 * 2  # 2 seconds of int16 mono
        for i in range(0, len(pcm), step):
            rec.AcceptWaveform(pcm[i:i + step])
        final = json.loads(rec.FinalResult())
        return (final.get("text") or "").strip()


class FasterWhisperSTT:
    name = "faster-whisper"

    def __init__(self, model_size: str = "tiny", device: str = "cpu", compute_type: str = "int8"):
        from faster_whisper import WhisperModel

        self.model_size = model_size
        self.asr = WhisperModel(model_size, device=device, compute_type=compute_type)

    def transcribe(self, audio, sample_rate: int = 16000) -> str:
        wav = to_mono_float32(audio)
        segs, _info = self.asr.transcribe(wav, beam_size=1, language="en")
        return " ".join(s.text.strip() for s in segs).strip()


class WhisperCppSTT:
    """Optional whisper.cpp binding (pywhispercpp) or the whisper-cli binary."""

    name = "whisper.cpp"

    def __init__(self, model_path=None, model_name: str = "tiny"):
        self.model_path = Path(model_path) if model_path else None
        self.model_name = model_name
        self._impl = None
        try:
            from pywhispercpp.model import Model

            args = {}
            if self.model_path:
                self._impl = Model(str(self.model_path))
            else:
                self._impl = Model(self.model_name)
        except Exception as e:
            self._import_error = e
            self._impl = None

    def transcribe(self, audio, sample_rate: int = 16000) -> str:
        if self._impl is None:
            raise RuntimeError(
                "whisper.cpp backend is not available. Install pywhispercpp "
                f"or pass a working model. Last import error: {getattr(self, '_import_error', 'n/a')}"
            )
        wav = to_mono_float32(audio)
        # pywhispercpp accepts a numpy array or a file path depending on version.
        segments = self._impl.transcribe(wav)
        if isinstance(segments, str):
            return segments.strip()
        parts = []
        for s in segments:
            text = getattr(s, "text", None)
            if text is None and isinstance(s, dict):
                text = s.get("text", "")
            if text is None:
                text = str(s)
            parts.append(str(text).strip())
        return " ".join(p for p in parts if p)


def make_stt(backend: str = "vosk", **kwargs):
    """Factory. backend is one of: vosk, faster-whisper, whisper, whisper.cpp, scripted."""
    name = (backend or "vosk").lower().strip()
    if name in {"scripted", "fake", "text"}:
        return ScriptedSTT(text=kwargs.get("text", ""))
    if name in {"vosk", "vosk-small"}:
        return VoskSTT(model_path=kwargs.get("model_path"), sample_rate=kwargs.get("sample_rate", 16000))
    if name in {"faster-whisper", "whisper", "faster_whisper"}:
        return FasterWhisperSTT(
            model_size=kwargs.get("model_size", "tiny"),
            device=kwargs.get("device", "cpu"),
            compute_type=kwargs.get("compute_type", "int8"),
        )
    if name in {"whisper.cpp", "whisper_cpp", "whispercpp"}:
        return WhisperCppSTT(model_path=kwargs.get("model_path"), model_name=kwargs.get("model_name", "tiny"))
    raise ValueError(f"Unknown STT backend: {backend}")
