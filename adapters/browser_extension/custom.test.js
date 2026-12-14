const test = require("node:test");
const assert = require("node:assert/strict");
require("./extension/names.js");
const rv = require("./extension/redact.js");

function out(text, words) {
  return rv.applySpans(text, rv.fallbackSpans(text, words), rv.emptyMemory()).redacted;
}

test("custom words match whole words only", () => {
  const redacted = out("The Northwind rollout starts Monday", ["Northwind", "the"]);
  assert.equal(redacted.includes("Northwind"), false);
  assert.match(redacted, /\[CUSTOM_1\]/);
  assert.equal(redacted.includes("The"), true);
  assert.equal(out("Northwinds shipped", ["Northwind"]), "Northwinds shipped");
  assert.equal(out("meet northwind", ["Northwind"]).includes("northwind"), false);
});

test("meeting links and a diagnosis next to a name", () => {
  const link = out("join https://zoom.us/j/123?pwd=abc");
  assert.equal(link.includes("zoom.us"), false);
  assert.match(link, /\[MEETING_/);
  const health = out("my name is Jane Doe. diagnosis migraine");
  assert.match(health, /\[HEALTH_/);
  assert.equal(out("diagnosis migraine").includes("diagnosis"), true);
});
