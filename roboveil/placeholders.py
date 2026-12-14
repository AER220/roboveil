"""Build a redacted string with temporary markers for a local caller.

Layer 1. Detection stays in PIIEngine. This module does not choose the
final [NAME_1] tokens and it does not keep a placeholder-to-value map.
The browser adapter swaps each temporary marker for a token and stores
the map in browser memory. Nothing here is written to the log.
"""
from __future__ import annotations

from roboveil.pii import PIIEngine

# Short labels used in placeholders. The browser adapter has the same table.
ENTITY_LABELS = {
    "PERSON": "NAME",
    "EMAIL_ADDRESS": "EMAIL",
    "PHONE_NUMBER": "PHONE",
    "US_ADDRESS": "ADDRESS",
    "LOCATION": "PLACE",
    "ORGANIZATION": "ORG",
    "US_SSN": "ID",
    "CREDIT_CARD": "CARD",
    "ACCOUNT_NUMBER": "ID",
    "DATE_OF_BIRTH": "DOB",
    "HEALTH": "HEALTH",
}


def label_for(entity_type: str) -> str:
    return ENTITY_LABELS.get(entity_type, "ID")


def _markers(n: int, text: str) -> list[str]:
    """Private-use markers that are not part of normal chat text."""
    left, right = "\uE000", "\uE001"
    if left in text or right in text:
        left, right = "\uE002", "\uE003"
    return [f"{left}{i}{right}" for i in range(n)]


def redact_with_temps(text: str, engine: PIIEngine | None = None) -> dict:
    """Return a redacted copy plus span metadata. The raw value is not copied out.

    `redacted` uses temporary markers. `items` holds offsets into `text`,
    the entity type, the label, and the marker. Counts are entity types only.
    """
    text = text or ""
    if engine is None:
        engine = PIIEngine(use_presidio=False, use_ner="auto")
    spans = engine.analyze(text)
    markers = _markers(len(spans), text)
    items = []
    counts: dict[str, int] = {}
    for i, (start, end, entity_type, _score) in enumerate(spans):
        counts[entity_type] = counts.get(entity_type, 0) + 1
        items.append({
            "temp": markers[i],
            "start": start,
            "end": end,
            "entity_type": entity_type,
            "label": label_for(entity_type),
        })
    redacted = text
    for item, (start, end, _entity, _score) in zip(reversed(items), reversed(spans)):
        redacted = redacted[:start] + item["temp"] + redacted[end:]
    return {"redacted": redacted, "items": items, "counts": counts}
