"""Decide step: a simple policy that maps each detected category to an action.

Actions:
  blur        - pixelate/blur the region in the image before it leaves the robot
  remove      - delete the item from the outgoing payload (replaced by a tag)
  keep_local  - do not send this request to the cloud at all; answer with a local model
  allow       - send as is
"""
import json
from pathlib import Path

DEFAULT_POLICY = {
    "vision": {
        "face": "blur",
        "text": "blur",
        "screen": "blur",
    },
    # "all" blurs every text region (fast, detection only).
    # "pii_only" reads the text locally and blurs only regions with personal data (slower).
    "text_mode": "all",
    "speech": {
        "PERSON": "remove",
        "PHONE_NUMBER": "remove",
        "EMAIL_ADDRESS": "remove",
        "US_ADDRESS": "remove",
        "LOCATION": "remove",
        "DATE_TIME": "remove",
        "ORGANIZATION": "remove",
        "HEALTH": "keep_local",
        "US_SSN": "remove",
        "CREDIT_CARD": "remove",
        "ACCOUNT_NUMBER": "remove",
        "DATE_OF_BIRTH": "remove",
    },
}


def load_policy(path=None):
    if path is None:
        return json.loads(json.dumps(DEFAULT_POLICY))
    return json.loads(Path(path).read_text())
