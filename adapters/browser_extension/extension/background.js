/* Service worker. Built-in redaction always runs in this browser.
   The local Python bridge is optional. It is used when it answers, and only
   counts are posted to it. Real values stay in session storage. */

importScripts("names.js", "api.js", "redact.js", "standin.js", "composer.js");

var CORE = "http://127.0.0.1:8787";
var memory = RoboVeilRedact.emptyMemory();
var sessionCount = 0;
var sends = [];
var mode = "builtin";
var enabled = true;
var swap = true;
var nerBackend = "";

var ready = (async function () {
  var local = await RoboVeilApi.storageGet("local", { enabled: true, swap: true, useCore: false });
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
  rememberMaps = local.rememberMaps === true;
  style = local.style === "placeholder" ? "placeholder" : "standin";
  if (rememberMaps && local.chats && typeof local.chats === "object") chats = local.chats;
  var saved = await RoboVeilApi.storageGet("session", {});
  if (saved.byValue) memory.byValue = saved.byValue;
  if (saved.counters) memory.counters = saved.counters;
  if (saved.map) memory.map = saved.map;
  if (saved.types) memory.types = saved.types;
  if (saved.providers) memory.providers = saved.providers;
  if (typeof saved.sessionCount === "number") sessionCount = saved.sessionCount;
  if (Array.isArray(saved.sends)) sends = saved.sends.slice(-12);
  if (saved.chats && typeof saved.chats === "object") {
    Object.keys(saved.chats).forEach(function (key) { chats[key] = saved.chats[key]; });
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
var style = "standin";
var rememberMaps = false;
var chats = {};

function localState() {
  return {
    enabled: enabled,
    swap: swap,
    useCore: useCore,
    customWords: customWords,
    workTerms: workTerms,
    positions: positions,
    style: style,
    rememberMaps: rememberMaps,
    chats: rememberMaps ? chats : {}
  };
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
  await RoboVeilApi.storageSet("session", {
    byValue: memory.byValue,
    counters: memory.counters,
    map: memory.map,
    types: memory.types,
    providers: memory.providers || {},
    sessionCount: sessionCount,
    sends: sends.slice(-12),
    chats: chats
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

function chatFor(key) {
  var id = key || "chat";
  if (!chats[id]) chats[id] = RoboVeilStandin.emptyChat(id);
  return chats[id];
}

function hiddenList(chatKey) {
  var chat = chats[chatKey || "chat"];
  if (!chat || !chat.byReal) return [];
  return Object.keys(chat.byReal).map(function (key) {
    var row = chat.byReal[key];
    return {
      entityType: row.type || "ID",
      value: row.value,
      outgoing: row.outgoing,
      placeholder: row.token || ""
    };
  });
}

function screenFor(chatKey) {
  return RoboVeilStandin.screenMap(chats[chatKey || ""] || null, memory.map);
}

function applyStyle(original, result, chatKey) {
  var chat = chatFor(chatKey);
  var items = itemsIn(original, result.redacted);
  var redacted = result.redacted;
  items.forEach(function (item) {
    var outgoing = item.placeholder;
    if (style === "standin" && item.entityType !== "SECRET") {
      var fake = RoboVeilStandin.standinFor(item, chat);
      if (fake) {
        redacted = redacted.split(item.placeholder).join(fake);
        outgoing = fake;
      }
    }
    var id = (item.entityType || "ID") + "\n" + item.value;
    if (!chat.byReal[id]) {
      chat.byReal[id] = { outgoing: outgoing, token: item.placeholder, type: item.entityType, value: item.value };
    }
    item.outgoing = (chat.byReal[id] && chat.byReal[id].outgoing) || outgoing;
  });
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
    rememberMaps: rememberMaps,
    nerBackend: nerBackend,
    sessionCount: sessionCount,
    sends: sends,
    hidden: hiddenList(chatKey),
    screenMap: screenFor(chatKey),
    customWords: customWords,
    workTerms: workTerms,
    positions: positions,
    receipt: receipt || null
  };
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
      RoboVeilApi.storageSet("local", localState()).then(function () {
        paintBadge();
        sendResponse({ ok: true, enabled: enabled, swap: swap });
      });
      return true;
    }
    if (message.type === "setSwap") {
      swap = message.swap !== false;
      RoboVeilApi.storageSet("local", localState()).then(function () {
        sendResponse({ ok: true, enabled: enabled, swap: swap });
      });
      return true;
    }
    if (message.type === "setStyle") {
      style = message.style === "placeholder" ? "placeholder" : "standin";
      RoboVeilApi.storageSet("local", localState()).then(function () {
        sendResponse({ ok: true, style: style });
      });
      return true;
    }
    if (message.type === "setRemember") {
      rememberMaps = message.rememberMaps === true;
      RoboVeilApi.storageSet("local", localState()).then(function () {
        return persist();
      }).then(function () {
        sendResponse({ ok: true, rememberMaps: rememberMaps });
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
      RoboVeilApi.storageSet("local", localState()).then(function () {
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
      RoboVeilApi.storageSet("local", localState()).then(function () {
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
