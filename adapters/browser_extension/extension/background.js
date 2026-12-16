/* Service worker. Built-in redaction always runs in this browser.
   The local Python bridge is optional. It is used when it answers, and only
   counts are posted to it. Real values stay in session storage. */

importScripts("names.js", "api.js", "redact.js", "hints.js", "standin.js", "book.js", "composer.js");

var CORE = "http://127.0.0.1:8787";
var memory = RoboVeilRedact.emptyMemory();
var sessionCount = 0;
var sends = [];
var mode = "builtin";
var enabled = true;
var swap = true;
var nerBackend = "";

var ready = (async function () {
  try {
  var local = await RoboVeilApi.storageGet("local", { enabled: true, swap: true, useCore: false });
  var saved = await RoboVeilApi.storageGet("session", null);
  enabled = local.enabled !== false;
  swap = local.swap !== false;
  useCore = local.useCore === true;
  if (Array.isArray(local.customWords)) customWords = local.customWords.slice(0, 40);
  if (local.workTerms && typeof local.workTerms === "object") {
    workTerms.company = String(local.workTerms.company || "");
    workTerms.client = String(local.workTerms.client || "");
    workTerms.project = String(local.workTerms.project || "");
  }
  if (local.positions && typeof local.positions === "object") positions = local.positions;
  if (local.panelBox && typeof local.panelBox === "object") {
    panelBox = RoboVeilComposer.clampPanel(local.panelBox, { width: 1280, height: 800 });
  }
  style = local.style === "standin" ? "standin" : "smart";
  if (local.style === "placeholder") hintLevel = "off";
  else hintLevel = local.hintLevel === "off" || local.hintLevel === "rich" ? local.hintLevel : "light";
  copyReal = local.copyReal !== false;
  passphraseLock = local.passphraseLock === true;
  bookWrap = local.bookWrap || null;
  var cipher = local.bookCipher && local.bookCipher.iv && local.bookCipher.data ? local.bookCipher : null;
  bookCipher = cipher;
  if (passphraseLock) {
    bookKey = saved.unlockedKey || "";
    locked = !bookKey;
  } else {
    bookKey = local.bookKey || "";
    locked = false;
  }
  if (cipher && !passphraseLock && !bookKey) {
    bookBroken = true;
    locked = true;
    book = RoboVeilBook.emptyBook();
  } else if (!locked && cipher) {
    try { book = await RoboVeilBook.decrypt(cipher, bookKey); }
    catch (err) {
      bookBroken = true;
      book = RoboVeilBook.emptyBook();
    }
  } else {
    book = RoboVeilBook.emptyBook();
    if (!passphraseLock && !bookKey) bookKey = await RoboVeilBook.createKey();
  }
  applyBookToMemory();
  if (typeof local.sessionCount === "number") sessionCount = local.sessionCount;
  if (typeof saved.sessionCount === "number") sessionCount = Math.max(sessionCount, saved.sessionCount);
  var storedRows = Object.keys((book && book.byReal) || {}).length;
  if (storedRows > sessionCount) sessionCount = storedRows;
  if (Array.isArray(saved.sends) && saved.sends.length) sends = saved.sends.slice(-12).map(rehydrateSend);
  bookReady = true;
  if (!locked && !bookBroken && RoboVeilBook.migrate(book, saved)) await saveBook();
  } catch (err) {
    bookBroken = true;
    locked = true;
    book = RoboVeilBook.emptyBook();
    bookReady = true;
    try { console.error("[RoboVeil] identity book did not open", err && err.message ? err.message : err); } catch (e) {}
  }
})();

function paintBadge() {
  var root = RoboVeilApi.api();
  if (!root || !root.action) return;
  var text = "IN";
  var color = "#0b4f8a";
  if (!enabled) {
    text = "OFF";
    color = "#4b5563";
  } else if (mode === "core") {
    text = "CORE";
    color = "#0d6b4c";
  }
  try {
    root.action.setBadgeText({ text: text });
    root.action.setBadgeBackgroundColor({ color: color });
  } catch (err) { /* Firefox may lack a badge on some pages. */ }
}

