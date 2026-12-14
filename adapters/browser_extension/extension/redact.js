/* Placeholder assignment, fallback detection, and request-body rewrite.

The core path (local bridge) decides where the personal details are.
This file turns those spans into [NAME_1] style tokens and keeps the
map in the object the caller passes in. The fallback regex runs only
when the bridge is not reachable. It is not a second copy of PIIEngine.
*/
(function (root, factory) {
  var api;
  try {
    api = factory();
  } catch (err) {
    try { document.documentElement.dataset.redactError = String(err && err.message || err); } catch (e) {}
    return;
  }
  try {
    if (typeof document === "undefined" && typeof module !== "undefined" && module.exports) module.exports = api;
  } catch (err2) { /* content scripts keep the global */ }
  root.RoboVeilRedact = api;
  try { document.documentElement.dataset.redactOk = "1"; } catch (e2) {}
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  var LABELS = {
    PERSON: "NAME",
    EMAIL_ADDRESS: "EMAIL",
    PHONE_NUMBER: "PHONE",
    US_ADDRESS: "ADDRESS",
    LOCATION: "PLACE",
    ORGANIZATION: "ORG",
    US_SSN: "ID",
    CREDIT_CARD: "CARD",
    ACCOUNT_NUMBER: "ID",
    DATE_OF_BIRTH: "DOB",
    HEALTH: "HEALTH"
  };

  var PRIORITY = {
    CREDIT_CARD: 5,
    US_SSN: 5,
    EMAIL_ADDRESS: 4,
    PHONE_NUMBER: 4,
    US_ADDRESS: 3,
    PERSON: 2,
    ACCOUNT_NUMBER: 1
  };

  var TOKEN_RE = /\[[A-Z][A-Z0-9]*_\d+\]/g;
  var NAME_BAD = {
    going: 1, gonna: 1, here: 1, from: 1, the: 1, and: 1, email: 1,
    phone: 1, call: 1, number: 1, at: 1, live: 1, in: 1, on: 1, to: 1,
    a: 1, an: 1, my: 1, home: 1
  };

  function emptyMemory() {
    return { byValue: {}, counters: {}, map: {}, types: {} };
  }

  function luhnOk(digits) {
    if (!/^\d{13,19}$/.test(digits)) return false;
    var sum = 0;
    var alt = false;
    for (var i = digits.length - 1; i >= 0; i--) {
      var n = digits.charCodeAt(i) - 48;
      if (alt) {
        n *= 2;
        if (n > 9) n -= 9;
      }
      sum += n;
      alt = !alt;
    }
    return sum % 10 === 0;
  }

  function pushMatch(spans, start, end, entityType) {
    if (end <= start) return;
    spans.push({
      start: start,
      end: end,
      entity_type: entityType,
      label: LABELS[entityType] || "ID"
    });
  }

  function collectRegex(text, re, entityType, spans, useGroup) {
    re.lastIndex = 0;
    var match;
    while ((match = re.exec(text))) {
      if (!useGroup) {
        pushMatch(spans, match.index, match.index + match[0].length, entityType);
        continue;
      }
      if (!match[1]) continue;
      var local = match[0].lastIndexOf(match[1]);
      var start = match.index + local;
      pushMatch(spans, start, start + match[1].length, entityType);
      if (match[0].length === 0) re.lastIndex += 1;
    }
  }

  function cardSpans(text, spans) {
    var re = /\d(?:[ -]?\d){12,18}/g;
    var match;
    while ((match = re.exec(text))) {
      var raw = match[0];
      var digits = raw.replace(/\D/g, "");
      if (!luhnOk(digits)) continue;
      var start = match.index + raw.search(/\d/);
      var last = 0;
      for (var i = 0; i < raw.length; i++) {
        if (raw.charCodeAt(i) >= 48 && raw.charCodeAt(i) <= 57) last = i;
      }
      pushMatch(spans, start, match.index + last + 1, "CREDIT_CARD");
    }
  }

  function nameSpans(text, spans) {
    var re = /\b(?:my name is|name is|call me|i am|i'm)\s+([A-Za-z][A-Za-z'\-]*(?:\s+[A-Za-z][A-Za-z'\-]*){0,2})/gi;
    var match;
    while ((match = re.exec(text))) {
      var captured = match[1];
      var first = captured.split(/\s+/)[0].toLowerCase();
      if (NAME_BAD[first]) continue;
      var local = match[0].lastIndexOf(captured);
      var start = match.index + local;
      pushMatch(spans, start, start + captured.length, "PERSON");
    }
  }

  function fallbackSpans(text) {
    text = text || "";
    var spans = [];
    collectRegex(text, /\b[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}\b/g, "EMAIL_ADDRESS", spans, false);
    collectRegex(text, /\b\d{3}-\d{2}-\d{4}\b/g, "US_SSN", spans, false);
    collectRegex(
      text,
      /(?<![\w(])(?:\+?1[-.\s]?)?(?:\(\d{3}\)|\d{3})[-.\s]?\d{3}[-.\s]?\d{4}\b/g,
      "PHONE_NUMBER",
      spans,
      false
    );
    collectRegex(
      text,
      /\b\d{1,6}\s+(?:[A-Za-z][A-Za-z'.]*\s+){1,3}(?:street|st|avenue|ave|road|rd|boulevard|blvd|lane|ln|drive|dr|way|court|ct|place|pl)\b/gi,
      "US_ADDRESS",
      spans,
      false
    );
    cardSpans(text, spans);
    collectRegex(text, /\b\d{8,12}\b/g, "ACCOUNT_NUMBER", spans, false);
    nameSpans(text, spans);
    return mergeSpans(spans);
  }

  function mergeSpans(spans) {
    var sorted = spans.slice().sort(function (a, b) {
      if (a.start !== b.start) return a.start - b.start;
      var len = (b.end - b.start) - (a.end - a.start);
      if (len !== 0) return len;
      return (PRIORITY[b.entity_type] || 0) - (PRIORITY[a.entity_type] || 0);
    });
    var kept = [];
    for (var i = 0; i < sorted.length; i++) {
      var sp = sorted[i];
      var overlapped = false;
      for (var k = 0; k < kept.length; k++) {
        var prev = kept[k];
        if (sp.start < prev.end && prev.start < sp.end) {
          if ((PRIORITY[sp.entity_type] || 0) > (PRIORITY[prev.entity_type] || 0)) {
            kept[k] = sp;
          }
          overlapped = true;
          break;
        }
      }
      if (!overlapped) kept.push(sp);
    }
    kept.sort(function (a, b) { return a.start - b.start; });
    return kept;
  }

  function remember(memory, label, value, entityType) {
    var key = label + "\n" + value;
    if (!memory.types) memory.types = {};
    if (memory.byValue[key]) {
      if (entityType) memory.types[memory.byValue[key]] = entityType;
      return memory.byValue[key];
    }
    memory.counters[label] = (memory.counters[label] || 0) + 1;
    var token = "[" + label + "_" + memory.counters[label] + "]";
    memory.byValue[key] = token;
    memory.map[token] = value;
    memory.types[token] = entityType || "ID";
    return token;
  }

  function applySpans(text, spans, memory) {
    text = text || "";
    var ordered = mergeSpans(spans || []).slice().sort(function (a, b) { return b.start - a.start; });
    var redacted = text;
    var counts = {};
    var added = 0;
    for (var i = 0; i < ordered.length; i++) {
      var sp = ordered[i];
      if (sp.start < 0 || sp.end > text.length || sp.start >= sp.end) continue;
      var value = text.slice(sp.start, sp.end);
      var label = sp.label || LABELS[sp.entity_type] || "ID";
      var token = remember(memory, label, value, sp.entity_type || "ID");
      redacted = redacted.slice(0, sp.start) + token + redacted.slice(sp.end);
      var type = sp.entity_type || "ID";
      counts[type] = (counts[type] || 0) + 1;
      added += 1;
    }
    return { ok: true, redacted: redacted, counts: counts, added: added, map: memory.map };
  }

  function stabilize(original, result, memory) {
    if (!result || typeof result.redacted !== "string" || !Array.isArray(result.items)) {
      return { ok: false };
    }
    var redacted = result.redacted;
    var counts = {};
    var added = 0;
    for (var i = 0; i < result.items.length; i++) {
      var item = result.items[i];
      if (!item || typeof item.temp !== "string" || !item.temp) return { ok: false };
      if (!Number.isInteger(item.start) || !Number.isInteger(item.end)) return { ok: false };
      if (item.start < 0 || item.end > original.length || item.start >= item.end) return { ok: false };
      if (redacted.indexOf(item.temp) < 0) return { ok: false };
      var value = original.slice(item.start, item.end);
      var label = item.label || LABELS[item.entity_type] || "ID";
      var token = remember(memory, label, value, item.entity_type || "ID");
      redacted = redacted.split(item.temp).join(token);
      var type = item.entity_type || "ID";
      counts[type] = (counts[type] || 0) + 1;
      added += 1;
    }
    if (redacted.indexOf("\uE000") >= 0 || redacted.indexOf("\uE002") >= 0) return { ok: false };
    return { ok: true, redacted: redacted, counts: counts, added: added, map: memory.map };
  }

  function unmask(text, map) {
    if (!text) return "";
    if (!map) return text;
    return String(text).replace(TOKEN_RE, function (token) {
      return Object.prototype.hasOwnProperty.call(map, token) ? map[token] : token;
    });
  }

  function worthScanning(value) {
    if (typeof value !== "string") return false;
    if (value.length < 3 || value.length > 50000) return false;
    return /[@\d]/.test(value) || /\s/.test(value);
  }

  function collectStrings(value, acc, depth) {
    if (depth > 8 || value == null) return;
    if (typeof value === "string") {
      var trimmed = value.trim();
      if (trimmed.length > 1 && (trimmed.charAt(0) === "{" || trimmed.charAt(0) === "[")) {
        try {
          var inner = JSON.parse(value);
          var before = acc.length;
          collectStrings(inner, acc, depth + 1);
          if (acc.length > before) return;
        } catch (err) {
          /* leaf string */
        }
      }
      if (worthScanning(value)) acc.push(value);
      return;
    }
    if (Array.isArray(value)) {
      for (var i = 0; i < value.length; i++) collectStrings(value[i], acc, depth + 1);
      return;
    }
    if (typeof value === "object") {
      var keys = Object.keys(value);
      for (var k = 0; k < keys.length; k++) collectStrings(value[keys[k]], acc, depth + 1);
    }
  }

  function replacePairs(raw, pairs) {
    var out = raw;
    pairs.sort(function (a, b) { return b[0].length - a[0].length; });
    for (var i = 0; i < pairs.length; i++) {
      var original = pairs[i][0];
      var redacted = pairs[i][1];
      if (!original || original === redacted) continue;
      var quotedOld = JSON.stringify(original);
      var quotedNew = JSON.stringify(redacted);
      if (out.indexOf(quotedOld) >= 0) {
        out = out.split(quotedOld).join(quotedNew);
      }
      if (original.length >= 4 && out.indexOf(original) >= 0) {
        out = out.split(original).join(redacted);
      }
    }
    return out;
  }

  async function redactStructuredString(value, redactTexts) {
    var trimmed = value.trim();
    if ((trimmed.charAt(0) === "{" && trimmed.charAt(trimmed.length - 1) === "}") ||
        (trimmed.charAt(0) === "[" && trimmed.charAt(trimmed.length - 1) === "]")) {
      try {
        var parsed = JSON.parse(value);
        var originals = [];
        collectStrings(parsed, originals, 0);
        if (!originals.length) return value;
        var redacted = await redactTexts(originals);
        if (!Array.isArray(redacted) || redacted.length !== originals.length) {
          throw new Error("redact count mismatch");
        }
        var pairs = [];
        for (var i = 0; i < originals.length; i++) {
          if (originals[i] !== redacted[i]) pairs.push([originals[i], redacted[i]]);
        }
        if (!pairs.length) return value;
        return replacePairs(value, pairs);
      } catch (err) {
        if (err && err.message === "redact count mismatch") throw err;
      }
    }
    if (!worthScanning(value)) return value;
    var one = await redactTexts([value]);
    if (!Array.isArray(one) || one.length !== 1) throw new Error("redact count mismatch");
    return one[0];
  }

  async function rewriteForm(body, redactTexts) {
    var parts = body.split("&");
    var out = [];
    var changed = false;
    var recognized = false;
    for (var i = 0; i < parts.length; i++) {
      var part = parts[i];
      var eq = part.indexOf("=");
      if (eq < 0) {
        out.push(part);
        continue;
      }
      recognized = true;
      var key = part.slice(0, eq + 1);
      var rawVal = part.slice(eq + 1);
      var decoded;
      try {
        decoded = decodeURIComponent(rawVal.replace(/\+/g, " "));
      } catch (err) {
        out.push(part);
        continue;
      }
      var next = await redactStructuredString(decoded, redactTexts);
      if (next !== decoded) {
        changed = true;
        out.push(key + encodeURIComponent(next));
      } else {
        out.push(part);
      }
    }
    return { body: out.join("&"), changed: changed, recognized: recognized };
  }

  async function rewritePayload(body, redactTexts) {
    if (typeof body !== "string" || body.length === 0) {
      return { body: body, changed: false, recognized: false };
    }
    if (body.length > 1500000) {
      return { body: body, changed: false, recognized: false };
    }
    var trimmed = body.trim();
    if (trimmed.charAt(0) === "{" || trimmed.charAt(0) === "[") {
      try {
        JSON.parse(trimmed);
        var next = await redactStructuredString(body, redactTexts);
        return { body: next, changed: next !== body, recognized: true };
      } catch (err) {
        if (err && err.message === "redact count mismatch") throw err;
      }
    }
    if (body.indexOf("=") >= 0 && (body.indexOf("&") >= 0 || /^[^=&\s]+=/.test(body))) {
      return rewriteForm(body, redactTexts);
    }
    if (worthScanning(body)) {
      var plain = await redactTexts([body]);
      if (!Array.isArray(plain) || plain.length !== 1) throw new Error("redact count mismatch");
      return { body: plain[0], changed: plain[0] !== body, recognized: true };
    }
    return { body: body, changed: false, recognized: false };
  }

  return {
    LABELS: LABELS,
    TOKEN_RE: TOKEN_RE,
    emptyMemory: emptyMemory,
    luhnOk: luhnOk,
    fallbackSpans: fallbackSpans,
    applySpans: applySpans,
    stabilize: stabilize,
    unmask: unmask,
    rewritePayload: rewritePayload
  };
});
