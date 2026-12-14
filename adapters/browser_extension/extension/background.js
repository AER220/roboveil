/* Service worker. Talks to the loopback bridge, or uses the fallback regex. */

importScripts("redact.js");

var CORE = "http://127.0.0.1:8787";
var memory = RoboVeilRedact.emptyMemory();
var sessionCount = 0;
var mode = "fallback";
var enabled = true;
var nerBackend = "";

var ready = new Promise(function (resolve) {
  chrome.storage.local.get({ enabled: true }, function (local) {
    enabled = local.enabled !== false;
    chrome.storage.session.get(["byValue", "counters", "map", "sessionCount"], function (saved) {
      if (saved.byValue) memory.byValue = saved.byValue;
      if (saved.counters) memory.counters = saved.counters;
      if (saved.map) memory.map = saved.map;
      if (typeof saved.sessionCount === "number") sessionCount = saved.sessionCount;
      resolve();
    });
  });
});

function paintBadge() {
  if (!enabled) {
    chrome.action.setBadgeText({ text: "OFF" });
    chrome.action.setBadgeBackgroundColor({ color: "#4b5563" });
    return;
  }
  if (mode === "core") {
    chrome.action.setBadgeText({ text: "CORE" });
    chrome.action.setBadgeBackgroundColor({ color: "#0f766e" });
    return;
  }
  chrome.action.setBadgeText({ text: "REGEX" });
  chrome.action.setBadgeBackgroundColor({ color: "#b45309" });
}

async function probeCore() {
  try {
    var response = await fetch(CORE + "/health", { cache: "no-store", signal: AbortSignal.timeout(1200) });
    if (!response.ok) throw new Error("health");
    var body = await response.json();
    mode = "core";
    nerBackend = body.ner_backend || "";
    return true;
  } catch (err) {
    mode = "fallback";
    nerBackend = "";
    return false;
  }
}

async function persist() {
  await chrome.storage.session.set({
    byValue: memory.byValue,
    counters: memory.counters,
    map: memory.map,
    sessionCount: sessionCount,
    mode: mode
  });
  await chrome.storage.local.set({ enabled: enabled });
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

async function logEvent(counts, host) {
  var total = Object.keys(counts).reduce(function (n, key) { return n + counts[key]; }, 0);
  if (!total || mode !== "core") return;
  try {
    await fetch(CORE + "/api/event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ counts: counts, host: host || "", mode: "core" }),
      signal: AbortSignal.timeout(1500)
    });
  } catch (err) {
    /* The redaction already happened in the browser. The receipt line is skipped if the bridge drops. */
  }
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
    if (!stable.ok) {
      return RoboVeilRedact.applySpans(text, RoboVeilRedact.fallbackSpans(text), memory);
    }
    return stable;
  });
}

function redactWithFallback(texts) {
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
      mode: "off",
      results: texts.map(function (text) {
        return { redacted: text, counts: {}, added: 0 };
      }),
      sessionCount: sessionCount,
      map: memory.map
    };
  }
  var coreUp = await probeCore();
  var results;
  if (coreUp) {
    try {
      results = await redactWithCore(texts);
      mode = "core";
    } catch (err) {
      mode = "fallback";
      results = redactWithFallback(texts);
    }
  } else {
    results = redactWithFallback(texts);
  }
  var counts = sumCounts(results);
  var added = Object.keys(counts).reduce(function (n, key) { return n + counts[key]; }, 0);
  sessionCount += added;
  await logEvent(counts, host);
  await persist();
  paintBadge();
  return {
    ok: true,
    enabled: true,
    mode: mode,
    nerBackend: nerBackend,
    results: results.map(function (result) {
      return { redacted: result.redacted, counts: result.counts, added: result.added };
    }),
    sessionCount: sessionCount,
    map: memory.map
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

chrome.runtime.onMessage.addListener(function (message, sender, sendResponse) {
  if (!message || !message.type) return;
  if (message.type === "redact") {
    var texts = Array.isArray(message.texts) ? message.texts.filter(function (item) { return typeof item === "string"; }) : [];
    redactTexts(texts, typeof message.host === "string" ? message.host : "").then(sendResponse).catch(function (err) {
      sendResponse({ ok: false, error: String(err && err.message || err) });
    });
    return true;
  }
  if (message.type === "status") {
    ready.then(probeCore).then(receiptSnapshot).then(function (receipt) {
      paintBadge();
      sendResponse({
        ok: true,
        enabled: enabled,
        mode: enabled ? mode : "off",
        nerBackend: nerBackend,
        sessionCount: sessionCount,
        receipt: receipt
      });
    }).catch(function () {
      sendResponse({ ok: true, enabled: enabled, mode: enabled ? mode : "off", sessionCount: sessionCount, receipt: null });
    });
    return true;
  }
  if (message.type === "setEnabled") {
    enabled = Boolean(message.enabled);
    chrome.storage.local.set({ enabled: enabled }, function () {
      paintBadge();
      sendResponse({ ok: true, enabled: enabled });
    });
    return true;
  }
  if (message.type === "getMap") {
    ready.then(function () {
      sendResponse({ ok: true, map: memory.map, mode: mode, enabled: enabled });
    });
    return true;
  }
});

chrome.storage.onChanged.addListener(function (changes, area) {
  if (area === "local" && changes.enabled) {
    enabled = changes.enabled.newValue !== false;
    paintBadge();
  }
});

ready.then(probeCore).then(paintBadge);