var useCore = false;
var customWords = [];
var workTerms = { company: "", client: "", project: "" };
var positions = {};
var panelBox = { w: 420, h: 560, font: 14 };
var style = "smart";
var hintLevel = "light";
var copyReal = true;
var passphraseLock = false;
var locked = false;
var bookKey = "";
var bookWrap = null;
var bookCipher = null;
var book = RoboVeilBook.emptyBook();
var bookReady = false;
var bookBroken = false;
var allowShrink = false;

function localState() {
  var state = {
    enabled: enabled,
    swap: swap,
    useCore: useCore,
    customWords: customWords,
    workTerms: workTerms,
    positions: positions,
    panelBox: panelBox,
    style: style,
    hintLevel: hintLevel,
    copyReal: copyReal,
    passphraseLock: passphraseLock,
    sessionCount: sessionCount
  };
  if (bookReady && !bookBroken) {
    state.bookKey = passphraseLock ? "" : (bookKey || "");
    state.bookWrap = passphraseLock ? bookWrap : null;
    state.bookCipher = bookCipher;
  }
  return state;
}

async function protectBook() {
  if (!bookReady || bookBroken) return;
  if (bookCipher && bookCipher.data && Object.keys((book && book.byReal) || {}).length && !allowShrink) return;
  var current = await RoboVeilApi.storageGet("local", null);
  var stored = current.bookCipher && current.bookCipher.data ? current.bookCipher : null;
  if (!stored) return;
  var key = current.bookKey || "";
  if (!key) {
    bookCipher = stored;
    bookBroken = true;
    return;
  }
  try {
    var existing = await RoboVeilBook.decrypt(stored, key);
    var storedRows = Object.keys(existing.byReal || {}).length;
    var haveRows = Object.keys((book && book.byReal) || {}).length;
    if (!allowShrink && storedRows > haveRows) {
      book = existing;
      bookKey = key;
      bookCipher = stored;
      applyBookToMemory();
      if (storedRows > sessionCount) sessionCount = storedRows;
    }
  } catch (err) {
    if (!bookCipher || !bookCipher.data) {
      bookCipher = stored;
      bookBroken = true;
    }
  }
}

function writeLocal() {
  return ready.then(function () {
    return protectBook().then(function () {
      if (bookBroken) return;
      return RoboVeilApi.storageSet("local", localState());
    });
  });
}

function applyBookToMemory() {
  memory = RoboVeilRedact.emptyMemory();
  RoboVeilBook.rows(book || { byReal: {} }).forEach(function (row) {
    if (!row.placeholder) return;
    var label = row.placeholder.replace(/^\[/, "").replace(/_\d+\]$/, "");
    memory.map[row.placeholder] = row.value;
    memory.byValue[label + "\n" + row.value] = row.placeholder;
    memory.types[row.placeholder] = row.entityType;
    var num = parseInt(String(row.placeholder).split("_").pop(), 10);
    if (!isNaN(num)) memory.counters[label] = Math.max(memory.counters[label] || 0, num);
  });
}

function rehydrateSend(send) {
  var next = Object.assign({}, send);
  next.items = (send.items || []).map(function (item) {
    var copy = Object.assign({}, item);
    if (!copy.value && copy.placeholder && memory.map) copy.value = memory.map[copy.placeholder] || "";
    return copy;
  });
  return next;
}

async function saveBook() {
  if (!bookReady || bookBroken || locked || !bookKey || !book) return;
  await protectBook();
  if (bookBroken || locked || !bookKey || !book) return;
  bookCipher = await RoboVeilBook.encrypt(book, bookKey);
  allowShrink = false;
  await RoboVeilApi.storageSet("local", localState());
  if (passphraseLock) {
    await RoboVeilApi.storageSet("session", { unlockedKey: bookKey, sessionCount: sessionCount, sends: sends.slice(0, 5) });
  }
}

