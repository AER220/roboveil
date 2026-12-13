"""Detect and redact personal details in text (speech transcripts or OCR text).

Layer 1 module. Everything here runs locally, in RAM, and is deterministic:
no LLM decides what is allowed or blocked. Detectors are combined with a
fail-closed union (if any detector flags a span, the span is redacted).

Detectors:
  1. Regex for written formats: US_SSN, phone, email, credit card (Luhn),
     street address, ZIP with a cue, numeric date of birth, long account numbers.
  2. Spoken-number runs from speech-to-text ("five five five one two three ...",
     "double two", "oh"), classified by length and nearby cue words
     (social security, call, card, last four, zip).
  3. Spoken emails ("john dot doe at example dot com") and spoken addresses
     ("four twenty two elm avenue apartment three").
  4. Spoken dates of birth after a cue ("born on march fourteenth nineteen ninety").
  5. Local named-entity recognition with spaCy en_core_web_sm (PERSON,
     ORGANIZATION, LOCATION) when the model is installed.
  6. A deterministic contextual fallback for names, places, and organizations
     ("my name is ...", "I live in ...", "I work at ...") that always runs, so
     the engine never crashes and still catches clear cases without spaCy.

Microsoft Presidio remains an optional extra.
"""
from __future__ import annotations

import re

HEALTH_TERMS = [
    "diabetes", "diabetic", "metformin", "insulin", "blood pressure", "hypertension",
    "cancer", "chemotherapy", "depression", "anxiety", "asthma", "hiv", "pregnant",
    "pregnancy", "prescription", "medication", "medicine", "doctor", "dementia",
    "alzheimer", "heart attack", "stroke", "therapy", "therapist", "surgery",
    "dialysis", "seizure", "epilepsy", "covid",
]

# Hyphenated Social Security numbers, including the fictional 000 area used in tests.
SSN_RE = r"\b\d{3}-\d{2}-\d{4}\b"
# Nine digits only when clearly introduced as an SSN, so bare account numbers are spared.
SSN_CONTEXT_RE = (
    r"(?i)(?:ssn|social security(?: number)?|social-security(?: number)?)"
    r"\s*(?:is|:|#)?\s*(\d{3}[ -]?\d{2}[ -]?\d{4})"
)
PHONE_RE = r"(?<![\w(])(?:\+?1[ -.]?)?(?:\(\d{3}\)|\d{3})[ -.]?\d{3}[ -.]?\d{4}\b"
EMAIL_RE = r"\b[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}\b"
ADDRESS_RE = (
    r"\b\d{1,6}\s+(?:[A-Z][a-z]+\s){1,3}"
    r"(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd|Lane|Ln|Drive|Dr|Way|Court|Ct|Place|Pl)\b"
)
ZIP_RE = r"\b\d{5}(?:-\d{4})?\b"
DOB_RE = r"\b\d{1,2}/\d{1,2}/\d{2,4}\b"
# Groups of 13 to 19 digits with optional spaces or dashes. Validated with Luhn.
CC_RE = r"\b(?:\d[ -]*?){13,19}\b"
ACCOUNT_RE = r"\b\d{8,12}\b"

# ---------------------------------------------------------------- spoken forms
DIGIT_WORDS = {
    "zero": "0", "oh": "0", "o": "0", "one": "1", "two": "2", "three": "3", "four": "4",
    "five": "5", "six": "6", "seven": "7", "eight": "8", "nine": "9",
}
MULTIPLIERS = {"double": 2, "triple": 3}
RUN_SEPARATORS = {",", "-", ".", "dash", "hyphen", "uh", "um", "er", "ah", "erm", "hmm"}
NUMBER_WORDS = (
    "zero|oh|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|"
    "fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|"
    "sixty|seventy|eighty|ninety|hundred|thousand"
)
_NW = r"(?:" + NUMBER_WORDS + r")"
_NUM = r"(?:\d{1,6}[a-z]?|" + _NW + r"(?:[\s-]+" + _NW + r"){0,5})"
STREET_SUFFIX = (
    r"(?:street|st|avenue|ave|road|rd|boulevard|blvd|lane|ln|drive|dr|way|court|ct|place|pl|"
    r"terrace|ter|circle|cir|parkway|pkwy|highway|hwy|square|sq)"
)
UNIT = r"(?:\s*,?\s*(?:apt|apartment|unit|suite|ste|#)\.?\s*(?:\d+[a-z]?|[a-z]\b|" + _NW + r"))?"
ADDRESS_LOOSE_RE = (
    r"(?i)\b" + _NUM + r"\s+(?:[a-z][a-z'.]*\s+){1,3}" + STREET_SUFFIX + r"\b\.?" + UNIT
)
PO_BOX_RE = r"(?i)\b(?:p\.?\s?o\.?\s*box|post office box)\s+(?:\d+|" + _NW + r"(?:\s+" + _NW + r"){0,5})"
ZIP_CTX_RE = r"(?i)(?:zip(?:\s*code)?|postal(?:\s*code)?)\s*(?:is|was|:|#)?\s*(\d{5}(?:-\d{4})?)"

