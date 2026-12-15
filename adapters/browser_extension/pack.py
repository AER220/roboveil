"""Build the browser packages.

    python adapters/browser_extension/pack.py

Writes two files under adapters/browser_extension/release/:

  roboveil-chromium.zip   Chrome, Edge, Brave, and Comet (Load unpacked)
  roboveil-firefox.xpi    Firefox (Load Temporary Add-on)

The archives contain only the extension folder. Python files stay out,
so no name in the package starts with an underscore.
"""
from __future__ import annotations

import json
import shutil
import struct
import zipfile
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent
EXT = ROOT / "extension"
OUT = ROOT / "release"
INCLUDE = {".js", ".html", ".css", ".json", ".png"}


def _chunk(tag: bytes, data: bytes) -> bytes:
    return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)


def _rounded(x: int, y: int, size: int, radius: int) -> bool:
    if radius <= x < size - radius or radius <= y < size - radius:
        return True
    cx = radius if x < size / 2 else size - radius - 1
    cy = radius if y < size / 2 else size - radius - 1
    return (x - cx) ** 2 + (y - cy) ** 2 <= radius * radius


def _png(size: int) -> bytes:
    """Navy rounded-square icon with a white shield. No third-party library."""
    raw = bytearray()
    radius = max(2, size // 5)
    for y in range(size):
        raw.append(0)
        for x in range(size):
            if not _rounded(x, y, size, radius):
                raw.extend((0, 0, 0, 0))
                continue
            nx = (x + 0.5) / size
            ny = (y + 0.5) / size
            half = 0.16 if ny >= 0.62 else 0.16 + (0.62 - ny) * 0.22
            if 0.18 < ny < 0.84 and abs(nx - 0.5) < half * ((0.84 - ny) / 0.22 if ny > 0.62 else 1):
                raw.extend((255, 255, 255, 255))
            else:
                raw.extend((12, 20, 36, 255))
    return b"\x89PNG\r\n\x1a\n" + _chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0)) + _chunk(
        b"IDAT", zlib.compress(bytes(raw), 9)
    ) + _chunk(b"IEND", b"")


def write_icons() -> None:
    for size in (16, 48, 128):
        (EXT / f"icon{size}.png").write_bytes(_png(size))


def write_bundles() -> None:
    def cat(names: list[str]) -> str:
        parts = []
        for name in names:
            parts.append("/* " + name + " */\n" + (EXT / name).read_text())
        return "\n".join(parts) + "\n"

    (EXT / "page_bundle.js").write_text(cat(["names.js", "redact.js", "composer.js", "page_hook.js"]))
    (EXT / "ext_bundle.js").write_text(cat(["names.js", "api.js", "redact.js", "hints.js", "standin.js", "book.js", "composer.js", "widget.js", "content.js"]))


def build() -> tuple[Path, Path]:
    write_icons()
    write_bundles()
    OUT.mkdir(parents=True, exist_ok=True)
    files = [p for p in EXT.rglob("*") if p.is_file() and p.suffix.lower() in INCLUDE and not p.name.startswith("_")]
    bad = [p for p in files if any(part.startswith("_") for part in p.relative_to(EXT).parts)]
    if bad:
        raise SystemExit("refusing to pack names that start with _: " + ", ".join(str(p) for p in bad))
    version = json.loads((EXT / "manifest.json").read_text())["version"]
    chrome = OUT / "roboveil-chromium.zip"
    firefox = OUT / "roboveil-firefox.xpi"
    named = (OUT / f"roboveil-{version}-chromium.zip", OUT / f"roboveil-{version}-firefox.xpi")
    for dest in (chrome, firefox):
        if dest.exists():
            dest.unlink()
        with zipfile.ZipFile(dest, "w", compression=zipfile.ZIP_DEFLATED) as archive:
            for path in files:
                archive.write(path, path.relative_to(EXT).as_posix())
    shutil.copyfile(chrome, named[0])
    shutil.copyfile(firefox, named[1])
    return chrome, firefox


def main() -> int:
    chrome, firefox = build()
    print(chrome)
    print(firefox)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
