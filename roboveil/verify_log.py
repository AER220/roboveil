"""Check a RoboVeil log for tampering.

    python -m roboveil.verify_log
    python -m roboveil.verify_log path/to/log.jsonl [cloud_inbox.jsonl]
    python verify_log.py path/to/log.jsonl

Exit code 0 = chain intact, 1 = tampering or a cloud payload with no log entry.
"""
import sys
from pathlib import Path

from roboveil.log import verify


def main(argv=None):
    argv = list(sys.argv[1:] if argv is None else argv)
    log = argv[0] if len(argv) > 0 else "outputs/roboveil_log.jsonl"
    if len(argv) > 1:
        inbox = argv[1]
    elif len(argv) == 0:
        inbox = "outputs/cloud/cloud_inbox.jsonl"
    else:
        inbox = None
    ok, msgs = verify(log, inbox)
    for m in msgs:
        print(m)
    print("RESULT:", "INTACT" if ok else "TAMPERING DETECTED")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