_TLDS = r"(?:com|org|edu|net|gov|io|co|us|ca|uk|info|biz|me|ai|app|dev)"
_LOCAL = r"[a-z0-9]+(?:(?:\s+(?:dot|period|underscore|dash|hyphen)\s+|[._-])[a-z0-9]+)*"
_DOMAIN = r"[a-z0-9-]+(?:(?:\s+dot\s+|\.)[a-z0-9-]+)*(?:\s+dot\s+|\.)" + _TLDS
SPOKEN_EMAIL_RE = r"(?i)\b" + _LOCAL + r"\s+(?:at|at sign|at symbol)\s+" + _DOMAIN + r"\b"

SSN_CUE = re.compile(r"(?i)\b(?:ssn|social security|social)\b")
PHONE_CUE = re.compile(r"(?i)\b(?:call|phone|number|cell|mobile|reach|text|contact|dial)\b")
CARD_CUE = re.compile(r"(?i)\b(?:card|visa|mastercard|amex|american express|discover|credit|debit)\b")
LAST4_CUE = re.compile(r"(?i)\b(?:last four|last 4|ending in|ends in|ends with|ending with)\b")
ZIP_CUE = re.compile(r"(?i)\b(?:zip|postal)\b")

MONTHS = {
    "january", "february", "march", "april", "may", "june", "july", "august", "september",
    "october", "november", "december", "jan", "feb", "mar", "apr", "jun", "jul", "aug",
    "sep", "sept", "oct", "nov", "dec",
}
ORDINALS = {
    "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth",
    "tenth", "eleventh", "twelfth", "thirteenth", "fourteenth", "fifteenth", "sixteenth",
    "seventeenth", "eighteenth", "nineteenth", "twentieth", "thirtieth",
}
DATE_NUMBER_WORDS = set(NUMBER_WORDS.split("|"))
DATE_CONNECTORS = {"of", "the", "and", ",", "/", "-", ".", "slash", "dash", "st", "nd", "rd", "th"}
DOB_CUE_RE = re.compile(
    r"(?i)\b(?:date of birth|birth ?date|d\.?o\.?b\.?|born(?:\s+on|\s+in)?|birthday(?:'s|\s+is)?)"
    r"(?:\s+(?:is|was))?\s*:?\s*"
)

