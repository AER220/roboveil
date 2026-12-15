const test = require("node:test");
const assert = require("node:assert/strict");
require("./extension/names.js");
const rv = require("./extension/redact.js");
const st = require("./extension/standin.js");

test("a stand-in stays the same and is never the real value", () => {
  const chat = st.emptyChat("https://chatgpt.com/c/abc");
  const name = { entityType: "PERSON", value: "Samuel Tabi", placeholder: "[NAME_1]" };
  const first = st.standinFor(name, chat);
  const second = st.standinFor(name, chat);
  assert.equal(first, second);
  assert.notEqual(first.toLowerCase(), "samuel tabi");
  assert.equal(first.split(" ").length, 2);
  assert.equal(st.genderOf("Samuel"), "m");
  assert.equal(st.genderOf(first.split(" ")[0]), "m");
  const secret = st.standinFor({ entityType: "SECRET", value: "sk-test", placeholder: "[SECRET_1]" }, chat);
  assert.equal(secret, "");
});

test("phones, cards, ssn, and dates keep their shape", () => {
  const chat = st.emptyChat("https://chatgpt.com/c/abc");
  const phone = st.standinFor({ entityType: "PHONE_NUMBER", value: "+237 6 77 12 34 56", placeholder: "[PHONE_1]" }, chat);
  assert.ok(phone.startsWith("+237"));
  assert.equal(phone.replace(/\D/g, "").length, 12);
  assert.notEqual(phone.replace(/\D/g, ""), "237677123456");
  const uk = st.standinFor({ entityType: "PHONE_NUMBER", value: "+44 20 7946 0958", placeholder: "[PHONE_2]" }, chat);
  assert.ok(uk.startsWith("+44"));
  assert.notEqual(uk.replace(/\D/g, ""), "442079460958");
  const card = st.standinFor({ entityType: "CREDIT_CARD", value: "4111 1111 1111 1111", placeholder: "[CARD_1]" }, chat);
  assert.notEqual(card.replace(/\D/g, ""), "4111111111111111");
  assert.equal(st.luhnOk(card.replace(/\D/g, "")), true);
  const ssn = st.standinFor({ entityType: "US_SSN", value: "123-45-6789", placeholder: "[SSN_1]" }, chat);
  assert.ok(/^9\d{2}-\d{2}-\d{4}$/.test(ssn));
  assert.notEqual(ssn, "123-45-6789");
  const dob = st.standinFor({ entityType: "DATE_OF_BIRTH", value: "04/12/1995", placeholder: "[DOB_1]" }, chat);
  assert.equal(st.standinFor({ entityType: "DATE_OF_BIRTH", value: "04/12/1995", placeholder: "[DOB_1]" }, chat), dob);
  assert.notEqual(dob, "04/12/1995");
  const email = st.standinFor({ entityType: "EMAIL_ADDRESS", value: "jane@example.com", placeholder: "[EMAIL_1]" }, chat);
  assert.match(email, /@example\.com$/);
  assert.notEqual(email, "jane@example.com");
});

test("replies round trip, including a first name and a case change", () => {
  const chat = st.emptyChat("https://chatgpt.com/c/abc");
  const full = st.standinFor({ entityType: "PERSON", value: "Samuel Tabi", placeholder: "[NAME_1]" }, chat);
  const map = st.screenMap(chat, { "[NAME_1]": "Samuel Tabi" });
  assert.equal(rv.revealText("Hello " + full, map), "Hello Samuel Tabi");
  const first = full.split(" ")[0];
  assert.equal(rv.revealText("Thanks " + first, map), "Thanks Samuel");
  assert.equal(rv.revealText("THANKS " + first.toUpperCase(), map), "THANKS SAMUEL");
  assert.equal(rv.revealText("See [NAME_1]", map), "See Samuel Tabi");
});
