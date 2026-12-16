/* Composer helpers for chat sites.

ChatGPT's box is #prompt-textarea, a contenteditable ProseMirror node.
Gemini and Claude use contenteditable boxes too. Setting textContent does
not update that editor state. insertText on the current selection does,
because the site listens for beforeinput.

The pure functions at the bottom decide whether a send is safe. They do
not touch the DOM, so the node tests can run them.
*/
(function (root, factory) {
  var api = factory();
  try {
    if (typeof document === "undefined" && typeof module !== "undefined" && module.exports) module.exports = api;
  } catch (err) { /* content scripts keep the global */ }
  root.RoboVeilComposer = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  var SELECTORS = [
    "#prompt-textarea",
    "[data-testid='prompt-textarea']",
    "textarea#prompt-textarea",
    "div.ProseMirror[contenteditable='true']",
    "rich-textarea [contenteditable='true']",
    "[contenteditable='true'][role='textbox']",
    "textarea",
    "div[contenteditable='true']"
  ];

  function norm(text) {
    return String(text || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  }

  function isComposer(el) {
    if (!el || !el.tagName) return false;
    if (el.getAttribute && el.getAttribute("data-roboveil-keep") != null) return false;
    var tag = el.tagName;
    if (tag === "TEXTAREA") return true;
    if (tag === "INPUT") {
      var type = (el.getAttribute("type") || "text").toLowerCase();
      return type === "text" || type === "search" || type === "";
    }
    if (el.getAttribute && el.getAttribute("contenteditable") === "true") return true;
    if (el.id === "prompt-textarea") return true;
    return false;
  }

  function isMailHost(host) {
    host = host || "";
    return /mail\.google\.com$|outlook\.(?:live|office|office365)\.com$/i.test(host);
  }

  function isAiComposer(el) {
    if (!isComposer(el)) return false;
    var host = (typeof location !== "undefined" && location.hostname) || "";
    if (!isMailHost(host)) return true;
    return !!(el.closest && el.closest("[aria-label*='Help me write'], [aria-label*='Gemini'], [aria-label*='Copilot'], [aria-label*='Draft with Copilot'], [data-testid*='copilot'], [data-copilot]"));
  }

  function isAiSendButton(el) {
    if (!el || !el.closest) return false;
    var button = el.closest("button, [role='button'], input[type='submit']");
    if (!button) return false;
    if (button.id === "roboveil-send-anyway" || button.id === "roboveil-keep-blocked" || button.classList.contains("rv-shield")) return false;
    var host = (typeof location !== "undefined" && location.hostname) || "";
    var label = ((button.getAttribute("aria-label") || "") + " " + (button.innerText || button.value || "")).replace(/\s+/g, " ").trim().toLowerCase();
    if (isMailHost(host)) {
      if (label === "send" || label === "send email") return false;
      return /create|generate|draft|insert|replace|gemini|copilot|help me write/.test(label);
    }
    return isSendButton(el);
  }

  function isSendButton(el) {
    if (!el || !el.closest) return false;
    var button = el.closest("button, [role='button'], input[type='submit']");
    if (!button) return false;
    if (button.id === "roboveil-send-anyway" || button.id === "roboveil-keep-blocked") return false;
    var testid = button.getAttribute("data-testid") || "";
    if (testid === "send-button" || testid === "composer-submit-button" || testid.indexOf("send") >= 0) return true;
    if (button.id === "composer-submit-button") return true;
    var label = (button.getAttribute("aria-label") || "").toLowerCase();
    if (label.indexOf("send") >= 0) return true;
    var text = (button.innerText || button.value || "").replace(/\s+/g, " ").trim().toLowerCase();
    return text === "send" || text === "send message";
  }

  function findComposer(doc, target) {
    if (target && target.closest) {
      var own = target.closest("textarea, input, [contenteditable='true'], #prompt-textarea");
      if (isComposer(own) && isSendButton(target) === false) {
        if (own === target || (own.contains && own.contains(target))) return own;
      }
      var form = target.closest("form");
      if (form) {
        var inForm = form.querySelector("#prompt-textarea, textarea, [contenteditable='true']");
        if (isComposer(inForm)) return inForm;
      }
      var scope = target.parentElement;
      for (var depth = 0; depth < 6 && scope; depth++) {
        var near = scope.querySelector("#prompt-textarea, textarea, [contenteditable='true']");
        if (isComposer(near)) return near;
        scope = scope.parentElement;
      }
    }
    var active = doc && doc.activeElement;
    if (isComposer(active)) return active;
    if (!doc || !doc.querySelectorAll) return null;
    for (var i = 0; i < SELECTORS.length; i++) {
      var nodes = doc.querySelectorAll(SELECTORS[i]);
      for (var n = 0; n < nodes.length; n++) {
        if (!isComposer(nodes[n])) continue;
        if (nodes[n].getClientRects && nodes[n].getClientRects().length === 0) continue;
        return nodes[n];
      }
    }
    return null;
  }

  function readComposer(el) {
    if (!el) return "";
    if (el.tagName === "TEXTAREA" || el.tagName === "INPUT") return el.value || "";
    if (typeof el.innerText === "string" && el.innerText) return el.innerText;
    return el.textContent || "";
  }

  function selectComposer(el, doc, view) {
    var sel = view.getSelection && view.getSelection();
    if (!sel || !doc.createRange) return;
    var range = doc.createRange();
    range.selectNodeContents(el);
    sel.removeAllRanges();
    sel.addRange(range);
  }

  function editorInput(el, view, inputType, data) {
    var ev;
    try {
      ev = new view.InputEvent("beforeinput", {
        bubbles: true,
        cancelable: true,
        inputType: inputType,
        data: data == null ? null : data
      });
    } catch (err) {
      return false;
    }
    return el.dispatchEvent(ev) === false;
  }

  function writeComposer(el, text) {
    if (!el) return false;
    var doc = el.ownerDocument;
    var view = (doc && doc.defaultView) || globalThis;
    if (el.tagName === "TEXTAREA" || el.tagName === "INPUT") {
      var proto = el.tagName === "TEXTAREA" ? view.HTMLTextAreaElement : view.HTMLInputElement;
      var desc = proto && Object.getOwnPropertyDescriptor(proto.prototype, "value");
      var previous = el.value;
      if (desc && desc.set) desc.set.call(el, text);
      else el.value = text;
      if (el._valueTracker) el._valueTracker.setValue(previous);
      el.dispatchEvent(new view.Event("input", { bubbles: true }));
      return norm(readComposer(el)) === norm(text);
    }
    try { el.focus(); } catch (err2) { /* ignore */ }
    selectComposer(el, doc, view);
    if (!editorInput(el, view, "deleteContentBackward", null)) {
      try { doc.execCommand("delete", false, null); } catch (err3) { /* ignore */ }
    }
    selectComposer(el, doc, view);
    if (!editorInput(el, view, "insertText", text)) {
      try { doc.execCommand("insertText", false, text); } catch (err4) { /* ignore */ }
    }
    if (norm(readComposer(el)) !== norm(text)) {
      selectComposer(el, doc, view);
      if (!editorInput(el, view, "insertFromPaste", text)) {
        try { doc.execCommand("insertText", false, text); } catch (err5) { /* ignore */ }
      }
    }
    return norm(readComposer(el)) === norm(text);
  }

  function shieldHostOk(el) {
    var node = el;
    while (node && node.nodeType === 1) {
      var id = node.id || "";
      if (id === "roboveil-root" || id === "roboveil-card" || id === "roboveil-badge" || id === "send" || id === "screen" || id === "morph" || id === "moment") return false;
      var cls = typeof node.className === "string" ? node.className : "";
      if (/(?:^|\s)(?:rv-chip|rv-shield|send)(?:\s|$)/.test(cls)) return false;
      if (node.getAttribute && node.getAttribute("data-roboveil-keep") != null) return false;
      node = node.parentElement;
    }
    return !!(el && el.nodeType === 1);
  }

  function shieldPosition(rect, blockers, size) {
    rect = rect || {};
    size = size || 32;
    var pad = 6;
    var spots = [
      { top: rect.bottom - size - pad, left: rect.right - size - pad },
      { top: rect.bottom - size - pad, left: rect.left + pad }
    ];
    function inside(spot) {
      return spot.top >= rect.top && spot.left >= rect.left && spot.top + size <= rect.bottom && spot.left + size <= rect.right;
    }
    function hits(spot, block) {
      var right = spot.left + size;
      var bottom = spot.top + size;
      return spot.left < block.right && block.left < right && spot.top < block.bottom && block.top < bottom;
    }
    for (var i = 0; i < spots.length; i++) {
      if (!inside(spots[i])) continue;
      var blocked = false;
      var list = blockers || [];
      for (var k = 0; k < list.length; k++) {
        if (list[k] && hits(spots[i], list[k])) blocked = true;
      }
      if (!blocked) return { top: Math.round(spots[i].top), left: Math.round(spots[i].left) };
    }
    return null;
  }

  function containsRaw(text, pairs) {
    var hay = norm(text);
    var list = pairs || [];
    for (var i = 0; i < list.length; i++) {
      var value = list[i] && list[i].value;
      var folded = norm(value);
      if (folded && folded.length >= 2 && hay.indexOf(folded) >= 0) return true;
    }
    return false;
  }

  function keptFingerprint(record) {
    var items = ((record && record.items) || []).map(function (item) {
      return (item.placeholder || "") + "\n" + (item.value || "");
    }).sort();
    return items.join("\n") + "\n" + (record && record.blocked ? "blocked" : "ok");
  }

  function itemKey(record) {
    return ((record && record.items) || []).map(function (item) { return item.placeholder || ""; }).filter(Boolean).sort().join("|");
  }

  function collapseKept(sends, record) {
    var list = (sends || []).slice();
    var key = itemKey(record);
    if (record && record.verified && key) {
      list = list.filter(function (row) { return !(row.blocked && itemKey(row) === key); });
    }
    if (record && record.blocked && key && list.some(function (row) { return row.verified && itemKey(row) === key; })) {
      return list.slice(0, 5);
    }
    if (list[0] && list[0].blocked && record && record.blocked && keptFingerprint(list[0]) === keptFingerprint(record)) {
      var first = Object.assign({}, list[0]);
      first.repeat = (first.repeat || 1) + 1;
      list[0] = first;
      return list;
    }
    var next = Object.assign({ repeat: 1 }, record || {});
    list.unshift(next);
    return list.slice(0, 5);
  }

  function scrubBody(body, pairs) {
    var next = String(body || "");
    var list = (pairs || []).slice().sort(function (a, b) {
      return String((b && b.value) || "").length - String((a && a.value) || "").length;
    });
    for (var i = 0; i < list.length; i++) {
      var value = list[i] && list[i].value;
      var token = list[i] && list[i].token;
      if (!value || value.length < 2 || !token || value === token) continue;
      if (next.indexOf(value) >= 0) next = next.split(value).join(token);
      try {
        var escaped = JSON.stringify(value).slice(1, -1);
        if (escaped && escaped !== value && next.indexOf(escaped) >= 0) next = next.split(escaped).join(token);
      } catch (err) { /* ignore */ }
    }
    return next;
  }

  function foldText(text) {
    return norm(String(text || "")
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201c\u201d]/g, "\"")
      .replace(/[`*#>]/g, ""));
  }

  function tagIds(text) {
    var out = [];
    var re = /([A-Za-z][A-Za-z0-9]*)_(\d+)/g;
    var match;
    while ((match = re.exec(String(text || "")))) out.push((match[1] + "_" + match[2]).toLowerCase());
    return out;
  }

  function tagsSettled(readback, redacted) {
    var want = tagIds(redacted);
    var hay = foldText(readback).toLowerCase();
    if (!want.length) return foldText(readback) === foldText(redacted);
    for (var i = 0; i < want.length; i++) {
      if (hay.indexOf(want[i]) < 0) return false;
    }
    return true;
  }

  function decideComposerSend(input) {
    input = input || {};
    if (!input.enabled) return { action: "allow", reason: "off", verified: false, count: 0 };
    if (!input.ok) return { action: "block", reason: "redaction did not finish", verified: false, count: 0 };
    if (!norm(input.original)) return { action: "allow", reason: "empty", verified: true, count: 0 };
    var pairs = input.pairs || [];
    var count = typeof input.count === "number" ? input.count : pairs.length;
    if (!pairs.length && norm(input.redacted) === norm(input.original)) {
      return { action: "allow", reason: "nothing to redact", verified: true, count: 0 };
    }
    if (!pairs.length) return { action: "block", reason: "redaction changed the text but returned no placeholders", verified: false, count: count };
    if (typeof input.readback !== "string") {
      return { action: "block", reason: "the text box could not be read back", verified: false, count: count };
    }
    if (containsRaw(input.readback, pairs)) {
      return { action: "block", reason: "the text box still has the original details", verified: false, count: count };
    }
    if (!tagsSettled(input.readback, input.redacted)) {
      return { action: "block", reason: "the text box did not take the placeholders", verified: false, count: count };
    }
    return { action: "allow", reason: "verified", verified: true, count: count, where: "composer" };
  }

  function decideNetwork(input) {
    input = input || {};
    if (input.networkBypass) return { action: "allow", reason: "send anyway" };
    var method = String(input.method || "GET").toUpperCase();
    if (method === "GET" || method === "HEAD" || method === "OPTIONS") return { action: "allow", reason: "no body" };
    var pairs = input.pairs || [];
    var age = typeof input.ageMs === "number" ? input.ageMs : 99999;
    var pending = Boolean(input.pending) || pairs.length > 0;
    if (!input.readable) {
      if (input.composerVerified && age >= 0 && age < 8000) {
        return { action: "allow", reason: "composer verified", where: "composer" };
      }
      if (pending) return { action: "block", reason: "request body was not readable" };
      return { action: "allow", reason: "no pending redaction" };
    }
    var scrubbed = scrubBody(input.body, pairs);
    if (containsRaw(scrubbed, pairs)) {
      return { action: "block", reason: "request still contains the original details", body: scrubbed };
    }
    return {
      action: "allow",
      reason: scrubbed === String(input.body || "") ? "request clean" : "request rewritten",
      body: scrubbed,
      changed: scrubbed !== String(input.body || ""),
      where: "request"
    };
  }

  function buildKeptRecord(input) {
    input = input || {};
    var items = (input.items || []).map(function (item) {
      return {
        placeholder: item.placeholder,
        entityType: item.entityType || "ID",
        value: item.value
      };
    });
    var outgoing = String(input.outgoing || "");
    var valuesPresent = false;
    var placeholdersOk = items.length > 0;
    var folded = foldText(outgoing).toLowerCase();
    for (var i = 0; i < items.length; i++) {
      if (items[i].value && items[i].value.length >= 2 && outgoing.indexOf(items[i].value) >= 0) valuesPresent = true;
      var id = tagIds(items[i].placeholder);
      if (!id.length || folded.indexOf(id[0]) < 0) placeholdersOk = false;
    }
    if (!items.length) {
      return { id: input.id || "", verified: false, blocked: false, outgoing: String(input.outgoing || ""), items: [] };
    }
    var verified = !input.blocked && placeholdersOk && !valuesPresent && input.confirmed !== false;
    return {
      id: input.id || "",
      verified: verified,
      blocked: !verified,
      outgoing: verified ? outgoing : "",
      items: items,
      reason: input.reason || ""
    };
  }

  function clampPlace(place, view) {
    place = place || {};
    var width = view && view.width ? view.width : 0;
    var height = view && view.height ? view.height : 0;
    var docked = place.docked === true;
    if (typeof place.x !== "number" || typeof place.y !== "number" || width < 64 || height < 64) {
      return { x: null, y: null, docked: docked };
    }
    var x = place.x;
    var y = place.y;
    var maxX = Math.max(0, width - 48);
    var maxY = Math.max(0, height - 24);
    if (x < 0 || y < 0 || x > maxX || y > maxY) {
      x = Math.max(8, Math.min(x, Math.max(8, width - 200)));
      y = Math.max(8, Math.min(y, Math.max(8, height - 48)));
    }
    return {
      x: Math.round(Math.max(0, Math.min(x, maxX))),
      y: Math.round(Math.max(0, Math.min(y, maxY))),
      docked: docked
    };
  }

  function clampPanel(box, view) {
    box = box || {};
    var width = view && view.width ? view.width : 1280;
    var height = view && view.height ? view.height : 800;
    var maxW = Math.max(280, Math.min(720, width - 16));
    var maxH = Math.max(240, Math.min(860, height - 24));
    var w = typeof box.w === "number" ? box.w : 360;
    var h = typeof box.h === "number" ? box.h : 460;
    var font = typeof box.font === "number" ? box.font : 14;
    return {
      w: Math.round(Math.max(280, Math.min(maxW, w))),
      h: Math.round(Math.max(240, Math.min(maxH, h))),
      font: Math.round(Math.max(12, Math.min(20, font)))
    };
  }

  function bridgeEventFromSend(record, host, mode) {
    var counts = {};
    ((record && record.items) || []).forEach(function (item) {
      var key = item.entityType || "ID";
      if (!/^[A-Z][A-Z0-9_]{0,31}$/.test(key)) return;
      counts[key] = (counts[key] || 0) + 1;
    });
    return { counts: counts, host: host || "", mode: "core" };
  }

  return {
    norm: norm,
    isComposer: isComposer,
    isMailHost: isMailHost,
    isAiComposer: isAiComposer,
    isAiSendButton: isAiSendButton,
    isSendButton: isSendButton,
    findComposer: findComposer,
    readComposer: readComposer,
    writeComposer: writeComposer,
    containsRaw: containsRaw,
    shieldHostOk: shieldHostOk,
    shieldPosition: shieldPosition,
    tagsSettled: tagsSettled,
    clampPlace: clampPlace,
    clampPanel: clampPanel,
    collapseKept: collapseKept,
    scrubBody: scrubBody,
    decideComposerSend: decideComposerSend,
    decideNetwork: decideNetwork,
    buildKeptRecord: buildKeptRecord,
    bridgeEventFromSend: bridgeEventFromSend
  };
});