# Contextual fallback for names, places, organizations (always on, deterministic).
_RELATIONS = (
    r"wife|husband|son|daughter|mother|mom|father|dad|brother|sister|friend|boss|manager|"
    r"doctor|professor|advisor|adviser|roommate|neighbor|partner|grandma|grandmother|"
    r"grandpa|grandfather|aunt|uncle|cousin|teacher|coworker|colleague|girlfriend|boyfriend"
)
PERSON_CUES = [
    r"\bmy name is\s+", r"\bmy name's\s+", r"\bname is\s+", r"\bcall me\s+", r"\bi am called\s+",
    r"\bthis is\s+(?=\S+(?:\s+\S+)?\s+(?:from|at|calling|with|here|speaking)\b)",
    r"\b(?:my|our|his|her)\s+(?:" + _RELATIONS + r")(?:'s name is|\s+is named|\s+named|\s+is)?\s+",
    r"\b(?:dr|doctor|mr|mrs|ms|miss|mx|prof|professor)\.?\s+",
    r"\b(?:tell|ask|text|email|call|meet|meeting with|talked to|spoke with|say hi to|book for)\s+",
    r"\b[Ii]'?m\s+(?=[A-Z])", r"\b[Ii] am\s+(?=[A-Z])",
]
LOCATION_CUES = [
    r"\bi live in\s+", r"\bwe live in\s+", r"\blives in\s+", r"\bi'?m from\s+", r"\bi am from\s+",
    r"\bwe(?:'re| are) from\s+", r"\bmoved to\s+", r"\bgrew up in\s+", r"\bborn in\s+",
    r"\blocated in\s+", r"\bbased in\s+", r"\b[Nn]ear\s+(?=[A-Z])", r"\b[Ii]'?m in\s+(?=[A-Z])",
]
ORG_CUES = [
    r"\bi work at\s+", r"\bi work for\s+", r"\bwork(?:s|ed)? (?:at|for)\s+", r"\bemployed (?:at|by)\s+",
    r"\bstudent at\s+", r"\bi study at\s+", r"\bintern(?:s|ing)? at\s+", r"\bcalling from\s+",
    r"\bmy bank is\s+", r"\bbank with\s+", r"\bvolunteer (?:at|with)(?: the)?\s+",
    r"\binsurance is (?:through|with)\s+", r"\bletter from(?: the)?\s+",
]
STOPWORDS = set("""
a an the and or but so if then than that this these those to of in on at by for from with
about as into onto over under up down out off again i me my mine we us our you your he him his
she her it its they them their is am are was were be been being do does did have has had will
would can could should may might must shall not no yes ok okay um uh er ah like just really very
please thanks thank hi hello hey bye today tomorrow yesterday tonight morning afternoon evening
now later soon here there where when what who why how which all any some one two three four five
six seven eight nine ten and also too well fine good great sorry sure know think want need get
got go going went come coming call called calling tell said say says talk talked ask asked meet
meeting will be okay right left new old home work school class lab room time day week month year
appointment about it's i'm im you're we're they're he's she's that's there's let's don't can't won't
is not because while since before after during again still yet already maybe actually basically
robot reachy assistant computer phone number email address card name named everyone someone
anyone people person guy girl man woman kids kid family friend friends sick late early
dr mr mrs ms mx prof professor doctor miss sir madam lives lived live works worked studies called
wants needs said told picks pick takes has had gets loves likes thinks knows sent sends uses goes came
comes always never usually often back off over every each
""".split())
NAME_TOKEN = r"[A-Za-z][A-Za-z'\-]*"

# Labeled numeric identifiers: a sensitive label followed (within LABEL_WINDOW chars) by a
# 6 to 12 digit number. Fail-closed: speech-to-text often drops a digit or two, so the
# exact 9-digit SSN shape is not required once an explicit label is present.
LABEL_WINDOW = 40
LABELED_ID_CUES = [
    (re.compile(r"(?i)\b(?:ssn|social[\s-]+security(?:[\s-]+number)?)\b"), "US_SSN"),
    (re.compile(r"(?i)\bcard[\s-]+number\b"), "CREDIT_CARD"),
    (re.compile(r"(?i)\b(?:account|routing)[\s-]+number\b"), "ACCOUNT_NUMBER"),
    (re.compile(r"(?i)\bpassport(?:[\s-]+number)?\b"), "ACCOUNT_NUMBER"),
    (re.compile(r"(?i)\bdriver'?s[\s-]+licen[sc]e(?:[\s-]+number)?\b"), "ACCOUNT_NUMBER"),
]
_WRITTEN_ID_RE = re.compile(r"(?<![\d])\d(?:[ -]?\d){5,11}(?![\d])")

# Single capitalized first names acting as the subject of a person-like predicate
# ("So Emily is going to call you"). spaCy en_core_web_sm often misses a lone first name.
_NAME_PREDICATE = (
    r"(?:is\s+(?:going\s+to|gonna|coming|calling|picking|meeting|bringing|sending|texting|"
    r"waiting|here|late|home|on\s+(?:the|her|his)\s+way)|"
    r"will\s+(?:call|text|send|email|be|come|pick|bring|meet|help|give|tell|contact|reach|pay|drop)|"
    r"would\s+(?:call|text|send|email|like|love)|"
    r"(?:said|says|told|asked|texted|emailed|called|calls|wants|needs|promised|mentioned)\b)"
)
_NAME_SUBJECT_RE = re.compile(r"\b([A-Z][a-z]{2,19})\s+" + _NAME_PREDICATE)
_NAME_LEAD_RE = re.compile(r"(?i)(?:^|[.!?]\s+|\b(?:so|and|but|then|okay|ok|well|also|because|that|when|if|maybe|yeah|yes|no)[,]?\s+)$")
NOT_FIRST_NAMES = set("""
everyone everybody everything someone somebody something anyone anybody anything nobody nothing
today tonight tomorrow yesterday monday tuesday wednesday thursday friday saturday sunday
january february march april may june july august september october november december
this that these those there here what who which when where why how again
robot reachy assistant computer google apple amazon microsoft python java zoom slack docker linux
windows android iphone openai chatgpt gemini claude whisper vosk alexa siri
america american english spanish french german chinese syracuse
the weather traffic dinner lunch breakfast meeting class lab school work home people family
doctor professor teacher manager mister miss madam sir
""".split())


