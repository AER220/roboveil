"""Prove step: an append-only, hash-chained JSONL log.

Each line holds: seq, timestamp, event type, what was detected (categories and
counts, never raw pixels or raw text), the actions taken, the SHA-256 of the
exact payload that left the robot, the previous entry's hash, and this entry's
hash.

Editing, deleting or reordering any line breaks the chain, and verify_log
reports it. This is tamper-evident, not tamper-proof: someone with write access
can still change the file, but they cannot do it without the verifier noticing
(unless they also rewrite every later hash; anchoring the latest hash elsewhere
closes that gap).
"""
import hashlib
import json
import threading
import time
from pathlib import Path

GENESIS = "0" * 64


def sha256_bytes(b: bytes) -> str:
    return hashlib.sha256(b).hexdigest()


def canonical(obj) -> bytes:
    return json.dumps(obj, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode()


def entry_hash(entry: dict) -> str:
    body = {k: v for k, v in entry.items() if k != "hash"}
    return sha256_bytes(canonical(body))


class ChainLog:
    def __init__(self, path):
        self.path = Path(path)
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.prev = GENESIS
        self.seq = 0
        self._lock = threading.Lock()
        if self.path.exists():
            lines = [l for l in self.path.read_text().splitlines() if l.strip()]
            if lines:
                last = json.loads(lines[-1])
                self.prev = last["hash"]
                self.seq = last["seq"] + 1

    def append(self, event: str, detected: dict, actions: dict, payload_sha256: str | None,
               sent_to_cloud: bool, extra: dict | None = None) -> dict:
        with self._lock:
            return self._append(event, detected, actions, payload_sha256, sent_to_cloud, extra)

    def _append(self, event, detected, actions, payload_sha256, sent_to_cloud, extra):
        entry = {
            "seq": self.seq,
            "ts": time.strftime("%Y-%m-%dT%H:%M:%S", time.gmtime()) + f".{int(time.time()*1000)%1000:03d}Z",
            "event": event,
            "detected": detected,
            "actions": actions,
            "sent_to_cloud": sent_to_cloud,
            "payload_sha256": payload_sha256,
            "prev_hash": self.prev,
        }
        if extra:
            entry["extra"] = extra
        entry["hash"] = entry_hash(entry)
        with self.path.open("a") as f:
            f.write(json.dumps(entry, sort_keys=True) + "\n")
        self.prev = entry["hash"]
        self.seq += 1
        return entry


def verify(path, cloud_inbox=None, cloud_backend=None):
    """Return (ok, messages). If cloud_inbox (JSONL of outbound payloads) is given, also check
    every payload that left has a matching log entry.

    cloud_backend names the backend that produced the inbox (for example "mock" or
    "openai-compatible"). The words "mock cloud" are only used when it is "mock"."""
    msgs = []
    ok = True
    prev = GENESIS
    hashes = set()
    log_path = Path(path)
    if not log_path.exists():
        return False, [f"log not found: {log_path}"]
    lines = [l for l in log_path.read_text().splitlines() if l.strip()]
    for i, line in enumerate(lines):
        try:
            e = json.loads(line)
        except json.JSONDecodeError:
            msgs.append(f"line {i+1}: not valid JSON")
            ok = False
            continue
        if e.get("seq") != i:
            msgs.append(f"line {i+1}: seq is {e.get('seq')}, expected {i} (line removed or reordered)")
            ok = False
        if e.get("prev_hash") != prev:
            msgs.append(f"line {i+1}: prev_hash does not match previous entry (chain broken)")
            ok = False
        if entry_hash(e) != e.get("hash"):
            msgs.append(f"line {i+1}: content does not match its hash (entry edited)")
            ok = False
        prev = e.get("hash")
        if e.get("payload_sha256"):
            hashes.add(e["payload_sha256"])
    if cloud_inbox and Path(cloud_inbox).exists():
        n = 0
        for line in Path(cloud_inbox).read_text().splitlines():
            if not line.strip():
                continue
            rec = json.loads(line)
            n += 1
            if rec["payload_sha256"] not in hashes:
                msgs.append(f"cloud received payload {rec['payload_sha256'][:12]}... with no log entry")
                ok = False
        if cloud_backend == "mock":
            msgs.append(f"cross-check: {n} payloads received by mock cloud, all checked against the log")
        else:
            msgs.append(f"cross-check: {n} outbound payloads checked against the log")
    msgs.insert(0, f"{len(lines)} entries checked, last hash {prev[:16]}...")
    return ok, msgs
