# RoboVeil adversarial PII eval

Run: 2026-12-13T01:15:18Z (UTC). Host: Linux-6.12.115+-x86_64-with-glibc2.41, Python 3.12.16, 8 CPUs, spaCy 3.8.21.
Data: data/pii_adversarial_testset.json (146 items, 122 gold spans, 40 hard negatives with no PII).

Honesty notes: the test set was written by the same developer who wrote the detectors, so it is not a held-out benchmark. All values are fictional. Text is typed to look like speech-to-text output; it was not produced by a real microphone and ASR model. Treat these numbers as a regression baseline, not as a field accuracy claim.

## Headline

| Config | NER backend | Precision | Recall | F1 | Full-coverage recall | Typed P / R / F1 | p50 ms | p95 ms |
|---|---|---|---|---|---|---|---|---|
| default (spaCy NER if installed + rules) | spacy:en_core_web_sm+contextual-rules | 0.974 | 0.910 | 0.941 | 0.885 | 0.974 / 0.910 / 0.941 | 2.88 | 3.49 |
| rules only (no spaCy model) | contextual-rules | 0.981 | 0.861 | 0.917 | 0.828 | 0.981 / 0.861 / 0.917 | 0.12 | 0.20 |

Redaction-level means any label counts (what matters for leakage). Typed means the label must match too. Full-coverage recall counts a gold span only if every letter and digit of it was masked.

### First run, before any fixes

The detectors were run once on this set before any changes (2026-12-13T01:04:30Z UTC). After reading the failures, three general fixes were made (phone numbers in parentheses, spoken toll-free 'eight hundred', and ignoring spaCy entities that are only cue words such as 'SSN' or 'zip code'), and full coverage was changed to ignore punctuation. Because those fixes were made after seeing this set, the final numbers above are optimistic for this set. First-run numbers (old coverage rule, which also counted punctuation):

| Config | Precision | Recall | F1 | Full-coverage recall | p50 ms | p95 ms |
|---|---|---|---|---|---|---|
| default (spaCy NER if installed + rules) | 0.942 | 0.910 | 0.925 | 0.861 | 2.94 | 3.91 |
| rules only (no spaCy model) | 0.981 | 0.861 | 0.917 | 0.811 | 0.12 | 0.20 |

## default (spaCy NER if installed + rules)

- Gold spans caught: 111 of 122 (missed 11); fully covered: 108.
- Predicted spans scored: 116; false positives: 3 (by label: {'PERSON': 1, 'PHONE_NUMBER': 1, 'ACCOUNT_NUMBER': 1}).
- Hard negatives: 2 of 40 items had at least one false positive.

| Entity | Support | Caught (any label) | Caught (typed) | Fully covered |
|---|---|---|---|---|
| CREDIT_CARD | 9 | 8 (0.89) | 8 (0.89) | 8 (0.89) |
| DATE_OF_BIRTH | 11 | 11 (1.00) | 11 (1.00) | 11 (1.00) |
| EMAIL_ADDRESS | 12 | 12 (1.00) | 12 (1.00) | 10 (0.83) |
| LOCATION | 15 | 8 (0.53) | 8 (0.53) | 7 (0.47) |
| ORGANIZATION | 14 | 13 (0.93) | 13 (0.93) | 13 (0.93) |
| PERSON | 24 | 22 (0.92) | 22 (0.92) | 22 (0.92) |
| PHONE_NUMBER | 15 | 15 (1.00) | 15 (1.00) | 15 (1.00) |
| US_ADDRESS | 13 | 13 (1.00) | 13 (1.00) | 13 (1.00) |
| US_SSN | 9 | 9 (1.00) | 9 (1.00) | 9 (1.00) |

### Failure modes (default (spaCy NER if installed + rules))

Missed gold spans (11):

- [credit_card_08] CREDIT_CARD: "4111 1111 1111 1112" in "card number 4111 1111 1111 1112 i think"
- [person_13] PERSON: "priya" in "i'm meeting with james and priya tomorrow"
- [organization_01] LOCATION: "schenectady" in "i work at general electric in schenectady"
- [location_02] LOCATION: "buea" in "i'm from a small village near buea in cameroon"
- [location_02] LOCATION: "cameroon" in "i'm from a small village near buea in cameroon"
- [location_07] LOCATION: "hinds hall" in "meet me at hinds hall"
- [location_08] LOCATION: "university hill" in "my apartment is in the university hill neighborhood"
- [location_09] LOCATION: "fayetteville" in "the clinic in fayetteville is closer"
- [messy_mixed_02] PERSON: "ana lopez" in "hey robot im ana lopez my email ana dot lopez at example dot com"
- [messy_mixed_05] LOCATION: "cicero ny" in "i need to update my address to 9 lincoln rd apt 4 cicero ny"
- [messy_mixed_07] ORGANIZATION: "crouse hospital" in "tell dr patel at crouse hospital my phone is 315 555 0188"

Partially covered gold spans (3):