def _person_subject_spans(text: str, doc=None):
    """Capitalized single first names used as subjects of a person-like predicate."""
    spans = []
    other_ents = []
    if doc is not None:
        other_ents = [(e.start_char, e.end_char, e.label_) for e in doc.ents
                      if e.label_ in {"ORG", "GPE", "LOC", "FAC", "DATE", "TIME", "PRODUCT", "NORP", "EVENT", "WORK_OF_ART"}]
    for m in _NAME_SUBJECT_RE.finditer(text):
        word = m.group(1)
        low = word.lower()
        if low in STOPWORDS or low in NOT_FIRST_NAMES or low in MONTHS or low in DIGIT_WORDS or low in DATE_NUMBER_WORDS:
            continue
        if low.endswith(("thing", "body", "one")) and low not in {"simone"}:
            continue
        s, e = m.start(1), m.end(1)
        if any(a < e and s < b for a, b, _ in other_ents):
            continue  # spaCy believes this is an organization, place, date, or product
        lead = text[max(0, s - 12):s]
        at_start = s == 0 or bool(_NAME_LEAD_RE.search(lead))
        mid_sentence = bool(re.search(r"[a-z,]\s+$", lead))
        if not (at_start or mid_sentence):
            continue
        spans.append((s, e, "PERSON", 0.5))
    return spans


def _labeled_id_spans(text: str):
    """Redact 6 to 12 digit numbers that follow an explicit sensitive label."""
    spans = []
    runs = [(a, b, d) for a, b, d, _n in spoken_number_runs(text)]
    for cue_re, label in LABELED_ID_CUES:
        for m in cue_re.finditer(text):
            lo, hi = m.end(), min(len(text), m.end() + LABEL_WINDOW)
            window = text[lo:hi]
            # Do not reach across a sentence end unless only a few characters lie in between.
            b = re.search(r"[.!?](?:\s|$)", window)
            if b and b.start() > 8:
                hi = lo + b.start()
            cands = []
            for w in _WRITTEN_ID_RE.finditer(text, lo, hi):
                n = len(_digits_only(w.group(0)))
                if 6 <= n <= 12:
                    cands.append((w.start(), w.end()))
            for a, e, digits in runs:
                if lo <= a < hi and 6 <= len(digits) <= 12:
                    cands.append((a, e))
            if cands:
                a, e = min(cands)
                spans.append((a, e, label, 0.7))
    return spans


# Local 7-digit phone numbers written as "NNN NNNN", "NNN-NNNN", "NNN.NNNN" or "NNNNNNN".
# Only redacted when a phone/call cue sits within LOCAL_PHONE_WINDOW chars before the number
# (and not across a sentence end), so order, SKU, tracking, price and date numbers are spared.
LOCAL_PHONE_WINDOW = 40
_LOCAL_PHONE_RE = re.compile(r"(?<![\w$#.,/-])(?:\d{3}[ .-]\d{4}|\d{7})(?![\w-]|[.,/]\d)")
_LOCAL_PHONE_CUE_RE = re.compile(
    r"(?i)\b(?:call(?:s|ed|ing)?|phone|dial(?:ed|ing)?|reach(?:ed)?|text(?:ed)?|cell(?:phone)?|mobile|"
    r"tel|telephone|contact(?:ed)?|ext|extension)\b"
)
# "number" counts as a phone cue only when no identifier word qualifies it
# ("tracking number", "order number", "SKU number", ...).
_NUMBER_CUE_RE = re.compile(r"(?i)\bnumbers?\b")
_NON_PHONE_QUALIFIER_RE = re.compile(
    r"(?i)\b(?:tracking|order|confirmation|reference|ref|invoice|sku|item|part|model|serial|ticket|"
    r"case|flight|room|account|routing|card|social|security|ssn|passport|licen[sc]e|policy|member|"
    r"membership|student|employee|badge|lot|batch|version|page|building|seat|gate|po|purchase|"
    r"claim|tax|id|identification|zip|postal|apartment|apt|unit|suite|house|street|plate|vin|isbn|"
    r"receipt|transaction|booking|reservation|pin|check|cheque|locker|file|docket|application)\s*"
    r"(?:#|no\.?|num\.?)?$"
)
# Words right before the digits that mark a non-phone identifier, amount, or date.
_NON_PHONE_BEFORE_RE = re.compile(
    r"(?i)(?:\b(?:order|tracking|sku|item|part|model|serial|invoice|ticket|ref|reference|confirmation|"
    r"case|flight|room|lot|batch|version|zip|code|pin|id|no|num|account|card)\.?\s*#?|[$\u20ac\u00a3#])\s*$"
)
# Words right after the digits that mark a non-phone identifier, amount, or date.
_NON_PHONE_AFTER_RE = re.compile(
    r"(?i)^\s*(?:dollars|usd|euros|pounds|units|items|pieces|pcs|shipped|delivered|in\s+stock|"
    r"is\s+(?:the|your|an?)\s+(?:order|tracking|sku|item|part|invoice|ticket|reference))\b"
)


