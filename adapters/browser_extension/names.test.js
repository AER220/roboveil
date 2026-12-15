const test = require("node:test");
const assert = require("node:assert/strict");
require("./extension/names.js");
const rv = require("./extension/redact.js");

function redact(text) {
  const mem = rv.emptyMemory();
  return rv.applySpans(text, rv.fallbackSpans(text), mem).redacted;
}

const PASTE = [
  "Jaime Banks",
  "Edouard Agbor",
  "Katchmar-Wilhelm Professor",
  "banks@syr.edu",
  "Hinds Hall, Syracuse, NY 13244"
].join("\n");

test("cue phrase keeps a name with extra spaces", () => {
  const out = redact("Hi my name is  Jane Doe");
  assert.equal(out.includes("Jane Doe"), false);
  assert.match(out, /\[Person_1\]/);
});

test("signature block swaps names, email, and postal line", () => {
  const out = redact(PASTE);
  assert.equal(out.includes("Jaime Banks"), false);
  assert.equal(out.includes("Edouard Agbor"), false);
  assert.equal(out.includes("Katchmar-Wilhelm"), false);
  assert.equal(out.includes("banks@syr.edu"), false);
  assert.equal(out.includes("13244"), false);
  assert.match(out, /\[Person_/);
  assert.match(out, /\[Email_/);
  assert.match(out, /\[Address_/);
});

test("the same name keeps the same placeholder", () => {
  const mem = rv.emptyMemory();
  const a = rv.applySpans("my name is Jane Doe", rv.fallbackSpans("my name is Jane Doe"), mem);
  const b = rv.applySpans("my name is Jane Doe", rv.fallbackSpans("my name is Jane Doe"), mem);
  assert.equal(a.redacted.includes("[Person_1]"), true);
  assert.equal(b.redacted.includes("[Person_1]"), true);
  assert.equal(b.redacted.includes("[Person_2]"), false);
});

test("ordinary capitalized phrases are not names", () => {
  ["Syracuse University", "ChatGPT", "Monday morning", "See you in March"].forEach(function (sample) {
    const out = redact(sample);
    assert.equal(out, sample, sample);
  });
});
