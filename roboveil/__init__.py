"""RoboVeil Core Privacy Gateway (Layer 1): device-agnostic blur, redaction, logging, and LLM proxy."""

__version__ = "1.0.0"

from roboveil.pii import PIIEngine
from roboveil.policy import load_policy, DEFAULT_POLICY
from roboveil.log import ChainLog, verify, sha256_bytes

__all__ = [
    "__version__",
    "PIIEngine",
    "load_policy",
    "DEFAULT_POLICY",
    "ChainLog",
    "verify",
    "sha256_bytes",
]
