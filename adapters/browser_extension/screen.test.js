const test = require("node:test");
const assert = require("node:assert/strict");
const r = require("./extension/redact.js");

const MAP = {
  "[Person_1]": "Jane Doe",
  "[Email_1]": "jane@example.com",
  "[Phone_1]": "315-555-0100",
  "[Address_1]": "12 Main St"
};

const LIST = [
  "Here is what I have:",
  "- Name: [Person_1: me]",
  "- Email: [Email_1: personal]",
  "- Phone: [Phone_1: US]",
  "- Address: [Address_1]"
].join("\n");

test("hint tags in a streamed list reveal the real values", () => {
  const shown = r.unmask(LIST, MAP);
  assert.equal(shown.includes("Jane Doe"), true);
  assert.equal(shown.includes("jane@example.com"), true);
  assert.equal(shown.includes("315-555-0100"), true);
  assert.equal(shown.includes("12 Main St"), true);
  assert.equal(shown.includes("[Person_1"), false);
  assert.equal(shown.includes("[Email_1"), false);
  assert.equal(shown.includes(": me"), false);
  assert.equal(shown.includes(": personal"), false);
});

test("a tag without brackets still drops the hint suffix", () => {
  assert.equal(r.unmask("Name: Person_1: me", MAP), "Name: Jane Doe");
  assert.equal(r.unmask("Email: Email_1: personal", MAP), "Email: jane@example.com");
  assert.equal(r.unmask("Hello, [Person_1]!", MAP), "Hello, Jane Doe!");
  assert.equal(r.unmask("Phone: [Phone_1: US]", MAP), "Phone: 315-555-0100");
});

test("a split tag still matches when the pieces are joined", () => {
  const joined = "[" + "Person_1: me" + "]";
  assert.equal(r.unmask(joined, MAP), "Jane Doe");
});

test("known values become tags when real text is still on screen", () => {
  const map = { "[SSN_1]": "123-45-6789", "[Bank_1]": "double oh seven" };
  assert.equal(r.maskValues("My SSN is 123-45-6789", map), "My SSN is [SSN_1]");
  assert.equal(r.maskValues("Access code: double oh seven", map), "Access code: [Bank_1]");
});

test("a tag with no stored value is reported", () => {
  const missing = r.missingTokens("Unknown [Person_9: stranger] and [Person_1: me]", MAP);
  assert.deepEqual(missing, ["[Person_9]"]);
});