function wordList() {
  var out = [];
  function add(word) {
    var clean = String(word || "").trim();
    if (clean.length < 3) return;
    var low = clean.toLowerCase();
    if (out.some(function (item) { return item.toLowerCase() === low; })) return;
    out.push(clean);
  }
  customWords.forEach(add);
  add(workTerms.company);
  add(workTerms.client);
  add(workTerms.project);
  return out;
}
var coreUp = false;

async function probeCore() {
  if (!useCore) {
    mode = "builtin";
    return false;
  }
  try {
    var response = await fetch(CORE + "/health", { cache: "no-store", signal: AbortSignal.timeout(200) });
    if (!response.ok) throw new Error("health");
    var body = await response.json();
    mode = "core";
    coreUp = true;
    nerBackend = body.ner_backend || "";
    return true;
  } catch (err) {
    mode = "builtin";
    coreUp = false;
    nerBackend = "";
    return false;
  }
}

async function persist() {
  await saveBook();
  var slim = sends.slice(-12).map(function (send) {
    var copy = Object.assign({}, send);
    copy.items = (send.items || []).map(function (item) {
      return {
        placeholder: item.placeholder,
        entityType: item.entityType,
        outgoing: item.outgoing || "",
        provider: item.provider || ""
      };
    });
    return copy;
  });
  await RoboVeilApi.storageSet("session", {
    sessionCount: sessionCount,
    sends: slim,
    unlockedKey: passphraseLock ? bookKey : ""
  });
  await RoboVeilApi.storageSet("local", localState());
}

function sumCounts(results) {
  var counts = {};
  results.forEach(function (result) {
    Object.keys(result.counts || {}).forEach(function (key) {
      counts[key] = (counts[key] || 0) + result.counts[key];
    });
  });
  return counts;
}

function itemsIn(original, redacted) {
  var items = [];
  Object.keys(memory.map || {}).forEach(function (token) {
    if (!redacted || redacted.indexOf(token) < 0) return;
    var value = memory.map[token];
    if (!value || original.indexOf(value) < 0) return;
    items.push({
      placeholder: token,
      entityType: (memory.types && memory.types[token]) || "ID",
      value: value,
      provider: (memory.providers && memory.providers[token]) || ""
    });
  });
  items.sort(function (a, b) { return original.indexOf(a.value) - original.indexOf(b.value); });
  return items;
}

async function logEvent(counts, host) {
  var total = Object.keys(counts).reduce(function (n, key) { return n + counts[key]; }, 0);
  if (!total || mode !== "core") return;
  var payload = RoboVeilComposer.bridgeEventFromSend({ items: Object.keys(counts).map(function (key) {
    return { entityType: key, placeholder: "", value: "" };
  }) }, host, "core");
  payload.counts = counts;
  try {
    await fetch(CORE + "/api/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(1500)
    });
  } catch (err) { /* Built-in mode still redacts if the bridge drops. */ }
}

async function redactWithCore(texts) {
  var response = await fetch(CORE + "/api/redact", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ texts: texts }),
    signal: AbortSignal.timeout(8000)
  });
  if (!response.ok) throw new Error("redact");
  var body = await response.json();
  if (!body.results || body.results.length !== texts.length) throw new Error("redact");
  nerBackend = body.ner_backend || nerBackend;
  return texts.map(function (text, index) {
    var stable = RoboVeilRedact.stabilize(text, body.results[index], memory);
    if (!stable.ok) return RoboVeilRedact.applySpans(text, RoboVeilRedact.fallbackSpans(text, wordList()), memory);
    return stable;
  });
}

function redactWithBuiltin(texts) {
  return texts.map(function (text) {
    return RoboVeilRedact.applySpans(text, RoboVeilRedact.fallbackSpans(text, wordList()), memory);
  });
}

function hiddenList() {
  var wanted = {};
  sends.forEach(function (send) {
    (send.items || []).forEach(function (item) { if (item.placeholder) wanted[item.placeholder] = 1; });
  });
  return RoboVeilBook.rows(book || { byReal: {} }).filter(function (row) {
    return !Object.keys(wanted).length || wanted[row.placeholder];
  });
}

function screenFor() {
  return RoboVeilStandin.screenMap(book, memory.map);
}