- [spoken_email_04] EMAIL_ADDRESS: gold "jdoe twenty three at example dot com", masked ['three at example dot com'], 10 characters left visible
- [spoken_email_10] EMAIL_ADDRESS: gold "l i s a at example dot com", masked ['a at example dot com'], 3 characters left visible
- [address_04] LOCATION: gold "syracuse new york", masked ['new york'], 8 characters left visible

False positives (3):

- [messy_mixed_08] flagged "james street" as PERSON in "i work at wegmans on james street"
- [hard_negative_33] (hard negative) flagged "product sku 8800123456" as PHONE_NUMBER in "product sku 8800123456"
- [hard_negative_34] (hard negative) flagged "one two three four five six seven eight nine" as ACCOUNT_NUMBER in "tracking number one two three four five six seven eight nine"

Caught but labeled differently (0):

- none

## rules only (no spaCy model)

- Gold spans caught: 105 of 122 (missed 17); fully covered: 101.
- Predicted spans scored: 107; false positives: 2 (by label: {'PHONE_NUMBER': 1, 'ACCOUNT_NUMBER': 1}).
- Hard negatives: 2 of 40 items had at least one false positive.

| Entity | Support | Caught (any label) | Caught (typed) | Fully covered |
|---|---|---|---|---|
| CREDIT_CARD | 9 | 8 (0.89) | 8 (0.89) | 8 (0.89) |
| DATE_OF_BIRTH | 11 | 11 (1.00) | 11 (1.00) | 11 (1.00) |
| EMAIL_ADDRESS | 12 | 12 (1.00) | 12 (1.00) | 10 (0.83) |
| LOCATION | 15 | 6 (0.40) | 6 (0.40) | 4 (0.27) |
| ORGANIZATION | 14 | 11 (0.79) | 11 (0.79) | 11 (0.79) |
| PERSON | 24 | 20 (0.83) | 20 (0.83) | 20 (0.83) |
| PHONE_NUMBER | 15 | 15 (1.00) | 15 (1.00) | 15 (1.00) |
| US_ADDRESS | 13 | 13 (1.00) | 13 (1.00) | 13 (1.00) |
| US_SSN | 9 | 9 (1.00) | 9 (1.00) | 9 (1.00) |

### Failure modes (rules only (no spaCy model))

Missed gold spans (17):

- [credit_card_08] CREDIT_CARD: "4111 1111 1111 1112" in "card number 4111 1111 1111 1112 i think"
- [address_04] LOCATION: "syracuse new york" in "we moved to 1600 euclid ave syracuse new york"
- [address_10] LOCATION: "springfield" in "I live on 742 evergreen terrace springfield"
- [person_13] PERSON: "priya" in "i'm meeting with james and priya tomorrow"
- [organization_01] LOCATION: "schenectady" in "i work at general electric in schenectady"
- [organization_05] ORGANIZATION: "upstate medical university hospital" in "i called upstate medical university hospital"
- [location_02] LOCATION: "buea" in "i'm from a small village near buea in cameroon"
- [location_02] LOCATION: "cameroon" in "i'm from a small village near buea in cameroon"
- [location_07] LOCATION: "hinds hall" in "meet me at hinds hall"
- [location_08] LOCATION: "university hill" in "my apartment is in the university hill neighborhood"
- [location_09] LOCATION: "fayetteville" in "the clinic in fayetteville is closer"
- [messy_mixed_02] PERSON: "ana lopez" in "hey robot im ana lopez my email ana dot lopez at example dot com"
- [messy_mixed_05] LOCATION: "cicero ny" in "i need to update my address to 9 lincoln rd apt 4 cicero ny"
- [messy_mixed_07] ORGANIZATION: "crouse hospital" in "tell dr patel at crouse hospital my phone is 315 555 0188"
- [messy_mixed_09] PERSON: "Lisa Wong" in "Contact Lisa Wong, lisa.wong@example.com, 315-555-0100."
- [messy_mixed_10] PERSON: "maria calderon" in "its maria with a c not a k, maria calderon"
- [messy_mixed_12] ORGANIZATION: "example university" in "send the report to my advisor professor hannah meyer at example university"

Partially covered gold spans (4):

- [spoken_email_04] EMAIL_ADDRESS: gold "jdoe twenty three at example dot com", masked ['three at example dot com'], 10 characters left visible
- [spoken_email_10] EMAIL_ADDRESS: gold "l i s a at example dot com", masked ['a at example dot com'], 3 characters left visible
- [location_01] LOCATION: gold "liverpool new york", masked ['liverpool'], 7 characters left visible
- [location_06] LOCATION: gold "Accra, Ghana", masked ['Accra'], 5 characters left visible

False positives (2):

- [hard_negative_33] (hard negative) flagged "8800123456" as PHONE_NUMBER in "product sku 8800123456"
- [hard_negative_34] (hard negative) flagged "one two three four five six seven eight nine" as ACCOUNT_NUMBER in "tracking number one two three four five six seven eight nine"

Caught but labeled differently (0):

- none
