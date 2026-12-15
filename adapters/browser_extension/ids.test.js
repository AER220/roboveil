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
  gone("passport AB123456", "AB123456", /\[Passport_/);
  gone("card 4111-1111-1111-1111 cvv 123", "4111-1111-1111-1111", /\[Card_/);
});

test("a name beside an email is tagged even when the first name is uncommon", () => {
  const notes = "Meeting notes: Ngozi Okafor (ngozi.okafor@example.com, +234 803 123 4567) will meet Pierre Dubois from Paris (+33 6 12 34 56 78).";
  const redacted = out(notes);
  assert.equal(redacted.includes("Ngozi"), false);
  assert.equal(redacted.includes("Okafor"), false);
  assert.equal(redacted.includes("Pierre"), false);
  assert.equal(redacted.includes("Dubois"), false);
  assert.equal(redacted.includes("ngozi.okafor@"), false);
  assert.equal(redacted.includes("+234"), false);
  assert.equal(redacted.includes("+33"), false);
  assert.equal(redacted.includes("Paris"), true);
});

test("a street and the city stay one address, and quotes stay outside secrets", () => {
  const line = "to my landlord Robert King at 742 Evergreen Terrace, Springfield, IL 62704";
  const redacted = out(line);
  assert.equal(redacted.includes("742"), false);
  assert.equal(redacted.includes("Evergreen"), false);
  assert.equal(redacted.includes("62704"), false);
  assert.equal((redacted.match(/\[Address_/g) || []).length, 1);
  const db = 'DB = "postgres://admin:Pass2026!@10.0.0.5:5432/prod"';
  const code = out(db);
  assert.ok(code.startsWith('DB = "'), code);
  assert.ok(code.endsWith('"'), code);
  assert.equal(code.includes("Pass2026"), false);
  assert.equal(code.includes("10.0.0.5"), false);
  const key = "openai.api_key = \"" + ["sk-", "proj-", "testonlynotlive0000aaaa"].join("") + "\"";
  const keyed = out(key);
  assert.ok(keyed.includes('= "'), keyed);
  assert.ok(keyed.endsWith('"'), keyed);
  assert.equal(keyed.includes("testonlynotlive"), false);
});

test("the signed-in chat sentences keep phones and card expiry", () => {
  const cousins = "My cousin Samuel Tabi is in Cameroon at +237 6 77 12 34 56 and my friend in London is +44 20 7946 0958.";
  const redacted = out(cousins);
  assert.equal(redacted.includes("Samuel Tabi"), false);
  assert.equal(redacted.includes("+237"), false);
  assert.equal(redacted.includes("77 12 34 56"), false);
  assert.equal(redacted.includes("+44"), false);
  assert.equal(redacted.includes("7946 0958"), false);
  assert.match(redacted, /\[Person_/);
  assert.match(redacted, /\[Phone_/);
  const spacedPlus = out("Call me at +\u00a0237 6 77 12 34 56 please");
  assert.equal(spacedPlus.includes("77 12 34 56"), false);

  const card = "My SSN is 123-45-6789, my card is 4111 1111 1111 1111 exp 09/29 CVV 123, and I was born on 04/12/1995";
  const hidden = out(card);
  assert.equal(hidden.includes("123-45-6789"), false);
  assert.equal(hidden.includes("4111"), false);
  assert.equal(hidden.includes("09/29"), false);
  assert.equal(hidden.includes("CVV 123"), false);
  assert.equal(hidden.includes("04/12/1995"), false);
  assert.match(hidden, /\[Expiry_/);
  assert.equal(out("See you on 09/29").includes("09/29"), true);
});

function out(text) {
  return rv.applySpans(text, rv.fallbackSpans(text), rv.emptyMemory()).redacted;
}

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
    gone("call " + row[0], row[1], /\[Phone_/);
  });
  ["12/31/1999", "13244", "2024", "$19.99", "order 100200300400"].forEach(function (sample) {
    assert.equal(types(sample).includes("PHONE_NUMBER"), false, sample);
  });
});

test("workplace cues and private hosts", () => {
  gone("employee id A12345", "A12345", /\[Employee_/);
  gone("ein 12-3456789", "12-3456789", /\[EIN_/);
  gone("salary $84,000", "$84,000", /\[Salary_/);
  gone("invoice INV-1001", "INV-1001", /\[Ref_/);
  gone("host db.internal", "db.internal", /\[URL_/);
  gone("postgres://user:secret@localhost/app", "postgres://user:secret@localhost/app", /\[Secret_/);
  gone("born 04/12/1980", "04/12/1980", /\[DOB_/);
});
