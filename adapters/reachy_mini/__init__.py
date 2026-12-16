"""Adapter #1: Reachy Mini (MuJoCo simulator now, a real robot when a daemon is running).

Capture lives in ``capture.py``. Redaction, the hash-chained log, the payload
inspector, and the Privacy / IRB receipt stay in Layer 1 (``roboveil/``).

    python -m adapters.reachy_mini --mock
    python -m adapters.reachy_mini

A ROS 2 adapter is planned next. It is not in this package.
"""