def _has_local_phone_cue(before: str) -> bool:
    phones = list(_LOCAL_PHONE_CUE_RE.finditer(before))
    quals = []
    for m in _NUMBER_CUE_RE.finditer(before):
        q = _NON_PHONE_QUALIFIER_RE.search(before[:m.start()].rstrip() + " ")
        if q is None and not re.match(r"(?i)\s+of\b", before[m.end():]):
            phones.append(m)  # an unqualified "number" is a phone cue
        if q is not None or _NON_PHONE_QUALIFIER_RE.search(before[:m.start()]):
            quals.append(m)
    if not phones:
        return False
    # A qualified identifier ("order number", "tracking number") closer to the digits wins over
    # an earlier phone cue ("call the order number 685 9467" is an order number, not a phone).
    return not quals or max(x.start() for x in phones) > max(x.start() for x in quals)


def _local_phone_spans(text: str):
    """7-digit local phone numbers near a phone/call cue (for example "call the number 685 9467")."""
    spans = []
    for m in _LOCAL_PHONE_RE.finditer(text):
        s, e = m.start(), m.end()
        lo = max(0, s - LOCAL_PHONE_WINDOW)
        before = text[lo:s]
        cut = None
        for b in re.finditer(r"[.!?](?:\s|$)|[\n;]", before):
            cut = b.end()
        if cut is not None:
            before = before[cut:]  # do not look across a sentence boundary
        if not _has_local_phone_cue(before):
            continue
        if _NON_PHONE_BEFORE_RE.search(text[max(0, s - 24):s]):
            continue
        if _NON_PHONE_AFTER_RE.search(text[e:e + 24]):
            continue
        spans.append((s, e, "PHONE_NUMBER", 0.6))
    return spans


def luhn_ok(digits: str) -> bool:
    """Return True if the digit string passes the Luhn checksum."""
    if not digits.isdigit() or not (13 <= len(digits) <= 19):
        return False
    total = 0
    alt = False
    for ch in reversed(digits):
        n = ord(ch) - 48
        if alt:
            n *= 2
            if n > 9:
                n -= 9
        total += n
        alt = not alt
    return total % 10 == 0


def _digits_only(s: str) -> str:
    return "".join(c for c in s if c.isdigit())


_TOKEN_RE = re.compile(r"[A-Za-z]+(?:'[A-Za-z]+)?|\d+|[^\sA-Za-z\d]")


def _tokens(text: str):
    return [(m.start(), m.end(), m.group(0)) for m in _TOKEN_RE.finditer(text)]


def spoken_number_runs(text: str):
    """Find runs of spoken digits in an ASR transcript.

    Returns a list of (start, end, digits, n_spoken_words). Digit strings inside a
    run ("315 five five five ...") are included. Fillers and commas may sit inside
    a run. A run must contain at least one spoken digit word.
    """
    runs = []
    toks = _tokens(text)
    cur = None  # dict(start, end, digits, spoken)
    pending_mult = 1

    def close():
        nonlocal cur
        if cur is not None and len(cur["digits"]) >= 3 and (
            cur["spoken"] > 0
            # ASR sometimes writes every digit as its own token ("3 1 5 5 5 5 0 1 4 2"): treat a
            # long run of single digits as spoken so it is not left in the clear.
            or (cur["singles"] >= 7 and cur["singles"] == len(cur["digits"]))
        ):
            runs.append((cur["start"], cur["end"], cur["digits"], max(cur["spoken"], 1)))
        cur = None

    for s, e, t in toks:
        low = t.lower()
        if low in MULTIPLIERS:
            pending_mult = MULTIPLIERS[low]
            if cur is None:
                cur = {"start": s, "end": e, "digits": "", "spoken": 0, "singles": 0}
            continue
        is_word_digit = low in DIGIT_WORDS and not (low == "o" and cur is None)
        if is_word_digit or t.isdigit():
            d = DIGIT_WORDS[low] if is_word_digit else t
            if cur is None:
                cur = {"start": s, "end": e, "digits": "", "spoken": 0, "singles": 0}
            cur["digits"] += d * pending_mult if len(d) == 1 else d
            cur["end"] = e
            if is_word_digit:
                cur["spoken"] += 1
            elif len(t) == 1:
                cur["singles"] += 1
            pending_mult = 1
            continue
        if cur is not None and low == "hundred" and cur["digits"] and cur["spoken"] and len(cur["digits"]) <= 2:
            # Toll-free style "one eight hundred ...": a spoken digit then "hundred" means two zeros.
            cur["digits"] += "00"
            cur["end"] = e
            continue
        if cur is not None and low in RUN_SEPARATORS:
            continue
        pending_mult = 1
        close()
    close()
    return runs


