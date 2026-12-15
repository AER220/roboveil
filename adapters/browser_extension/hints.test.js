const test = require("node:test");
const assert = require("node:assert/strict");
const hints = require("./extension/hints.js");
const rv = require("./extension/redact.js");

const NOW = "2026-12-15T00:00:00Z";
const COUSINS = "My cousin Samuel Tabi is in Cameroon at +237 6 77 12 34 56 and my friend in London is +44 20 7946 0958.";

test("hints use only safe words from the message", () => {
  const person = hints.derive({ entityType: "PERSON", value: "Samuel Tabi", text: COUSINS, level: "light", now: NOW });
  assert.equal(person, "cousin, Cameroon");
  assert.equal(person.includes("Samuel"), false);
  assert.equal(person.includes("Tabi"), false);
  const phone = hints.derive({ entityType: "PHONE_NUMBER", value: "+237 6 77 12 34 56", text: COUSINS, level: "light" });
  assert.equal(phone, "Cameroon mobile");
  assert.equal(/\d/.test(phone), false);
  const uk = hints.derive({ entityType: "PHONE_NUMBER", value: "+44 20 7946 0958", text: COUSINS, level: "light" });
  assert.equal(uk, "UK");
  const work = hints.derive({ entityType: "EMAIL_ADDRESS", value: "banks@syr.edu", text: "email banks@syr.edu", level: "light" });
  assert.equal(work, "work");
  assert.equal(work.includes("syr"), false);
  assert.equal(work.includes("edu"), false);
  const gmail = hints.derive({ entityType: "EMAIL_ADDRESS", value: "ada@gmail.com", text: "ada@gmail.com", level: "light" });
  assert.equal(gmail, "personal Gmail");
  const age = hints.derive({ entityType: "DATE_OF_BIRTH", value: "04/12/1995", text: "born on 04/12/1995", level: "light", now: NOW });
  assert.equal(age, "age 31");
  assert.equal(age.includes("1995"), false);
  const address = hints.derive({ entityType: "US_ADDRESS", value: "12 Main St, Springfield, IL 62704", text: "12 Main St, Springfield, IL 62704", level: "light" });
  assert.equal(address, "Springfield, IL");
  assert.equal(address.includes("Main"), false);
  assert.equal(/\d/.test(address), false);
  const card = hints.derive({ entityType: "CREDIT_CARD", value: "4111 1111 1111 1111", text: "card 4111 1111 1111 1111", level: "light" });
  assert.equal(card, "Visa");
  assert.equal(/\d/.test(card), false);
  const ssn = hints.derive({ entityType: "US_SSN", value: "123-45-6789", text: "ssn 123-45-6789", level: "rich" });
  assert.equal(ssn, "");
  const secret = hints.derive({ entityType: "SECRET", value: "sk-test", provider: "OpenAI", level: "light" });
  assert.equal(secret, "OpenAI key");
  assert.equal(hints.formatTag("[Person_1]", person, "light"), "[Person_1: cousin, Cameroon]");
  assert.equal(hints.formatTag("[SSN_1]", "", "light"), "[SSN_1]");
  assert.equal(hints.formatTag("[Person_1]", person, "off"), "[Person_1]");
});

test("relationship hints include landlord and me", () => {
  const landlord = "to my landlord Robert King at 742 Evergreen Terrace, Springfield, IL 62704";
  assert.equal(hints.derive({ entityType: "PERSON", value: "Robert King", text: landlord, level: "light" }), "landlord");
  assert.equal(hints.derive({ entityType: "PERSON", value: "Jane Doe", text: "from me, Jane Doe", level: "light" }), "me");
  assert.equal(hints.derive({ entityType: "PERSON", value: "Jane Doe", text: "I am Jane Doe", level: "light" }), "me");
  assert.equal(hints.derive({ entityType: "PERSON", value: "Jane Doe", text: "Thanks\nJane Doe", level: "light" }), "me");
  const book = { byReal: { "PERSON\nDaniel Brooks": { type: "PERSON", value: "Daniel Brooks", token: "[Person_1]", hint: "boss" } } };
  const again = hints.aliasKnownNames("Brooks wants the report Friday. Tell Daniel I'm late.", book, "light");
  assert.equal(again.includes("Brooks"), false);
  assert.equal(again.includes("Daniel"), false);
  assert.equal((again.match(/Person_1/g) || []).length, 2);
  assert.equal(again.includes("Friday"), true);
});

test("the hidden list shows the tag in smart mode and the stand-in only in stand-in mode", () => {
  const item = {
    entityType: "PERSON",
    placeholder: "[Person_1]",
    hint: "cousin, Cameroon",
    standin: "Simon Ward"
  };
  assert.equal(hints.shownToAi(item, "smart", "light"), "[Person_1: cousin, Cameroon]");
  assert.equal(hints.shownToAi(item, "standin", "light"), "Simon Ward");
  assert.equal(hints.shownToAi({ entityType: "SECRET", placeholder: "[Secret_1]", hint: "OpenAI key", standin: "sk-test" }, "standin", "light"), "[Secret_1: OpenAI key]");
  assert.equal(hints.groupLabel("PHONE_NUMBER"), "Phones");
  assert.equal(hints.groupLabel("PERSON"), "People");
  assert.equal(hints.groupLabel("SECRET"), "Secrets");
});

test("unmask and copy match the tag with or without the hint", () => {
  const map = { "[Person_1]": "Samuel Tabi", "[Phone_1]": "+237 6 77 12 34 56" };
  assert.equal(rv.unmask("[Person_1: cousin, Cameroon]", map), "Samuel Tabi");
  assert.equal(rv.unmask("[Person_1]", map), "Samuel Tabi");
  assert.equal(rv.unmask("person_1", map), "Samuel Tabi");
  assert.equal(rv.unmask("**[Person_1]**", map), "**Samuel Tabi**");
  assert.equal(rv.unmask("Person_1's", map), "Samuel Tabi's");
  const copied = rv.rewriteClipboard("Hello [Person_1: cousin, Cameroon] at [Phone_1]", "", map);
  assert.equal(copied.plain, "Hello Samuel Tabi at +237 6 77 12 34 56");
  assert.deepEqual(copied.unresolved, []);
  const missed = rv.rewriteClipboard("See [Person_9]", "", map);
  assert.match(missed.plain, /\[Person_9\]/);
  assert.ok(missed.unresolved.length >= 1);
});
