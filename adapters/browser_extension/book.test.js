const test = require("node:test");
const assert = require("node:assert/strict");
const book = require("./extension/book.js");
const st = require("./extension/standin.js");

async function savedPair() {
  const identity = book.emptyBook();
  const key = await book.createKey();
  st.standinFor({ entityType: "PERSON", value: "Samuel Tabi", placeholder: "[NAME_3]" }, identity, "hello");
  identity.byReal["PERSON\nSamuel Tabi"].token = "[NAME_3]";
  const cipher = await book.encrypt(identity, key);
  return { key: key, cipher: cipher, outgoing: identity.byReal["PERSON\nSamuel Tabi"].outgoing };
}

test("the book survives a simulated restart and stays the same on every site", async () => {
  const first = await savedPair();
  const store = { bookKey: first.key, bookCipher: first.cipher };
  assert.equal(JSON.stringify(store).indexOf("Samuel Tabi") >= 0, false);
  const loaded = await book.decrypt(store.bookCipher, store.bookKey);
  const again = st.standinFor({ entityType: "PERSON", value: "Samuel Tabi", placeholder: "[NAME_3]" }, loaded, "other site");
  assert.equal(again, first.outgoing);
  assert.equal(loaded.byReal["PERSON\nSamuel Tabi"].token, "[NAME_3]");
  const claude = st.standinFor({ entityType: "PERSON", value: "Samuel Tabi", placeholder: "[NAME_3]" }, loaded, "claude");
  assert.equal(claude, again);
});

test("forget removes one row and the backup round trip stays encrypted", async () => {
  const first = await savedPair();
  const loaded = await book.decrypt(first.cipher, first.key);
  assert.equal(book.forget(loaded, "PERSON\nSamuel Tabi"), true);
  assert.equal(loaded.byReal["PERSON\nSamuel Tabi"], undefined);
  const file = book.exportFile(await book.encrypt(loaded, first.key));
  assert.equal(file.indexOf("Samuel Tabi") >= 0, false);
  const restored = await book.decrypt(book.parseFile(file), first.key);
  assert.equal(restored.byReal["PERSON\nSamuel Tabi"], undefined);
  const incoming = book.emptyBook();
  st.standinFor({ entityType: "EMAIL_ADDRESS", value: "sam@lab.test", placeholder: "[EMAIL_1]" }, incoming, "");
  book.merge(restored, incoming);
  assert.ok(restored.byReal["EMAIL_ADDRESS\nsam@lab.test"]);
});

test("a passphrase wrap does not store the real value", async () => {
  const first = await savedPair();
  const wrap = await book.wrapKey(first.key, "correct horse");
  const store = { bookWrap: wrap, bookCipher: first.cipher, passphraseLock: true };
  assert.equal(JSON.stringify(store).indexOf("Samuel Tabi") >= 0, false);
  assert.equal(store.bookKey, undefined);
  const key = await book.unwrapKey(wrap, "correct horse");
  const loaded = await book.decrypt(first.cipher, key);
  assert.equal(loaded.byReal["PERSON\nSamuel Tabi"].outgoing, first.outgoing);
});

test("a 1.1.0 session map migrates into the book and the cipher stays unreadable", async () => {
  const identity = book.emptyBook();
  const session = {
    byValue: { "NAME\nJane Doe": "[NAME_1]" },
    counters: { NAME: 1 },
    map: { "[NAME_1]": "Jane Doe", "[EMAIL_1]": "jane@example.com" },
    types: { "[NAME_1]": "PERSON", "[EMAIL_1]": "EMAIL_ADDRESS" },
    sessionCount: 2,
    sends: [{ items: [{ placeholder: "[NAME_1]", value: "Jane Doe" }] }]
  };
  assert.equal(book.migrate(identity, session), true);
  assert.equal(identity.byReal["PERSON\nJane Doe"].token, "[NAME_1]");
  assert.equal(identity.byReal["EMAIL_ADDRESS\njane@example.com"].value, "jane@example.com");
  assert.equal(book.migrate(identity, session), false);
  const key = await book.createKey();
  const cipher = await book.encrypt(identity, key);
  const stored = JSON.stringify({ bookKey: key, bookCipher: cipher });
  assert.equal(stored.includes("Jane Doe"), false);
  assert.equal(stored.includes("jane@example.com"), false);
});

test("a session map migrates into the book once", () => {
  const identity = book.emptyBook();
  const changed = book.migrate(identity, {
    map: { "[NAME_3]": "Samuel Tabi" },
    types: { "[NAME_3]": "PERSON" },
    chats: {}
  });
  assert.equal(changed, true);
  assert.equal(identity.byReal["PERSON\nSamuel Tabi"].token, "[NAME_3]");
  assert.equal(book.migrate(identity, { map: { "[NAME_3]": "Samuel Tabi" }, types: { "[NAME_3]": "PERSON" } }), false);
});
