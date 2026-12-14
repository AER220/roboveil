/* Service worker. Built-in redaction always runs in this browser.
   The local Python bridge is optional. It is used when it answers, and only
   counts are posted to it. Real values stay in session storage. */

importScripts("names.js", "api.js", "redact.js", "composer.js");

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
  var saved = await RoboVeilApi.storageGet("session", {});
  if (saved.byValue) memory.byValue = saved.byValue;
  if (saved.counters) memory.counters = saved.counters;
  if (saved.map) memory.map = saved.map;
  if (saved.types) memory.types = saved.types;
  if (saved.providers) memory.providers = saved.providers;
  if (typeof saved.sessionCount === "number") sessionCount = saved.sessionCount;
  if (Array.isArray(saved.sends)) sends = saved.sends.slice(-12);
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
    sends: sends.slice(-12)
  });
  await RoboVeilApi.storageSet("local", { enabled: enabled, swap: swap, useCore: useCore });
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
    if (!stable.ok) return RoboVeilRedact.applySpans(text, RoboVeilRedact.fallbackSpans(text), memory);
    return stable;
  });
}

function redactWithBuiltin(texts) {
  return texts.map(function (text) {
    return RoboVeilRedact.applySpans(text, RoboVeilRedact.fallbackSpans(text), memory);
  });
}

async function redactTexts(texts, host) {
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
    return {
      redacted: result.redacted,
      counts: result.counts,
      added: result.added,
      items: itemsIn(texts[index], result.redacted)
    };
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

function publicStatus(receipt) {
  return {
    ok: true,
    enabled: enabled,
    swap: swap,
    mode: enabled ? mode : "off",
    nerBackend: nerBackend,
    sessionCount: sessionCount,
    sends: sends,
    receipt: receipt || null
  };
}

var root = RoboVeilApi.api();
if (root && root.runtime && root.runtime.onMessage) {
  root.runtime.onMessage.addListener(function (message, sender, sendResponse) {
    if (!message || !message.type) return;
    if (message.type === "redact") {
      var texts = Array.isArray(message.texts) ? message.texts.filter(function (item) { return typeof item === "string"; }) : [];
      redactTexts(texts, typeof message.host === "string" ? message.host : "").then(sendResponse).catch(function (err) {
        sendResponse({ ok: false, error: String(err && err.message || err) });
      });
      return true;
    }
    if (message.type === "status") {
      ready.then(function () {
        if (!message.receipt || !useCore) {
          paintBadge();
          sendResponse(publicStatus(null));
          return;
        }
        return receiptSnapshot().then(function (receipt) {
          paintBadge();
          sendResponse(publicStatus(receipt));
        });
      }).catch(function () { sendResponse(publicStatus(null)); });
      return true;
    }
    if (message.type === "setEnabled") {
      enabled = message.enabled !== false;
      RoboVeilApi.storageSet("local", { enabled: enabled, swap: swap, useCore: useCore }).then(function () {
        paintBadge();
        sendResponse({ ok: true, enabled: enabled, swap: swap });
      });
      return true;
    }
    if (message.type === "setSwap") {
      swap = message.swap !== false;
      RoboVeilApi.storageSet("local", { enabled: enabled, swap: swap, useCore: useCore }).then(function () {
        sendResponse({ ok: true, enabled: enabled, swap: swap });
      });
      return true;
    }
    if (message.type === "recordKept") {
      var record = RoboVeilComposer.buildKeptRecord(message.record || {});
      record.id = String(Date.now());
      sends.unshift(record);
      sends = sends.slice(0, 12);
      persist().then(function () { sendResponse({ ok: true, sends: sends, sessionCount: sessionCount }); });
      return true;
    }
    if (message.type === "clearKept") {
      sends = [];
      persist().then(function () { sendResponse({ ok: true, sends: sends }); });
      return true;
    }
    if (message.type === "getMap") {
      ready.then(function () { sendResponse({ ok: true, map: memory.map, mode: mode, enabled: enabled, swap: swap }); });
      return true;
    }
  });
}

ready.then(function () {
  paintBadge();
  if (useCore) return probeCore().then(paintBadge);
});
