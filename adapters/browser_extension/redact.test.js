const test = require("node:test");
const assert = require("node:assert/strict");
const rv = require("./extension/redact.js");

const SAMPLE = "My name is Jane Doe, email jane@example.com, call 315-555-0100, I live at 12 Main St";

test("fallback redacts the sample sentence and unmask restores it", () => {
  const memory = rv.emptyMemory();
  const spans = rv.fallbackSpans(SAMPLE);
  const types = spans.map((span) => span.entity_type);
  assert.ok(types.includes("PERSON"));
  assert.ok(types.includes("EMAIL_ADDRESS"));
  assert.ok(types.includes("PHONE_NUMBER"));
  assert.ok(types.includes("US_ADDRESS"));
  const applied = rv.applySpans(SAMPLE, spans, memory);
  assert.equal(applied.redacted.includes("Jane Doe"), false);
  assert.equal(applied.redacted.includes("jane@example.com"), false);
  assert.equal(applied.redacted.includes("315-555-0100"), false);
  assert.equal(applied.redacted.includes("12 Main St"), false);
  assert.match(applied.redacted, /\[Person_1\]/);
  assert.match(applied.redacted, /\[Email_1\]/);
  assert.match(applied.redacted, /\[Phone_1\]/);
  assert.match(applied.redacted, /\[Address_1\]/);
  assert.equal(rv.unmask(applied.redacted, memory.map), SAMPLE);
});

test("the same value keeps the same placeholder", () => {
  const memory = rv.emptyMemory();
  const first = "email jane@example.com";
  const second = "email jane@example.com again";
  rv.applySpans(first, rv.fallbackSpans(first), memory);
  const again = rv.applySpans(second, rv.fallbackSpans(second), memory);
  assert.match(again.redacted, /\[Email_1\]/);
  assert.equal(again.redacted.includes("[Email_2]"), false);
  assert.equal(memory.map["[Email_1]"], "jane@example.com");
});

test("unknown placeholders are left alone", () => {
  assert.equal(rv.unmask("Hello [NAME_9]", { "[NAME_1]": "Jane Doe" }), "Hello [NAME_9]");
});

test("unmask accepts the forms a model may write", () => {
  const map = { "[NAME_1]": "Jane Doe" };
  assert.equal(rv.unmask("Hi [NAME_1]", map), "Hi Jane Doe");
  assert.equal(rv.unmask("Hi [name_1]", map), "Hi Jane Doe");
  assert.equal(rv.unmask("Hi NAME_1", map), "Hi Jane Doe");
  assert.equal(rv.unmask("Hi **[NAME_1]**", map), "Hi **Jane Doe**");
  assert.equal(rv.unmask("Hi [NAME_9]", map), "Hi [NAME_9]");
});

test("core markers become stable tokens", () => {
  const memory = rv.emptyMemory();
  const original = "My name is Jane Doe";
  const marker = "\uE0000\uE001";
  const stable = rv.stabilize(original, {
    redacted: "My name is " + marker,
    items: [{ temp: marker, entity_type: "PERSON", label: "NAME", start: 11, end: 19 }]
  }, memory);
  assert.equal(stable.ok, true);
  assert.equal(stable.redacted, "My name is [NAME_1]");
  assert.equal(stable.map["[NAME_1]"], "Jane Doe");
  assert.equal(stable.counts.PERSON, 1);
});

test("card and ssn fallback", () => {
  const text = "ssn 123-45-6789 card 4111-1111-1111-1111";
  const spans = rv.fallbackSpans(text);
  const types = new Set(spans.map((span) => span.entity_type));
  assert.ok(types.has("US_SSN"));
  assert.ok(types.has("CREDIT_CARD"));
  assert.equal(rv.luhnOk("4111111111111111"), true);
  assert.equal(rv.luhnOk("4111111111111112"), false);
});

test("json chat body is rewritten in place", async () => {
  const body = JSON.stringify({
    messages: [{ content: { parts: [SAMPLE] } }]
  });
  const result = await rv.rewritePayload(body, async (texts) => {
    return texts.map((text) => rv.applySpans(text, rv.fallbackSpans(text), rv.emptyMemory()).redacted);
  });
  assert.equal(result.recognized, true);
  assert.equal(result.changed, true);
  const parsed = JSON.parse(result.body);
  const sent = parsed.messages[0].content.parts[0];
  assert.match(sent, /\[Person_1\]/);
  assert.equal(sent.includes("jane@example.com"), false);
  assert.equal(result.body.includes("Jane Doe"), false);
});

test("form body values are rewritten", async () => {
  const inner = JSON.stringify([[SAMPLE]]);
  const body = "f.req=" + encodeURIComponent(inner) + "&at=token";
  const result = await rv.rewritePayload(body, async (texts) => {
    return texts.map((text) => text.replaceAll("Jane Doe", "[Person_1]").replaceAll("jane@example.com", "[Email_1]").replaceAll("315-555-0100", "[Phone_1]").replaceAll("12 Main St", "[Address_1]"));
  });
  assert.equal(result.recognized, true);
  assert.equal(result.changed, true);
  assert.equal(result.body.includes("Jane Doe"), false);
  assert.equal(result.body.endsWith("&at=token") || result.body.includes("at=token"), true);
  const params = new URLSearchParams(result.body);
  const decoded = JSON.parse(params.get("f.req"));
  assert.match(decoded[0][0], /\[Person_1\]/);
});