function applyStyle(original, result) {
  var chat = book;
  var items = itemsIn(original, result.redacted);
  var redacted = result.redacted;
  items.forEach(function (item) {
    var outgoing = item.placeholder;
    var id = (item.entityType || "ID") + "\n" + item.value;
    if (item.entityType !== "SECRET") {
      var fake = RoboVeilStandin.standinFor(item, chat, original);
      if (style === "standin" && fake) outgoing = fake;
    }
    if (!chat.byReal[id]) {
      chat.byReal[id] = { outgoing: outgoing, token: item.placeholder, type: item.entityType, value: item.value, hint: "" };
    }
    var row = chat.byReal[id];
    row.token = item.placeholder;
    if (!row.hint) {
      row.hint = RoboVeilHints.derive({
        entityType: item.entityType,
        value: item.value,
        text: original,
        provider: item.provider || "",
        level: "rich"
      });
    }
    if (style !== "standin" || item.entityType === "SECRET" || !outgoing || outgoing === item.placeholder) {
      outgoing = RoboVeilHints.formatTag(item.placeholder, row.hint, hintLevel);
    }
    if (outgoing !== item.placeholder) redacted = redacted.split(item.placeholder).join(outgoing);
    item.outgoing = outgoing;
    if (style === "standin" && item.entityType !== "SECRET" && outgoing && outgoing.charAt(0) !== "[") row.outgoing = outgoing;
  });
  redacted = RoboVeilHints.aliasKnownNames(redacted, chat, hintLevel);
  return { redacted: redacted, counts: result.counts, added: result.added, items: items };
}

