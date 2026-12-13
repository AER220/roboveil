"""Microphone capture and local speech-to-text for the PC adapter (Layer 2).

Microphone access uses the optional 'sounddevice' package. Audio is recorded
into RAM, transcribed locally, and discarded. It is never written to disk and
never sent to the cloud; only redacted text can leave the device.
"""
from __future__ import annotations

import numpy as np

STT_SAMPLE_RATE = 16000


def sounddevice_status() -> tuple[bool, str]:
    try:
        import sounddevice  # noqa: F401
    except ImportError as e:
        return False, f"sounddevice is not installed ({e}). Install with: pip install sounddevice"
    except OSError as e:  # the package is installed but the PortAudio library is missing
        return False, (f"sounddevice cannot load PortAudio ({e}). On Linux run: sudo apt install libportaudio2. "
                       "Windows and macOS wheels include PortAudio.")
    except Exception as e:  # pragma: no cover
        return False, f"sounddevice unavailable ({type(e).__name__}: {e})"
    return True, "ok"


def list_input_devices() -> dict:
    ok, msg = sounddevice_status()
    if not ok:
        return {"available": False, "message": msg, "devices": [], "default": None}
    import sounddevice as sd

    try:
        devs = sd.query_devices()
        default_in = sd.default.device[0] if sd.default.device else None
    except Exception as e:
        return {"available": False, "message": f"could not list devices: {e}", "devices": [], "default": None}
    out = []
    for i, d in enumerate(devs):
        if int(d.get("max_input_channels", 0)) > 0:
            name = str(d.get("name", f"device {i}"))
            out.append({"index": i, "name": name, "is_jabra": "jabra" in name.lower(),
                        "default_samplerate": float(d.get("default_samplerate", 0) or 0)})
    jabra = next((d["index"] for d in out if d["is_jabra"]), None)
    return {"available": True, "message": "ok", "devices": out, "default": default_in, "suggested": jabra if jabra is not None else default_in}


def record(seconds: float, device=None) -> tuple[np.ndarray, int]:
    """Record mono float32 audio into RAM. Returns (audio_16k, 16000)."""
    import sounddevice as sd

    seconds = max(0.5, min(float(seconds), 30.0))
    info = sd.query_devices(device, "input")
    sr = int(info.get("default_samplerate") or STT_SAMPLE_RATE)
    audio = sd.rec(int(seconds * sr), samplerate=sr, channels=1, dtype="float32", device=device)
    sd.wait()
    return resample(audio.reshape(-1), sr, STT_SAMPLE_RATE), STT_SAMPLE_RATE


def resample(audio: np.ndarray, sr_in: int, sr_out: int) -> np.ndarray:
    if sr_in == sr_out or len(audio) == 0:
        return audio.astype(np.float32)
    n_out = int(round(len(audio) * sr_out / sr_in))
    x_in = np.linspace(0.0, 1.0, num=len(audio), endpoint=False)
    x_out = np.linspace(0.0, 1.0, num=n_out, endpoint=False)
    return np.interp(x_out, x_in, audio).astype(np.float32)


def make_local_stt(name: str = "auto"):
    """Return (stt_or_None, description). Tries Vosk, then faster-whisper, for 'auto'."""
    from roboveil.stt import make_stt

    order = ["faster-whisper", "vosk"] if name in {"auto", "", None} else [name]
    errors = []
    for n in order:
        if n == "none":
            return None, "speech-to-text disabled (--stt none)"
        try:
            return make_stt(n), n
        except Exception as e:
            errors.append(f"{n}: {type(e).__name__}: {e}")
    return None, "no local STT available (" + "; ".join(errors) + "). Install vosk and run python scripts/download_models.py --vosk"
