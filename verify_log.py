#!/usr/bin/env python3
"""Check a RoboVeil log for tampering. See roboveil/verify_log.py."""
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from roboveil.verify_log import main  # noqa: E402

if __name__ == "__main__":
    sys.exit(main())