async function redactTexts(texts, host, chatKey) {
  await ready;
  if (!enabled) {
    return {
      ok: true,
      enabled: false,
      swap: swap,
      mode: "off",
      results: texts.map(function (text) {
        return { redacted: text, counts: {}, added: 0, items: [] };
      }),
      sessionCount: sessionCount,
      map: memory.map,
      screenMap: screenFor(chatKey),
      style: style,
      hidden: hiddenList(chatKey),
      sends: sends
    };
  }
  var t0 = (typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now();
  var coreReady = useCore ? await probeCore() : false;
  var results;
  if (coreReady) {
    try {
      results = await redactWithCore(texts);
      mode = "core";
    } catch (err) {
      mode = "builtin";
      results = redactWithBuiltin(texts);
    }
  } else {
    results = redactWithBuiltin(texts);
  }
  var ms = Math.round(((typeof performance !== "undefined" && performance.now) ? performance.now() : Date.now()) - t0);
  var counts = sumCounts(results);
  var added = Object.keys(counts).reduce(function (n, key) { return n + counts[key]; }, 0);
  sessionCount += added;
  await logEvent(counts, host);
  var packed = results.map(function (result, index) {
    return applyStyle(texts[index], result, chatKey);
  });
  await persist();
  paintBadge();
  return {
    ok: true,
    enabled: true,
    swap: swap,
    mode: mode,
    ms: ms,
    nerBackend: nerBackend,
    results: packed,
    sessionCount: sessionCount,
    map: memory.map,
    screenMap: screenFor(chatKey),
    style: style,
    hidden: hiddenList(chatKey),
    sends: sends
  };
}

async function receiptSnapshot() {
  if (!(await probeCore())) return null;
  try {
    var response = await fetch(CORE + "/api/receipt", { cache: "no-store", signal: AbortSignal.timeout(1500) });
    if (!response.ok) return null;
    return await response.json();
  } catch (err) {
    return null;
  }
}

function publicStatus(receipt, chatKey) {
  return {
    ok: true,
    enabled: enabled,
    swap: swap,
    mode: enabled ? mode : "off",
    style: style,
    hintLevel: hintLevel,
    copyReal: copyReal,
    locked: locked,
    passphraseLock: passphraseLock,
    nerBackend: nerBackend,
    sessionCount: Math.max(sessionCount, Object.keys((book && book.byReal) || {}).length),
    bookBroken: bookBroken === true,
    sends: sends,
    hidden: hiddenList(),
    book: RoboVeilBook.rows(book || { byReal: {} }),
    screenMap: screenFor(),
    customWords: customWords,
    workTerms: workTerms,
    positions: positions,
    panelBox: panelBox,
    receipt: receipt || null
  };
}

async function importBackup(file) {
  var payload = RoboVeilBook.parseFile(file);
  var incoming = await RoboVeilBook.decrypt(payload, bookKey);
  RoboVeilBook.merge(book, incoming);
  applyBookToMemory();
  await persist();
}

async function unlockWith(passphrase) {
  if (!bookWrap) return false;
  try {
    bookKey = await RoboVeilBook.unwrapKey(bookWrap, passphrase);
    if (bookCipher) book = await RoboVeilBook.decrypt(bookCipher, bookKey);
    locked = false;
    applyBookToMemory();
    await persist();
    return true;
  } catch (err) {
    locked = true;
    return false;
  }
}

async function setPassphrase(enable, passphrase) {
  if (enable) {
    if (!passphrase || !bookKey) return false;
    bookWrap = await RoboVeilBook.wrapKey(bookKey, passphrase);
    passphraseLock = true;
    locked = false;
    await persist();
    return true;
  }
  if (locked) return false;
  passphraseLock = false;
  bookWrap = null;
  await persist();
  return true;
}

var root = RoboVeilApi.api();
if (root && root.runtime && root.runtime.onMessage) {
  root.runtime.onMessage.addListener(function (message, sender, sendResponse) {
    if (!message || !message.type) return;
    if (message.type === "redact") {
      var texts = Array.isArray(message.texts) ? message.texts.filter(function (item) { return typeof item === "string"; }) : [];
      redactTexts(texts, typeof message.host === "string" ? message.host : "", typeof message.chat === "string" ? message.chat.slice(0, 300) : "").then(sendResponse).catch(function (err) {
        sendResponse({ ok: false, error: String(err && err.message || err) });
      });
      return true;
    }
    if (message.type === "status") {
      ready.then(function () {
        var chatKey = typeof message.chat === "string" ? message.chat.slice(0, 300) : "";
        if (!message.receipt || !useCore) {
          paintBadge();
          sendResponse(publicStatus(null, chatKey));
          return;
        }
        return receiptSnapshot().then(function (receipt) {
          paintBadge();
          sendResponse(publicStatus(receipt, chatKey));
        });
      }).catch(function () { sendResponse(publicStatus(null, "")); });
      return true;
    }
    if (message.type === "setEnabled") {
      enabled = message.enabled !== false;
      writeLocal().then(function () {
        paintBadge();
        sendResponse({ ok: true, enabled: enabled, swap: swap });
      });
      return true;
    }
    if (message.type === "setSwap") {
      swap = message.swap !== false;
      writeLocal().then(function () {
        sendResponse({ ok: true, enabled: enabled, swap: swap });
      });
      return true;
    }
    if (message.type === "setCopy") {
      copyReal = message.copyReal !== false;
      writeLocal().then(function () {
        sendResponse({ ok: true, copyReal: copyReal });
      });
      return true;
    }
    if (message.type === "setStyle") {
      style = message.style === "standin" ? "standin" : "smart";
      writeLocal().then(function () {
        sendResponse({ ok: true, style: style, hintLevel: hintLevel });
      });
      return true;
    }
    if (message.type === "setHintLevel") {
      hintLevel = message.hintLevel === "off" || message.hintLevel === "rich" ? message.hintLevel : "light";
      writeLocal().then(function () {
        sendResponse({ ok: true, hintLevel: hintLevel });
      });
      return true;
    }
    if (message.type === "setHint") {
      var rowId = String(message.id || "");
      if (book.byReal[rowId]) {
        book.byReal[rowId].hint = String(message.hint || "").slice(0, 80);
        persist().then(function () { sendResponse({ ok: true, book: RoboVeilBook.rows(book) }); });
      } else sendResponse({ ok: false });
      return true;
    }
    if (message.type === "forgetBook") {
      if (!locked && book && RoboVeilBook.forget(book, String(message.id || ""))) {
        allowShrink = true;
        applyBookToMemory();
        persist().then(function () { sendResponse({ ok: true, book: RoboVeilBook.rows(book) }); });
      } else sendResponse({ ok: false });
      return true;
    }
    if (message.type === "exportBook") {
      if (locked || !bookCipher) {
        sendResponse({ ok: false, locked: locked });
        return true;
      }
      sendResponse({ ok: true, file: RoboVeilBook.exportFile(bookCipher) });
      return true;
    }
    if (message.type === "importBook") {
      if (locked || !bookKey) {
        sendResponse({ ok: false, locked: true });
        return true;
      }
      importBackup(String(message.file || "")).then(function () {
        sendResponse({ ok: true, book: RoboVeilBook.rows(book) });
      }).catch(function () { sendResponse({ ok: false }); });
      return true;
    }
    if (message.type === "unlockBook") {
      unlockWith(String(message.passphrase || "")).then(function (ok) {
        sendResponse({ ok: ok, locked: locked });
      });
      return true;
    }
    if (message.type === "setPassphrase") {
      setPassphrase(message.enable === true, String(message.passphrase || "")).then(function (ok) {
        sendResponse({ ok: ok, passphraseLock: passphraseLock, locked: locked });
      });
      return true;
    }
    if (message.type === "setPanel") {
      panelBox = RoboVeilComposer.clampPanel(message.panel || {}, { width: 1280, height: 800 });
      writeLocal().then(function () {
        sendResponse({ ok: true, panelBox: panelBox });
      });
      return true;
    }
    if (message.type === "setPlace") {
      var host = typeof message.host === "string" ? message.host.slice(0, 200) : "";
      var spot = message.place || {};
      if (host) {
        positions[host] = {
          x: typeof spot.x === "number" ? spot.x : null,
          y: typeof spot.y === "number" ? spot.y : null,
          docked: spot.docked === true
        };
      }
      writeLocal().then(function () {
        sendResponse({ ok: true });
      });
      return true;
    }
    if (message.type === "setCustom") {
      customWords = Array.isArray(message.customWords) ? message.customWords.map(String).slice(0, 40) : customWords;
      if (message.workTerms && typeof message.workTerms === "object") {
        workTerms = {
          company: String(message.workTerms.company || ""),
          client: String(message.workTerms.client || ""),
          project: String(message.workTerms.project || "")
        };
      }
      writeLocal().then(function () {
        sendResponse({ ok: true, customWords: customWords, workTerms: workTerms });
      });
      return true;
    }
    if (message.type === "recordKept") {
      var record = RoboVeilComposer.buildKeptRecord(message.record || {});
      record.id = String(Date.now());
      sends = RoboVeilComposer.collapseKept(sends, record);
      persist().then(function () { sendResponse({ ok: true, sends: sends, sessionCount: sessionCount }); });
      return true;
    }
    if (message.type === "clearKept") {
      sends = [];
      persist().then(function () { sendResponse({ ok: true, sends: sends }); });
      return true;
    }
    if (message.type === "getMap") {
      var mapChat = typeof message.chat === "string" ? message.chat.slice(0, 300) : "";
      ready.then(function () {
        sendResponse({
          ok: true,
          map: screenFor(mapChat),
          mode: mode,
          enabled: enabled,
          swap: swap,
          style: style
        });
      });
      return true;
    }
  });
}

ready.then(function () {
  paintBadge();
  if (useCore) return probeCore().then(paintBadge);
});

if (root && root.commands && root.commands.onCommand) {
  root.commands.onCommand.addListener(function (command) {
    if (command !== "toggle-panel" || !root.tabs) return;
    var query = root.tabs.query({ active: true, currentWindow: true });
    if (!query || !query.then) return;
    query.then(function (tabs) {
      if (!tabs || !tabs[0]) return;
      var sent = root.tabs.sendMessage(tabs[0].id, { type: "togglePanel" });
      if (sent && sent.catch) sent.catch(function () {});
    }).catch(function () {});
  });
}
