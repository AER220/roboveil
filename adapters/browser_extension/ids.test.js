const test = require("node:test");
const assert = require("node:assert/strict");
require("./extension/names.js");
const rv = require("./extension/redact.js");

function types(text) {
  return rv.fallbackSpans(text).map(function (span) { return span.entity_type; });
}

function gone(text, raw, label) {
  const out = rv.applySpans(text, rv.fallbackSpans(text), rv.emptyMemory()).redacted;
  assert.equal(out.includes(raw), false, raw);
  assert.match(out, label);
}

test("ssn rejects reserved area numbers and accepts a normal one", () => {
  assert.equal(types("000-12-3456").includes("US_SSN"), false);
  assert.equal(types("666-12-3456").includes("US_SSN"), false);
  assert.equal(types("900-12-3456").includes("US_SSN"), false);
  gone("ssn 123-45-6789", "123-45-6789", /\[SSN_/);
  gone("social security 123456789", "123456789", /\[SSN_/);
  gone("itin 912-70-1234", "912-70-1234", /\[ITIN_/);
});

test("routing, iban, passport, and card stay in their own tokens", () => {
  gone("routing 021000021", "021000021", /\[ROUTING_/);
  gone("iban GB82 WEST 1234 5698 7654 32", "GB82 WEST 1234 5698 7654 32", /\[IBAN_/);
  gone("passport AB123456", "AB123456", /\[PASSPORT_/);
  gone("card 4111-1111-1111-1111 cvv 123", "4111-1111-1111-1111", /\[CARD_/);
});

test("phones from many countries, and not dates or prices", () => {
  [
    ["(315) 555-0100", "(315) 555-0100"],
    ["+44 20 7946 0958", "+44 20 7946 0958"],
    ["+52 55 1234 5678", "+52 55 1234 5678"],
    ["+55 11 91234 5678", "+55 11 91234 5678"],
    ["+91 98765 43210", "+91 98765 43210"],
    ["+86 138 0013 8000", "+86 138 0013 8000"],
    ["+234 802 123 4567", "+234 802 123 4567"],
    ["+237 699 12 34 56", "+237 699 12 34 56"],
    ["+233 24 123 4567", "+233 24 123 4567"],
    ["+254 712 345678", "+254 712 345678"],
    ["+27 82 123 4567", "+27 82 123 4567"],
    ["+33 6 12 34 56 78", "+33 6 12 34 56 78"],
    ["+49 151 23456789", "+49 151 23456789"],
    ["+63 917 123 4567", "+63 917 123 4567"],
    ["00 237 699123456", "00 237 699123456"]
  ].forEach(function (row) {
    gone("call " + row[0], row[1], /\[PHONE_/);
  });
  ["12/31/1999", "13244", "2024", "$19.99", "order 100200300400"].forEach(function (sample) {
    assert.equal(types(sample).includes("PHONE_NUMBER"), false, sample);
  });
});

test("workplace cues and private hosts", () => {
  gone("employee id A12345", "A12345", /\[EMPLOYEE_/);
  gone("ein 12-3456789", "12-3456789", /\[EIN_/);
  gone("salary $84,000", "$84,000", /\[SALARY_/);
  gone("invoice INV-1001", "INV-1001", /\[REF_/);
  gone("host db.internal", "db.internal", /\[URL_/);
  gone("postgres://user:secret@localhost/app", "postgres://user:secret@localhost/app", /\[SECRET_/);
  gone("born 04/12/1980", "04/12/1980", /\[DOB_/);
});