def _classify_run(text: str, start: int, end: int, digits: str):
    before = text[max(0, start - 60):start]
    after = text[end:end + 30]
    ctx = before + " " + after
    n = len(digits)
    if n == 4 and LAST4_CUE.search(before):
        if SSN_CUE.search(ctx):
            return "US_SSN", 0.7
        if CARD_CUE.search(ctx):
            return "CREDIT_CARD", 0.7
        return "ACCOUNT_NUMBER", 0.5
    if n in (5, 9) and ZIP_CUE.search(before):
        return "US_ADDRESS", 0.6
    if n == 9 and SSN_CUE.search(ctx):
        return "US_SSN", 0.8
    if 13 <= n <= 19 and (luhn_ok(digits) or CARD_CUE.search(ctx)):
        return "CREDIT_CARD", 0.85 if luhn_ok(digits) else 0.6
    if n == 10 or (n == 11 and digits[0] == "1"):
        return "PHONE_NUMBER", 0.75
    if n == 7 and PHONE_CUE.search(before):
        return "PHONE_NUMBER", 0.6
    if n >= 7:
        # Fail closed: any other long spoken digit string is treated as an identifier.
        return "ACCOUNT_NUMBER", 0.45
    return None, 0.0


def spoken_dob_spans(text: str):
    spans = []
    toks = _tokens(text)
    for m in DOB_CUE_RE.finditer(text):
        cue_end = m.end()
        start = end = None
        has_month = has_year = False
        n_num = 0
        last_content_end = None
        for s, e, t in toks:
            if s < cue_end:
                continue
            low = t.lower()
            if low in MONTHS:
                has_month = True
            elif t.isdigit():
                n_num += 1
                if len(t) == 4:
                    has_year = True
            elif low in DATE_NUMBER_WORDS or low in ORDINALS:
                n_num += 1
            elif low in DATE_CONNECTORS:
                if start is None and low not in {"the"}:
                    break
                if start is None:
                    start = s
                continue
            else:
                break
            if start is None:
                start = s
            last_content_end = e
        if start is not None and last_content_end is not None and (has_month or has_year or n_num >= 2):
            spans.append((start, last_content_end, "DATE_OF_BIRTH", 0.6))
    return spans


def _cue_spans(text: str, cues, label: str, max_tokens: int, allow_of: bool = False):
    spans = []
    for cue in cues:
        for m in re.finditer(cue if cue.endswith("(?=[A-Z])") else r"(?i)" + cue, text):
            pos = m.end()
            words = []
            for wm in re.finditer(NAME_TOKEN, text[pos:]):
                gap = text[pos + (words[-1][1] if words else 0): pos + wm.start()]
                if words and (gap.strip() not in {"", "-"}):
                    break
                if not words and wm.start() != 0:
                    break
                w = wm.group(0)
                if w.lower() in STOPWORDS:
                    if allow_of and w.lower() in {"of", "and"} and words:
                        words.append((wm.start(), wm.end(), w, True))
                        continue
                    break
                if w.lower() in DIGIT_WORDS or w.lower() in DATE_NUMBER_WORDS or w.lower() in MONTHS:
                    break
                words.append((wm.start(), wm.end(), w, False))
                if sum(1 for x in words if not x[3]) >= max_tokens:
                    break
            while words and words[-1][3]:
                words.pop()
            if words:
                spans.append((pos + words[0][0], pos + words[-1][1], label, 0.55))
    return spans


_NLP = None
_NLP_TRIED = False


