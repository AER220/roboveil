"""Layer 1 (roboveil/) must stay device-agnostic: no robot, camera-capture, or microphone imports."""
import re
from pathlib import Path

CORE = Path(__file__).resolve().parent.parent / "roboveil"
FORBIDDEN_MODULES = r"(reachy_mini|sounddevice|pyaudio|soundcard|picamera2?|depthai|pyrealsense2|uvicorn|adapters)"
FORBIDDEN = [
    r"^\s*(?:import|from)\s+" + FORBIDDEN_MODULES + r"\b",
    r"^\s*import\s+.*\b" + FORBIDDEN_MODULES + r"\b",
    r"\bVideoCapture\s*\(",
    r"__import__\(\s*['\"]" + FORBIDDEN_MODULES,
    r"importlib\.import_module\(\s*['\"]" + FORBIDDEN_MODULES,
]


def test_core_has_no_hardware_imports():
    offenders = []
    for py in sorted(CORE.glob("*.py")):
        for i, line in enumerate(py.read_text().splitlines(), 1):
            for pat in FORBIDDEN:
                if re.search(pat, line):
                    offenders.append(f"{py.name}:{i}: {line.strip()}")
    assert offenders == [], offenders


def test_no_em_or_en_dashes_in_new_files():
    root = CORE.parent
    files = list(CORE.glob("*.py")) + list((root / "adapters").rglob("*.py")) + list((root / "adapters").rglob("*.html"))
    files += list((root / "adapters").rglob("*.md")) + [root / "README.md"]
    browser = root / "adapters" / "browser_extension"
    for pattern in ("*.js", "*.css", "*.json"):
        files += list(browser.rglob(pattern))
    files += [root / "results" / "pii_adversarial_eval.md"]
    files += [root / "docs" / "index.html"]
    bad = [str(f) for f in files if f.exists() and ("\u2014" in f.read_text() or "\u2013" in f.read_text())]
    assert bad == []
