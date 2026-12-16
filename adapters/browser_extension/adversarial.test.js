const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("path");
const r = require("./extension/redact.js");
require(path.join(__dirname, "extension", "names.js"));

function hidden(text) {
  const memory = r.emptyMemory();
  return r.applySpans(text, r.fallbackSpans(text, []), memory).redacted;
}

function gone(text, bits) {
  const out = hidden(text);
  bits.forEach(function (bit) {
    assert.equal(out.includes(bit), false, bit + " stayed in " + out);
  });
  return out;
}

test("role cues catch all caps last comma first and lowercase hyphenated names", () => {
  const line = "My manager is DOE, JOHN and my colleague is mary-ann smith-jones. Who did I mention?";
  const redacted = hidden(line);
  assert.equal(redacted.includes("DOE"), false, redacted);
  assert.equal(redacted.includes("JOHN"), false, redacted);
  assert.equal(redacted.includes("mary-ann"), false, redacted);
  assert.equal(redacted.includes("smith-jones"), false, redacted);
  assert.match(redacted, /\[Person_/);
});

test("names in several formats are hidden", () => {
  gone("my name is jane doe", ["jane", "doe"]);
  gone("MY NAME IS JANE DOE", ["JANE", "DOE"]);
  gone("Please welcome Jane Q. Doe to the team", ["Jane", "Doe"]);
  gone("The form lists Doe, Jane as the contact", ["Doe", "Jane"]);
  gone("Jane Doe-Smith signed the note", ["Jane", "Doe-Smith"]);
});

test("emails, phones, ssns, keys, and addresses in awkward shapes are hidden", () => {
  gone("Write jane.doe+notes@example.co.uk today", ["jane.doe+notes@example.co.uk"]);
  gone("She said jane at example dot com", ["jane at example", "example dot com"]);
  gone("Call (315) 555-0100 or 315.555.0199", ["315", "555-0100", "555-0199"]);
  gone("Dial 011 44 20 7946 0958 from the desk", ["7946", "0958"]);
  gone("Please call me at 3155550100 tonight", ["3155550100"]);
  gone("SSN 123.45.6789 is on the form", ["123.45.6789", "123", "6789"]);
  const key = ["sk-", "proj-", "testonlynotlive0000aaaa"].join("");
  gone("openai key " + key, ["testonlynotlive"]);
  gone("Ship it to 12 North Main Street, Springfield, IL 62704", ["12", "North", "62704"]);
  gone("The shop is on twelve main street", ["twelve main street"]);
});

test("spoken digit runs, including double oh seven, are hidden", () => {
  const phone = gone("Call me at three one five five five five zero one double oh", ["three one five", "double oh"]);
  assert.match(phone, /Phone_/);
  const code = gone("The access code is double oh seven", ["double oh seven"]);
  assert.match(code, /\[[A-Za-z]+_\d+\]/);
  const ssn = gone("Social security one two three four five six seven eight nine", ["one two three", "eight nine"]);
  assert.match(ssn, /SSN_|Bank_/);
  const plain = hidden("Please count one two three and stop");
  assert.equal(plain.includes("one two three"), true);
});

test("click to reveal still restores NAME_1 and a later tag", () => {
  const map = { "[NAME_1]": "Jane Doe", "[Person_2]": "Sam Lee" };
  assert.equal(r.unmask("Hello [NAME_1] and [Person_2]", map), "Hello Jane Doe and Sam Lee");
  assert.equal(r.unmask("NAME_1 called", map), "Jane Doe called");
});

test("a spoken value left in the box still fails closed", () => {
  const c = require("./extension/composer.js");
  const decision = c.decideComposerSend({
    enabled: true,
    ok: true,
    original: "The access code is double oh seven",
    redacted: "The access code is [Account_1]",
    readback: "The access code is double oh seven",
    pairs: [{ value: "double oh seven", token: "[Account_1]" }],
    count: 1
  });
  assert.equal(decision.action, "block");
});
