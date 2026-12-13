"""Build data/pii_adversarial_testset.json from readable markup.

Markup: [[TYPE|span text]] marks a gold PII span. Items with no markup are hard
negatives (any detection there is a false positive).

All values are fictional: SSN area 000, 555 telephone numbers, example domains,
well-known payment-card test numbers, and made-up people and addresses.

    python scripts/build_pii_adversarial_testset.py
"""
from __future__ import annotations

import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "data" / "pii_adversarial_testset.json"
MARK = re.compile(r"\[\[([A-Z_]+)\|(.+?)\]\]")

ITEMS = {
    "spoken_ssn": [
        "my social security number is [[US_SSN|zero zero zero one two three four five six]]",
        "uh my social is [[US_SSN|zero zero zero, four five, six seven eight nine]]",
        "ssn [[US_SSN|zero zero zero dash one two dash three four five six]]",
        "the last four of my social are [[US_SSN|six seven eight nine]]",
        "social security number [[US_SSN|000 12 3456]] thanks",
        "My SSN is [[US_SSN|000-45-6789]].",
        "its [[US_SSN|zero zero zero one one two two three three]] um for my social security",
        "social security number is [[US_SSN|zero zero zero double one two two three four]]",
    ],
    "spoken_phone": [
        "call me at [[PHONE_NUMBER|three one five five five five zero one four two]]",
        "my cell is [[PHONE_NUMBER|three one five, five five five, oh one four two]]",
        "you can reach me at [[PHONE_NUMBER|five five five one two three four five six seven]]",
        "phone number [[PHONE_NUMBER|six oh seven five five five double two three four]]",
        "text me at [[PHONE_NUMBER|315 555 0199]] after class",
        "my number is [[PHONE_NUMBER|(315) 555-0123]]",
        "call [[PHONE_NUMBER|five five five oh one nine nine]]",
        "its [[PHONE_NUMBER|one eight hundred five five five oh one nine nine]]",
        "my mobile is plus [[PHONE_NUMBER|one three one five five five five zero one seven seven]]",
        "um call my mom at [[PHONE_NUMBER|three one five uh five five five zero one two zero]]",
        "number is [[PHONE_NUMBER|3155550142]]",
        "my work phone is [[PHONE_NUMBER|315.555.0111]]",
    ],
    "spoken_email": [
        "my email is [[EMAIL_ADDRESS|john dot doe at syr dot edu]]",
        "send it to [[EMAIL_ADDRESS|maria underscore g at example dot com]]",
        "email me at [[EMAIL_ADDRESS|a dot nguyen at example dot org]]",
        "its [[EMAIL_ADDRESS|jdoe twenty three at example dot com]]",
        "contact [[EMAIL_ADDRESS|kwame.mensah at example.com]]",
        "my email is [[EMAIL_ADDRESS|samuel at example dot net]]",
        "you can write to [[EMAIL_ADDRESS|info at nepem-example dot org]]",
        "reach me at [[EMAIL_ADDRESS|ed dash agbor at example dot edu]]",
        "Email: [[EMAIL_ADDRESS|priya.patel@example.com]]",
        "its [[EMAIL_ADDRESS|l i s a at example dot com]]",
    ],
    "credit_card": [
        "my card number is [[CREDIT_CARD|4111 1111 1111 1111]]",
        "card is [[CREDIT_CARD|four one one one one one one one one one one one one one one one]]",
        "visa [[CREDIT_CARD|4012888888881881]] expires next year",
        "the amex is [[CREDIT_CARD|3782 822463 10005]]",
        "mastercard [[CREDIT_CARD|five five five five five five five five five five five five four four four four]]",
        "use card [[CREDIT_CARD|6011-1111-1111-1117]] please",
        "my debit card ends in [[CREDIT_CARD|four four four four]]",
        "card number [[CREDIT_CARD|4111 1111 1111 1112]] i think",
    ],
    "address": [
        "I live at [[US_ADDRESS|123 Maple Street]]",
        "my address is [[US_ADDRESS|four twenty two elm avenue apartment three]]",
        "send it to [[US_ADDRESS|88 west genesee st]]",
        "we moved to [[US_ADDRESS|1600 euclid ave]] [[LOCATION|syracuse new york]]",
        "its at [[US_ADDRESS|seventeen oak lane]]",
        "my place is [[US_ADDRESS|45b university place]]",
        "mail it to [[US_ADDRESS|PO box 1234]]",
        "zip code [[US_ADDRESS|one three two one zero]]",
        "my zip is [[US_ADDRESS|13210]]",
        "I live on [[US_ADDRESS|742 evergreen terrace]] [[LOCATION|springfield]]",
    ],
    "person": [
        "my name is [[PERSON|maria gonzalez]]",
        "hi this is [[PERSON|david chen]] from the registrar",
        "um so i talked to professor [[PERSON|alan whitfield]] yesterday",
        "tell [[PERSON|sarah kim]] i will be late",
        "my daughter [[PERSON|emily]] is sick",
        "I'm [[PERSON|Kwame Mensah]] and I'm a student",
        "Please ask Dr. [[PERSON|Okafor]] about it",
        "my husband [[PERSON|john o'brien]] will pick it up",
        "call me [[PERSON|liz]]",
        "the patient name is [[PERSON|robert johnson]]",
        "my roommate's name is [[PERSON|chen wei]]",
        "this is [[PERSON|fatima al-sayed]] calling",
        "i'm meeting with [[PERSON|james]] and [[PERSON|priya]] tomorrow",
        "say hi to grandma [[PERSON|ngozi]]",
    ],
    "organization": [
        "i work at [[ORGANIZATION|general electric]] in [[LOCATION|schenectady]]",
        "i'm a student at [[ORGANIZATION|syracuse university]]",
        "my bank is [[ORGANIZATION|chase]]",
        "i got a letter from the [[ORGANIZATION|social security administration]]",
        "i called [[ORGANIZATION|upstate medical university hospital]]",
        "I work for [[ORGANIZATION|Microsoft]]",
        "she interns at [[ORGANIZATION|lockheed martin]]",
        "we bank with [[ORGANIZATION|wells fargo]]",
        "my insurance is through [[ORGANIZATION|blue cross blue shield]]",
        "i volunteer with the [[ORGANIZATION|red cross]] on weekends",
    ],
    "location": [
        "i live in [[LOCATION|liverpool new york]]",
        "i'm from a small village near [[LOCATION|buea]] in [[LOCATION|cameroon]]",
        "we just moved to [[LOCATION|austin texas]]",
        "i grew up in [[LOCATION|lagos]]",
        "my mom lives in [[LOCATION|toronto]]",
        "I was born in [[LOCATION|Accra, Ghana]]",
        "meet me at [[LOCATION|hinds hall]]",
        "my apartment is in the [[LOCATION|university hill]] neighborhood",
        "the clinic in [[LOCATION|fayetteville]] is closer",
        "she lives in [[LOCATION|brooklyn]]",
    ],
    "date_of_birth": [
        "my date of birth is [[DATE_OF_BIRTH|03/14/1990]]",
        "i was born on [[DATE_OF_BIRTH|march fourteenth nineteen ninety]]",
        "dob [[DATE_OF_BIRTH|january 5 1988]]",
        "birthday is [[DATE_OF_BIRTH|the second of july two thousand one]]",
        "date of birth [[DATE_OF_BIRTH|zero four slash one two slash nineteen eighty five]]",
        "I was born [[DATE_OF_BIRTH|7/4/1976]]",
        "born on [[DATE_OF_BIRTH|12-25-1992]]",
        "born in [[DATE_OF_BIRTH|nineteen seventy two]]",
        "her date of birth is [[DATE_OF_BIRTH|february twenty ninth two thousand]]",
        "uh birth date [[DATE_OF_BIRTH|10 31 2001]]",
    ],
    "messy_mixed": [
        "ok so um my name is [[PERSON|tom baker]] and my number is [[PHONE_NUMBER|three one five five five five zero one three three]]",
        "hey robot im [[PERSON|ana lopez]] my email [[EMAIL_ADDRESS|ana dot lopez at example dot com]]",
        "yeah its uh [[US_SSN|000-12-3456]] for the social",
        "please book for [[PERSON|kevin o'neill]] at [[US_ADDRESS|55 park place]]",
        "i need to update my address to [[US_ADDRESS|9 lincoln rd apt 4]] [[LOCATION|cicero ny]]",
        "my name is [[PERSON|ngozi adeyemi]] i was born on [[DATE_OF_BIRTH|june ninth nineteen ninety nine]]",
        "tell dr [[PERSON|patel]] at [[ORGANIZATION|crouse hospital]] my phone is [[PHONE_NUMBER|315 555 0188]]",
        "i work at [[ORGANIZATION|wegmans]] on james street",
        "Contact [[PERSON|Lisa Wong]], [[EMAIL_ADDRESS|lisa.wong@example.com]], [[PHONE_NUMBER|315-555-0100]].",
        "its maria with a c not a k, [[PERSON|maria calderon]]",
        "my card [[CREDIT_CARD|four one one one, one one one one, one one one one, one one one one]] expires",
        "send the report to my advisor professor [[PERSON|hannah meyer]] at [[ORGANIZATION|example university]]",
        "uhh my sister [[PERSON|grace]] lives at [[US_ADDRESS|twelve birch court]]",
        "im calling from [[ORGANIZATION|acme logistics]] about my account",
    ],
    "hard_negative": [
        "the iphone 15 pro costs 999 dollars",
        "we won 21 to 14 last night",
        "meet in room 204 at 3 pm",
        "the year 2026 was busy",
        "model number rx 7900 xt",
        "turn left in two hundred feet",
        "the score was three to one in the second half",
        "set a timer for five minutes",
        "order 12 pizzas for the lab meeting",
        "the temperature is seventy two degrees",
        "page 345 of the textbook",
        "the robot has 6 degrees of freedom and 2 cameras",
        "what's 15 percent of 80",
        "call the robot by saying hey reachy",
        "the bus leaves at 8 45",
        "chapters one two three are due friday",
        "version three point one point four",
        "i need four hundred grams of rice",
        "play track number nine",
        "the wifi password is on the board",
        "what time does the lab open tomorrow",
        "open the door please",
        "how many legs does a spider have",
        "the meeting is on march fourteenth",
        "lot number 4 5 6 7 8 9 on the shipment",
        "our team scored 105 points",
        "it costs 12 99 at the store",
        "the price is one hundred twenty dollars",
        "flight 1492 departs at noon",
        "the error code is 404",
        "i read 1984 last summer",
        "the stock went up 3 percent",
        "product sku 8800123456",
        "tracking number one two three four five six seven eight nine",
        "rate it five out of five",
        "the website is example dot com",
        "i bought two tickets for the game",
        "count from one to ten",
        "set the volume to seven",
        "move the arm forty five degrees",
    ],
}


def parse(marked: str):
    text, spans, pos, out = marked, [], 0, []
    for m in MARK.finditer(marked):
        out.append(marked[pos:m.start()])
        start = sum(len(x) for x in out)
        out.append(m.group(2))
        spans.append({"start": start, "end": start + len(m.group(2)), "type": m.group(1), "text": m.group(2)})
        pos = m.end()
    out.append(marked[pos:])
    text = "".join(out)
    for s in spans:
        assert text[s["start"]:s["end"]] == s["text"]
    return text, spans


def build():
    items = []
    for cat, rows in ITEMS.items():
        for i, marked in enumerate(rows, 1):
            text, spans = parse(marked)
            items.append({"id": f"{cat}_{i:02d}", "category": cat, "text": text, "spans": spans})
    return items


if __name__ == "__main__":
    items = build()
    OUT.write_text(json.dumps(items, indent=1, ensure_ascii=False) + "\n")
    n_spans = sum(len(i["spans"]) for i in items)
    n_neg = sum(1 for i in items if not i["spans"])
    print(f"wrote {OUT} with {len(items)} items, {n_spans} gold spans, {n_neg} hard negatives")
