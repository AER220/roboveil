const test = require("node:test");
const assert = require("node:assert/strict");
const rv = require("./extension/redact.js");
const st = require("./extension/standin.js");

test("clipboard rewrite restores stand-ins, placeholders, and case", () => {
  const chat = st.emptyChat("https://chatgpt.com/c/copy");
  const full = st.standinFor({ entityType: "PERSON", value: "Samuel Tabi", placeholder: "[NAME_1]" }, chat, "");
  const map = st.screenMap(chat, { "[NAME_1]": "Samuel Tabi", "[PHONE_1]": "+237 6 77 12 34 56" });
  const first = full.split(" ")[0];
  const plain = "Hello " + first.toUpperCase() + " at [PHONE_1]";
  const html = "<p>Hello " + full + "</p>";
  const out = rv.rewriteClipboard(plain, html, map);
  assert.equal(out.plain, "Hello SAMUEL at +237 6 77 12 34 56");
  assert.match(out.html, /Samuel Tabi/);
  assert.deepEqual(out.unresolved, []);
});

test("an unknown placeholder stays marked and is reported", () => {
  const out = rv.rewriteClipboard("See [NAME_9] tomorrow", "", { "[NAME_1]": "Samuel Tabi" });
  assert.match(out.plain, /\[NAME_9\]/);
  assert.ok(out.unresolved.indexOf("[NAME_9]") >= 0);
});
