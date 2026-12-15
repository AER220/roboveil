/* Identity book. One stand-in and one placeholder number per real value.
   The saved form is AES-GCM ciphertext. Real values are not written in the clear. */
(function (root, factory) {
  var api = factory();
  if (typeof document === "undefined" && typeof module !== "undefined" && module.exports) module.exports = api;
  root.RoboVeilBook = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  var ITERATIONS = 100000;

  function emptyBook() {
    var seed = 2166136261;
    try {
      var buf = new Uint8Array(4);
      crypto.getRandomValues(buf);
      seed = (buf[0] << 24) + (buf[1] << 16) + (buf[2] << 8) + buf[3];
    } catch (err) { seed = 2166136261; }
    var offset = (seed % 700) - 350;
    if (offset === 0) offset = 17;
    return { version: 1, seed: seed >>> 0, offset: offset, byReal: {}, byOut: {}, parts: {}, counters: {} };
  }

  function b64(bytes) {
    var arr = new Uint8Array(bytes);
    var bin = "";
    for (var i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i]);
    return btoa(bin);
  }

  function fromB64(text) {
    var bin = atob(text);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function encode(text) {
    return new TextEncoder().encode(text);
  }

  async function createKey() {
    var key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt", "decrypt"]);
    var raw = await crypto.subtle.exportKey("raw", key);
    return b64(raw);
  }

  async function importKey(keyB64) {
    return crypto.subtle.importKey("raw", fromB64(keyB64), { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
  }

  async function encrypt(book, keyB64) {
    var key = await importKey(keyB64);
    var iv = crypto.getRandomValues(new Uint8Array(12));
    var cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, key, encode(JSON.stringify(book)));
    return { iv: b64(iv), data: b64(cipher) };
  }

  async function decrypt(payload, keyB64) {
    var key = await importKey(keyB64);
    var plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(payload.iv) }, key, fromB64(payload.data));
    var book = JSON.parse(new TextDecoder().decode(plain));
    book.byReal = book.byReal || {};
    book.byOut = book.byOut || {};
    book.parts = book.parts || {};
    book.counters = book.counters || {};
    return book;
  }

  async function derive(passphrase, salt) {
    var base = await crypto.subtle.importKey("raw", encode(passphrase), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt: salt, iterations: ITERATIONS, hash: "SHA-256" },
      base,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  }

  async function wrapKey(keyB64, passphrase) {
    var salt = crypto.getRandomValues(new Uint8Array(16));
    var iv = crypto.getRandomValues(new Uint8Array(12));
    var kek = await derive(passphrase, salt);
    var wrapped = await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, kek, encode(keyB64));
    return { salt: b64(salt), iv: b64(iv), data: b64(wrapped) };
  }

  async function unwrapKey(wrap, passphrase) {
    var kek = await derive(passphrase, fromB64(wrap.salt));
    var plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(wrap.iv) }, kek, fromB64(wrap.data));
    return new TextDecoder().decode(plain);
  }

  function rebuildParts(book) {
    book.parts = {};
    book.byOut = {};
    Object.keys(book.byReal).forEach(function (id) {
      var row = book.byReal[id];
      if (row.outgoing) book.byOut[String(row.outgoing).toLowerCase()] = { value: row.value, token: row.token || "", type: row.type };
      if (row.type === "PERSON" && row.outgoing && row.outgoing.charAt(0) !== "[") {
        var realParts = String(row.value).trim().split(/\s+/);
        var fakeParts = String(row.outgoing).trim().split(/\s+/);
        for (var i = 0; i < realParts.length && i < fakeParts.length; i++) {
          var part = fakeParts[i].toLowerCase();
          if (!book.parts[part]) book.parts[part] = realParts[i];
        }
      }
    });
  }

  function forget(book, id) {
    if (!book.byReal[id]) return false;
    delete book.byReal[id];
    rebuildParts(book);
    return true;
  }

  function rows(book) {
    return Object.keys(book.byReal || {}).map(function (id) {
      var row = book.byReal[id];
      return {
        id: id,
        entityType: row.type || "ID",
        value: row.value,
        outgoing: row.outgoing,
        placeholder: row.token || "",
        hint: row.hint || "",
        standin: row.outgoing && String(row.outgoing).charAt(0) !== "[" ? row.outgoing : "",
        note: row.note || ""
      };
    });
  }

  function migrate(book, session) {
    var changed = false;
    session = session || {};
    var chats = session.chats || {};
    Object.keys(chats).forEach(function (chatId) {
      var chat = chats[chatId] || {};
      Object.keys(chat.byReal || {}).forEach(function (id) {
        if (!book.byReal[id]) {
          book.byReal[id] = chat.byReal[id];
          changed = true;
        }
      });
    });
    var map = session.map || {};
    var types = session.types || {};
    Object.keys(map).forEach(function (token) {
      var value = map[token];
      var type = types[token] || "ID";
      var id = type + "\n" + value;
      if (!book.byReal[id]) {
        book.byReal[id] = { outgoing: token, token: token, type: type, value: value, note: "" };
        changed = true;
      } else if (!book.byReal[id].token) {
        book.byReal[id].token = token;
        changed = true;
      }
    });
    if (changed) rebuildParts(book);
    return changed;
  }

  function exportFile(payload) {
    return JSON.stringify({ format: "roboveil-identity-book", version: 1, iv: payload.iv, data: payload.data });
  }

  function parseFile(text) {
    var body = JSON.parse(text);
    if (!body || body.format !== "roboveil-identity-book" || !body.iv || !body.data) throw new Error("backup");
    return { iv: body.iv, data: body.data };
  }

  function merge(book, incoming) {
    Object.keys(incoming.byReal || {}).forEach(function (id) {
      if (!book.byReal[id]) book.byReal[id] = incoming.byReal[id];
    });
    Object.keys(incoming.counters || {}).forEach(function (label) {
      book.counters[label] = Math.max(book.counters[label] || 0, incoming.counters[label] || 0);
    });
    rebuildParts(book);
  }

  return {
    emptyBook: emptyBook,
    createKey: createKey,
    encrypt: encrypt,
    decrypt: decrypt,
    wrapKey: wrapKey,
    unwrapKey: unwrapKey,
    forget: forget,
    rows: rows,
    migrate: migrate,
    exportFile: exportFile,
    parseFile: parseFile,
    merge: merge,
    rebuildParts: rebuildParts
  };
});