def load_spacy_model(name: str = "en_core_web_sm"):
    """Load the spaCy model once per process. Returns None if spaCy or the model is missing."""
    global _NLP, _NLP_TRIED
    if _NLP_TRIED:
        return _NLP
    _NLP_TRIED = True
    try:
        import spacy

        _NLP = spacy.load(name, disable=["lemmatizer"])
    except Exception:
        _NLP = None
    return _NLP


# Cue phrases that spaCy sometimes tags as entities; they are labels, not personal data.
NER_CUE_PHRASES = re.compile(
    r"(?i)^(?:ssn|social security(?: number)?|zip(?: code)?|postal code|dob|date of birth|email|phone(?: number)?)$"
)

SPACY_LABELS = {"PERSON": "PERSON", "ORG": "ORGANIZATION", "GPE": "LOCATION", "LOC": "LOCATION", "FAC": "LOCATION"}


class PIIEngine:
    """Deterministic, fail-closed PII detector.

    use_ner: "auto" (spaCy if installed, else contextual rules), True (same, but
    reports a notice when the model is missing), or False (rules only).
    The contextual rules always run, with or without spaCy.
    """

    def __init__(self, use_presidio: bool = True, use_ner="auto"):
        self.presidio = None
        self.nlp = None
        if use_ner:
            self.nlp = load_spacy_model()
            if self.nlp is None and use_ner is True:
                print("[pii] spaCy en_core_web_sm not found; using contextual rules for names, places, orgs")
        self.ner_backend = "spacy:en_core_web_sm+contextual-rules" if self.nlp is not None else "contextual-rules"
        if use_presidio:
            try:
                self._init_presidio()
            except Exception as e:  # pragma: no cover
                print(f"[pii] Presidio unavailable ({e}); using regex fallback")

    def _init_presidio(self):
        from presidio_analyzer import AnalyzerEngine, Pattern, PatternRecognizer, RecognizerRegistry
        from presidio_analyzer.nlp_engine import NlpEngineProvider

        provider = NlpEngineProvider(nlp_configuration={
            "nlp_engine_name": "spacy",
            "models": [{"lang_code": "en", "model_name": "en_core_web_sm"}],
        })
        registry = RecognizerRegistry()
        registry.load_predefined_recognizers()
        registry.add_recognizer(PatternRecognizer(
            supported_entity="US_ADDRESS",
            patterns=[Pattern("street", ADDRESS_RE, 0.7), Pattern("zip", ZIP_RE, 0.4)],
        ))
        registry.add_recognizer(PatternRecognizer(
            supported_entity="HEALTH",
            deny_list=HEALTH_TERMS + [t.capitalize() for t in HEALTH_TERMS],
        ))
        registry.add_recognizer(PatternRecognizer(
            supported_entity="US_SSN",
            patterns=[Pattern("ssn_hyphen", SSN_RE, 0.8)],
        ))
        self.presidio = AnalyzerEngine(
            nlp_engine=provider.create_engine(),
            registry=registry,
            supported_languages=["en"],
        )

    def analyze(self, text: str, threshold: float = 0.35):
        """Return a list of (start, end, entity_type, score)."""
        text = text or ""
        spans = self._regex_spans(text)
        spans.extend(self._spoken_spans(text))
        spans.extend(self._contextual_spans(text))
        spans.extend(_labeled_id_spans(text))
        spans.extend(_local_phone_spans(text))
        doc = None
        if self.nlp is not None:
            try:
                doc = self.nlp(text)
            except Exception:  # pragma: no cover
                doc = None
        spans.extend(_person_subject_spans(text, doc))
        if doc is not None:
            spans.extend(self._ner_spans(text, doc))
        if self.presidio is not None:
            res = self.presidio.analyze(text=text, language="en", score_threshold=threshold)
            for r in res:
                spans.append((r.start, r.end, r.entity_type, round(r.score, 2)))
        return _merge(spans)

    def _regex_spans(self, text: str):
        spans = []
        for ent, rx, score in (
            ("EMAIL_ADDRESS", EMAIL_RE, 0.85),
            ("US_SSN", SSN_RE, 0.85),
            ("PHONE_NUMBER", PHONE_RE, 0.75),
            ("US_ADDRESS", ADDRESS_RE, 0.7),
            ("DATE_OF_BIRTH", DOB_RE, 0.5),
        ):
            for m in re.finditer(rx, text):
                spans.append((m.start(), m.end(), ent, score))
        for m in re.finditer(SSN_CONTEXT_RE, text):
            spans.append((m.start(1), m.end(1), "US_SSN", 0.8))
        for m in re.finditer(CC_RE, text):
            raw = m.group(0)
            digits = _digits_only(raw)
            if luhn_ok(digits) and digits[0] in "3456":
                # Trim trailing leftover separators that the character class may include.
                end = m.start() + max(i + 1 for i, c in enumerate(raw) if c.isdigit())
                start = m.start() + min(i for i, c in enumerate(raw) if c.isdigit())
                spans.append((start, end, "CREDIT_CARD", 0.9))
        # Bare 5-digit ZIP codes are too ambiguous; only tag them with a zip/postal cue.
        for m in re.finditer(ZIP_CTX_RE, text):
            spans.append((m.start(1), m.end(1), "US_ADDRESS", 0.6))
        for m in re.finditer(ACCOUNT_RE, text):
            # Skip runs already captured as SSN / phone / card by later merge.
            spans.append((m.start(), m.end(), "ACCOUNT_NUMBER", 0.45))
        low = text.lower()
        for t in HEALTH_TERMS:
            for m in re.finditer(r"\b" + re.escape(t) + r"\b", low):
                spans.append((m.start(), m.end(), "HEALTH", 0.6))
        return spans

    def _spoken_spans(self, text: str):
        spans = []
        for s, e, digits, _n in spoken_number_runs(text):
            label, score = _classify_run(text, s, e, digits)
            if label:
                spans.append((s, e, label, score))
        for m in re.finditer(SPOKEN_EMAIL_RE, text):
            spans.append((m.start(), m.end(), "EMAIL_ADDRESS", 0.8))
        for m in re.finditer(ADDRESS_LOOSE_RE, text):
            spans.append((m.start(), m.end(), "US_ADDRESS", 0.6))
        for m in re.finditer(PO_BOX_RE, text):
            spans.append((m.start(), m.end(), "US_ADDRESS", 0.6))
        spans.extend(spoken_dob_spans(text))
        return spans

    def _contextual_spans(self, text: str):
        spans = []
        spans.extend(_cue_spans(text, PERSON_CUES, "PERSON", 3))
        spans.extend(_cue_spans(text, LOCATION_CUES, "LOCATION", 3))
        spans.extend(_cue_spans(text, ORG_CUES, "ORGANIZATION", 4, allow_of=True))
        return spans

    def _ner_spans(self, text: str, doc=None):
        spans = []
        if doc is None:
            try:
                doc = self.nlp(text)
            except Exception:  # pragma: no cover
                return spans
        for ent in doc.ents:
            label = SPACY_LABELS.get(ent.label_)
            if not label or not re.search(r"[A-Za-z]", ent.text):
                continue
            if ent.text.lower() in STOPWORDS or NER_CUE_PHRASES.match(ent.text):
                continue
            spans.append((ent.start_char, ent.end_char, label, 0.6))
        return spans

    @staticmethod
    def redact(text: str, spans) -> str:
        out = text
        for s, e, t, _ in sorted(spans, key=lambda x: -x[0]):
            out = out[:s] + f"<{t}>" + out[e:]
        return out


def _overlap(a, b) -> bool:
    return a[0] < b[1] and b[0] < a[1]


PRIORITY = {
    "CREDIT_CARD": 5,
    "US_SSN": 5,
    "EMAIL_ADDRESS": 4,
    "PHONE_NUMBER": 4,
    "US_ADDRESS": 3,
    "DATE_OF_BIRTH": 3,
    "HEALTH": 3,
    "PERSON": 2,
    "ORGANIZATION": 2,
    "LOCATION": 2,
    "ACCOUNT_NUMBER": 1,
}


def _merge(spans):
    """Combine overlapping spans into their union, keeping the stronger or more specific label."""
    spans = sorted(spans, key=lambda x: (x[0], -(x[1] - x[0]), -PRIORITY.get(x[2], 2)))
    kept = []
    for s in spans:
        absorbed = False
        for i, k in enumerate(kept):
            if not _overlap(s, k):
                continue
            s_pri = (PRIORITY.get(s[2], 2), s[1] - s[0], s[3])
            k_pri = (PRIORITY.get(k[2], 2), k[1] - k[0], k[3])
            label = s[2] if s_pri > k_pri else k[2]
            kept[i] = (min(s[0], k[0]), max(s[1], k[1]), label, max(s[3], k[3]))
            absorbed = True
            break
        if not absorbed:
            kept.append(s)
    return sorted(kept, key=lambda x: x[0])
