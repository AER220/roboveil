/* Isolated world: widget, demo showcase, and the bridge the page hook calls.
   Real values stay in this world and in session storage. They are not posted
   back to the page except as the redacted string. */

(function () {
  var path = location.pathname || "";
  var DEMO = document.documentElement.dataset.roboveilDemo === "1"
    || /\/demo\/?$/.test(path)
    || /(?:^|\/)test_page\.html$/.test(path)
    || /(?:^|\/)chatgpt_thread\.html$/.test(path);
  var HARNESS = document.documentElement.dataset.roboveilComposer === "1";
  var CHAT = /^(?:[\w-]+\.)*(?:chatgpt\.com|chat\.openai\.com|claude\.ai|gemini\.google\.com)$/i.test(location.hostname);
  var MAIL = RoboVeilComposer.isMailHost(location.hostname);
  if (!DEMO && !CHAT && !HARNESS && !MAIL) return;

  var swap = true;
  var copyReal = true;
  var shieldOn = true;
  var lastMap = {};
  var lastJob = null;
  var lastOriginal = "";
  var widget = null;
  var TOKEN = /\[[A-Z][A-Z0-9]*_\d+\]/;

  var rvLogged = false;
  function rvLog(err) {
    if (rvLogged) return;
    rvLogged = true;
    try { console.error("[RoboVeil]", err && err.message ? err.message : err); } catch (e) {}
  }

  function onReady(fn) {
    function go() {
      if (!document.body) {
        var wait = new MutationObserver(function () {
          if (!document.body) return;
          wait.disconnect();
          go();
        });
        if (document.documentElement) wait.observe(document.documentElement, { childList: true });
        return;
      }
      try { fn(); } catch (err) { rvLog(err); }
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go);
    else go();
  }

  function pairsFrom(items) {
    return (items || []).map(function (item) {
      return { value: item.value, token: item.placeholder };
    });
  }

  function chatKey() {
    return location.hostname + location.pathname;
  }

  function refresh() {
    RoboVeilApi.sendMessage({ type: "status", chat: chatKey() }).then(function (status) {
      if (!status) return;
      swap = status.swap !== false;
      copyReal = status.copyReal !== false;
      lastMap = {};
      if (status.positions && status.positions[location.host]) status.place = status.positions[location.host];
      shieldOn = status.enabled !== false;
      if (status.screenMap) lastMap = status.screenMap;
      if (widget) widget.render(status);
      scheduleShields(shieldOn);
      redrawScreen();
    });
    RoboVeilApi.sendMessage({ type: "getMap", chat: chatKey() }).then(function (res) {
      if (res && res.map) {
        lastMap = res.map;
        redrawScreen();
      }
    });
  }

  function record(job, confirmed, reason) {
    var record = {
      confirmed: confirmed,
      blocked: !confirmed,
      outgoing: confirmed ? job.redacted : "",
      items: job.items || [],
      reason: reason || ""
    };
    return RoboVeilApi.sendMessage({ type: "recordKept", record: record }).then(refresh);
  }

  var prepared = null;
  var masked = [];
  var prepSeq = 0;
  var applying = false;
  var warmTimer = 0;

  function warm(text) {
    var seq = ++prepSeq;
    RoboVeilApi.sendMessage({ type: "redact", texts: [text || ""], host: location.host, chat: chatKey() }).then(function (res) {
      if (seq !== prepSeq || !res || !res.ok) return;
      var result = (res.results && res.results[0]) || { redacted: text || "", items: [], added: 0 };
      var same = prepared && RoboVeilComposer.norm(text) === RoboVeilComposer.norm(prepared.redacted);
      var source = same ? prepared.source : (text || "");
      prepared = {
        text: text || "",
        source: source,
        redacted: result.redacted,
        items: same ? prepared.items : (result.items || []),
        added: result.added || (result.items || []).length,
        enabled: res.enabled !== false
      };
      lastJob = { original: prepared.text, redacted: prepared.redacted, items: prepared.items };
      if (res.screenMap || res.map) lastMap = res.screenMap || res.map;
      (prepared.items || []).forEach(function (item) {
        var value = item.value || "";
        var tag = item.outgoing || item.placeholder || "";
        if (value.length < 4 || !tag) return;
        if (!masked.some(function (row) { return row.value === value; })) masked.push({ value: value, tag: tag });
      });
      document.documentElement.setAttribute("data-rv-prepared", "1");
      var el = RoboVeilComposer.findComposer(document, document.activeElement);
      if (!el || RoboVeilComposer.norm(RoboVeilComposer.readComposer(el)) !== RoboVeilComposer.norm(prepared.text)) return;
      if (!(prepared.added || (prepared.items || []).length) || prepared.enabled === false) return;
      el.setAttribute("data-rv-out", prepared.redacted);
      document.dispatchEvent(new CustomEvent("roboveil-apply"));
    });
  }

  document.addEventListener("input", function (ev) {
    if (applying) return;
    var composer = RoboVeilComposer.findComposer(document, ev.target);
    if (!composer || !RoboVeilComposer.isAiComposer(composer)) return;
    var text = RoboVeilComposer.readComposer(composer);
    if (prepared && RoboVeilComposer.norm(text) === RoboVeilComposer.norm(prepared.redacted)) return;
    document.documentElement.setAttribute("data-rv-prepared", "0");
    clearTimeout(warmTimer);
    warmTimer = setTimeout(function () { warm(text); }, 80);
  }, true);

  document.addEventListener("roboveil-prepare", function () {
    var el = document.querySelector("[data-rv-ask='1']");
    if (!el) return;
    var text = RoboVeilComposer.readComposer(el);
    if (prepared && RoboVeilComposer.norm(prepared.redacted) === RoboVeilComposer.norm(text)) {
      el.setAttribute("data-rv-decision", "allow");
      return;
    }
    if (!prepared || RoboVeilComposer.norm(prepared.text) !== RoboVeilComposer.norm(text)) {
      el.setAttribute("data-rv-decision", "block");
      return;
    }
    if (prepared.enabled === false || !(prepared.added || (prepared.items || []).length)) {
      el.setAttribute("data-rv-decision", "allow");
      return;
    }
    el.setAttribute("data-rv-out", prepared.redacted);
    el.setAttribute("data-rv-decision", "allow");
  });

  document.addEventListener("roboveil-sent", function () {
    if (!prepared || !(prepared.items || []).length) return;
    (prepared.items || []).forEach(function (item) {
      var value = item.value || "";
      var tag = item.outgoing || item.placeholder || "";
      if (value.length < 4 || !tag) return;
      if (!masked.some(function (row) { return row.value === value; })) masked.push({ value: value, tag: tag });
    });
    record(prepared, true, "verified");
  });

  window.addEventListener("message", function (ev) {
    if (ev.source !== window || !ev.data || ev.data.source !== "roboveil-page") return;
    var data = ev.data;
    function reply(payload) {
      var msg = { source: "roboveil-content", id: data.id, ok: true };
      Object.keys(payload || {}).forEach(function (key) { msg[key] = payload[key]; });
      window.postMessage(msg, "*");
    }
    if (data.kind === "protect") {
      RoboVeilApi.sendMessage({ type: "redact", texts: [data.text || ""], host: location.host, chat: chatKey() }).then(function (res) {
        if (!res || !res.ok) {
          window.postMessage({ source: "roboveil-content", id: data.id, ok: false, error: "redact failed" }, "*");
          return;
        }
        var result = (res.results && res.results[0]) || { redacted: data.text || "", items: [], added: 0 };
        lastJob = { original: data.text || "", redacted: result.redacted, items: result.items || [] };
        lastMap = res.screenMap || res.map || lastMap;
        reply({
          enabled: res.enabled !== false,
          redacted: result.redacted,
          count: result.added || (result.items || []).length
        });
        if (widget) widget.render(res);
      });
      return;
    }
    if (data.kind === "confirm") {
      var job = lastJob || { original: "", redacted: data.redacted || "", items: [] };
      var decision = RoboVeilComposer.decideComposerSend({
        enabled: true,
        ok: true,
        original: job.original,
        redacted: data.redacted || job.redacted,
        readback: data.readback,
        pairs: pairsFrom(job.items),
        count: (job.items || []).length
      });
      var allow = decision.action === "allow" && decision.verified !== false;
      if ((job.items || []).length) record(job, allow && decision.verified, decision.reason);
      else if (!allow) record(job, false, decision.reason);
      reply({ allow: allow });
      return;
    }
    if (data.kind === "scrub") {
      var pairs = pairsFrom(lastJob && lastJob.items);
      var next = RoboVeilComposer.scrubBody(data.body || "", pairs);
      reply({ body: next, block: RoboVeilComposer.containsRaw(next, pairs) });
      return;
    }
    if (data.kind === "note") {
      if (lastJob) record(lastJob, false);
      reply({});
      return;
    }
    if (data.kind === "copy-rewrite") {
      if (!copyReal) {
        reply({ ok: true, wrote: false });
        return;
      }
      var rewritten = RoboVeilRedact.rewriteClipboard(data.text || "", data.html || "", lastMap);
      putClipboard(rewritten.plain);
      if (rewritten.unresolved.length) showToast("Some details in the copy could not be restored. They are still marked.");
      reply({ ok: true, wrote: true });
    }
  });

  function chipColor(token) {
    var label = String(token || "").replace(/[\[\]]/g, "").split("_")[0];
    if (label === "Person" || label === "NAME") return ["#1e3a8a", "#dbeafe"];
    if (label === "Email" || label === "EMAIL") return ["#5b21b6", "#ede9fe"];
    if (label === "Phone" || label === "PHONE") return ["#92400e", "#fef3c7"];
    if (label === "Address" || label === "ADDRESS" || label === "Place") return ["#065f46", "#d1fae5"];
    if (label === "Secret" || label === "SSN" || label === "Card" || label === "CVV" || label === "SECRET") return ["#ffffff", "#9f1239"];
    return ["#9f1239", "#ffe4e6"];
  }

  function skipNode(node) {
    var parent = node.parentElement;
    if (!parent) return true;
    if (parent.closest("[data-roboveil-keep], textarea, input, #prompt-textarea, #mobile-composer-prompt, #prompt, #roboveil-root, button.rv-chip, .rv-overlay")) return true;
    var editable = parent.closest("[contenteditable='true']");
    if (!editable) return false;
    if (editable.id === "prompt-textarea" || editable.id === "mobile-composer-prompt" || editable.id === "prompt") return true;
    if (editable.getAttribute("data-testid") === "prompt-textarea") return true;
    return false;
  }

  function escapeRe(text) {
    return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  var missing = [];
  var shownChips = Object.create(null);

  function chipId(hit) {
    return hit.token || hit.chip || "";
  }

  function chipReal(hit) {
    var value = String(hit.real || "");
    if (!value || value.charAt(0) !== "[") return value;
    var id = chipId(hit);
    var keys = Object.keys(lastMap || {});
    for (var i = 0; i < keys.length; i++) {
      var other = String(lastMap[keys[i]] || "");
      if (!other || other.charAt(0) === "[") continue;
      if (keys[i] === id || (id && keys[i].indexOf(id) === 0)) return other;
    }
    return value;
  }

  function makeChip(hit) {
    var btn = document.createElement("button");
    var id = chipId(hit);
    btn.type = "button";
    btn.className = "rv-chip";
    btn._rvId = id;
    btn._rvToken = hit.chip;
    btn._rvValue = chipReal(hit);
    btn._rvShown = !!(id && shownChips[id]);
    btn.textContent = btn._rvShown ? btn._rvValue : btn._rvToken;
    var colors = chipColor(hit.token || hit.chip);
    btn.style.cssText = "display:inline-flex;align-items:center;margin:0 2px;padding:1px 8px;border:0;border-radius:999px;font:700 14px/1.3 Segoe UI,Helvetica,sans-serif;cursor:pointer;vertical-align:baseline;color:" + colors[0] + ";background:" + colors[1] + ";transition:transform .2s ease, filter .2s ease;";
    btn.addEventListener("click", function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      btn._rvShown = !btn._rvShown;
      if (btn._rvId) {
        if (btn._rvShown) shownChips[btn._rvId] = 1;
        else delete shownChips[btn._rvId];
      }
      btn.textContent = btn._rvShown ? btn._rvValue : btn._rvToken;
    });
    return btn;
  }

  function collectHits(text) {
    var found = [];
    function overlaps(start, end) {
      return found.some(function (hit) { return start < hit.end && hit.start < end; });
    }
    RoboVeilRedact.placeholderHits(text).forEach(function (hit) {
      var key = RoboVeilRedact.lookupToken(lastMap, hit.label, hit.num);
      if (!key) {
        if (missing.indexOf(hit.token) < 0) missing.push(hit.token);
        return;
      }
      found.push({ start: hit.start, end: hit.end, chip: hit.raw || hit.token, real: lastMap[key], token: hit.token });
    });
    var keys = Object.keys(lastMap).filter(function (key) {
      return key && key.charAt(0) !== "[" && String(lastMap[key] || "").length >= 2;
    }).sort(function (a, b) { return b.length - a.length; });
    keys.forEach(function (key) {
      var re = new RegExp("\\b" + escapeRe(key) + "\\b", "gi");
      var match;
      while ((match = re.exec(text))) {
        if (overlaps(match.index, match.index + match[0].length)) continue;
        found.push({
          start: match.index,
          end: match.index + match[0].length,
          chip: match[0],
          real: RoboVeilRedact.matchCase(match[0], lastMap[key])
        });
      }
    });
    if (!swap) {
      var reals = keys.map(function (key) {
        return { outgoing: key, real: String(lastMap[key]) };
      }).sort(function (a, b) { return b.real.length - a.real.length; });
      reals.forEach(function (pair) {
        var re = new RegExp("\\b" + escapeRe(pair.real) + "\\b", "gi");
        var match;
        while ((match = re.exec(text))) {
          if (overlaps(match.index, match.index + match[0].length)) continue;
          found.push({
            start: match.index,
            end: match.index + match[0].length,
            chip: RoboVeilRedact.matchCase(match[0], pair.outgoing),
            real: match[0]
          });
        }
      });
    }
    found.sort(function (a, b) { return a.start - b.start; });
    return found;
  }

  function paintNode(textNode) {
    if (!textNode || textNode.nodeType !== 3 || skipNode(textNode)) return;
    var known = collectHits(textNode.nodeValue);
    if (!known.length) return;
    var text = textNode.nodeValue;
    var frag = document.createDocumentFragment();
    var cursor = 0;
    known.forEach(function (hit) {
      if (hit.start > cursor) frag.appendChild(document.createTextNode(text.slice(cursor, hit.start)));
      if (swap) {
        frag.appendChild(document.createTextNode(chipReal(hit)));
      } else {
        frag.appendChild(makeChip(hit));
      }
      cursor = hit.end;
    });
    if (cursor < text.length) frag.appendChild(document.createTextNode(text.slice(cursor)));
    if (textNode.parentNode) textNode.parentNode.replaceChild(frag, textNode);
  }

  function maskEcho() {
    if (!document.body || swap) return;
    var source = prepared && prepared.source;
    if (!prepared || !source || source === prepared.redacted) {
      source = "";
    }
    var want = source ? RoboVeilComposer.norm(source) : "";
    var best = null;
    document.querySelectorAll("p, li, div, span").forEach(function (el) {
      if (!el.closest || el.closest("textarea, input, #prompt-textarea, #roboveil-root, [data-roboveil-keep], [contenteditable='true']")) return;
      if (!want || RoboVeilComposer.norm(el.innerText || "") !== want) return;
      best = el;
    });
    if (best && !(best.querySelector && best.querySelector("button.rv-chip"))) best.textContent = prepared.redacted;
    masked.forEach(function (item) {
      var value = item.value || "";
      var tag = item.tag || "";
      if (value.length < 4 || !tag) return;
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      var found = [];
      var node;
      while ((node = walker.nextNode())) {
        if (!node.nodeValue || node.nodeValue.indexOf(value) < 0) continue;
        var el = node.parentElement;
        if (!el || !el.closest || el.closest("textarea, input, #prompt-textarea, #mobile-composer-prompt, #prompt, #roboveil-root, button.rv-chip, [data-roboveil-keep], [contenteditable='true']")) continue;
        found.push(node);
      }
      found.forEach(function (node) {
        node.nodeValue = node.nodeValue.split(value).join(tag);
      });
    });
  }

  function fillElement(el, text, hits) {
    var frag = document.createDocumentFragment();
    var cursor = 0;
    hits.forEach(function (hit) {
      if (hit.start < cursor) return;
      if (hit.start > cursor) frag.appendChild(document.createTextNode(text.slice(cursor, hit.start)));
      if (swap) {
        frag.appendChild(document.createTextNode(chipReal(hit)));
      } else {
        frag.appendChild(makeChip(hit));
      }
      cursor = hit.end;
    });
    if (cursor < text.length) frag.appendChild(document.createTextNode(text.slice(cursor)));
    el.textContent = "";
    el.appendChild(frag);
  }

  function wholeTags(text) {
    return String(text || "").match(/\[[A-Za-z][A-Za-z0-9]*_\d+(?::[^\]]*)?\]|\b[A-Za-z][A-Za-z0-9]*_\d+\b(?::\s*[^\[\]\n.]{1,40})?/g) || [];
  }

  function decorateRoot(root) {
    if (!root || !lastMap) return;
    var leaves = [root].concat(Array.prototype.slice.call(root.querySelectorAll("p, li, span, div, strong, em, td, h1, h2, h3, h4")));
    var targets = [];
    leaves.forEach(function (el) {
      if (!el || el.closest("[data-roboveil-keep], #prompt, #prompt-textarea, #mobile-composer-prompt, #roboveil-root, button.rv-chip, .rv-overlay")) return;
      if (!swap && el.querySelector && el.querySelector("button.rv-chip")) {
        var pendingText = RoboVeilRedact.maskValues(el.textContent || "", lastMap);
        var pendingTags = wholeTags(pendingText);
        if (el.querySelectorAll("button.rv-chip").length >= pendingTags.length) return;
      }
      var text = swap ? (el.textContent || "") : RoboVeilRedact.maskValues(el.textContent || "", lastMap);
      var tags = wholeTags(text);
      if (!tags.length) return;
      var kids = el.querySelectorAll ? el.querySelectorAll("p, li, span, div, strong, em, td") : [];
      for (var i = 0; i < kids.length; i++) {
        var childText = swap ? (kids[i].textContent || "") : RoboVeilRedact.maskValues(kids[i].textContent || "", lastMap);
        if (tags.some(function (tag) { return childText.indexOf(tag) >= 0; })) return;
      }
      targets.push(el);
    });
    targets.forEach(function (el) {
      var text = swap ? (el.textContent || "") : RoboVeilRedact.maskValues(el.textContent || "", lastMap);
      var hits = collectHits(text);
      if (!hits.length) return;
      fillElement(el, text, hits);
    });
  }

  function collectDeep(sel, root, out) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll(sel).forEach(function (node) { out.push(node); });
    root.querySelectorAll("*").forEach(function (node) {
      if (node.shadowRoot) collectDeep(sel, node.shadowRoot, out);
    });
  }

  function messageRoots() {
    var sel = "[data-message-author-role], [data-testid='conversation-turn'], [data-testid*='conversation-turn'], .markdown, #screen, [data-message-id]";
    var nodes = [];
    collectDeep(sel, document, nodes);
    var roots = nodes.filter(function (node) {
      return !nodes.some(function (other) { return other !== node && other.contains(node); });
    });
    if (!roots.length) {
      var main = document.querySelector("main") || document.querySelector("[role='main']") || document.body;
      if (main) roots.push(main);
    }
    return roots;
  }

  function showToast(text) {
    var old = document.getElementById("roboveil-toast");
    if (old) old.remove();
    var toast = document.createElement("div");
    toast.id = "roboveil-toast";
    toast.setAttribute("data-roboveil-keep", "1");
    toast.textContent = text;
    toast.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483647;max-width:420px;padding:10px 14px;border-radius:12px;background:#9f1239;color:#fff;font:600 14px/1.4 Segoe UI,Helvetica,sans-serif;box-shadow:0 10px 24px rgba(0,0,0,.2);";
    document.documentElement.appendChild(toast);
    setTimeout(function () { if (toast.parentNode) toast.remove(); }, 4200);
  }

  function putClipboard(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("data-roboveil-keep", "1");
    area.style.cssText = "position:fixed;left:-9999px;top:0;";
    document.body.appendChild(area);
    area.focus();
    area.select();
    try { document.execCommand("copy"); } catch (err) { /* the button click still tried */ }
    area.remove();
  }

  function selectionInMessage(sel) {
    if (!sel || sel.isCollapsed || !sel.rangeCount) return false;
    var node = sel.anchorNode;
    var el = node && node.nodeType === 1 ? node : node && node.parentElement;
    if (!el || !el.closest) return false;
    if (el.closest("#prompt, #prompt-textarea, #paste-box, #roboveil-root, #roboveil-toast")) return false;
    return !!el.closest("[data-message-author-role], #screen, #reply-wire, .markdown");
  }

  function attachCopyButtons() {
    document.querySelectorAll("[data-message-author-role='assistant']").forEach(function (node) {
      if (node.querySelector(":scope > .rv-copy")) return;
      if (node.closest("#prompt, #prompt-textarea, #roboveil-root")) return;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "rv-copy";
      btn.textContent = "Copy with real details";
      btn.style.cssText = "display:inline-block;margin:8px 0 0;border:0;border-radius:999px;padding:4px 10px;background:#0c1424;color:#fff;font:700 12px/1.2 Segoe UI,Helvetica,sans-serif;cursor:pointer;";
      btn.addEventListener("click", function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        var plain = (node.innerText || "").replace("Copy with real details", "").trim();
        var rewritten = RoboVeilRedact.rewriteClipboard(plain, "", copyReal ? lastMap : null);
        putClipboard(copyReal ? rewritten.plain : plain);
        if (copyReal && rewritten.unresolved.length) showToast("Some details in the copy could not be restored. They are still marked.");
      });
      node.appendChild(btn);
    });
  }

  var lastStat = { found: 0, swapped: 0, missing: 0 };

  function redrawScreen() {
    if (!lastMap) return;
    missing = [];
    var roots = messageRoots();
    var plain = roots.map(function (node) { return node.innerText || ""; }).join("\n");
    var counted = RoboVeilRedact.maskValues(plain, lastMap);
    var hits = RoboVeilRedact.placeholderHits(counted);
    var seen = {};
    var found = 0;
    var swapped = 0;
    hits.forEach(function (hit) {
      if (seen[hit.token]) return;
      seen[hit.token] = 1;
      found += 1;
      if (RoboVeilRedact.lookupToken(lastMap, hit.label, hit.num)) swapped += 1;
    });
    roots.forEach(decorateRoot);
    lastStat = { found: Math.max(found, swapped + missing.length), swapped: swapped, missing: missing.length };
    attachCopyButtons();
    if (widget && widget.setSwapStat) widget.setSwapStat(lastStat);
    if (widget && widget.setMissing) widget.setMissing(missing);
  }

  document.addEventListener("copy", function (ev) {
    if (!copyReal) return;
    if (!selectionInMessage(window.getSelection())) return;
    var plain = window.getSelection().toString();
    if (!plain) return;
    var rewritten = RoboVeilRedact.rewriteClipboard(plain, "", lastMap);
    ev.preventDefault();
    if (ev.clipboardData) {
      ev.clipboardData.setData("text/plain", rewritten.plain);
      ev.clipboardData.setData("text/html", rewritten.html);
    }
    if (rewritten.unresolved.length) showToast("Some details in the copy could not be restored. They are still marked.");
  }, true);

  function flipAll(show) {
    document.querySelectorAll("button.rv-chip").forEach(function (btn) {
      var next = show == null ? !btn._rvShown : Boolean(show);
      btn._rvShown = next;
      if (btn._rvId) {
        if (next) shownChips[btn._rvId] = 1;
        else delete shownChips[btn._rvId];
      }
      btn.textContent = next ? btn._rvValue : btn._rvToken;
    });
  }

  if (CHAT || HARNESS || MAIL || DEMO) {
    var painting = false;
    var pending = false;
    var swapTimer = 0;
    var seenShadows = typeof WeakSet === "function" ? new WeakSet() : null;
    function watchShadows(root) {
      if (!root || !root.querySelectorAll || !observer) return;
      root.querySelectorAll("*").forEach(function (node) {
        var sr = node.shadowRoot;
        if (!sr || (seenShadows && seenShadows.has(sr))) return;
        if (seenShadows) seenShadows.add(sr);
        observer.observe(sr, { subtree: true, childList: true, characterData: true });
        watchShadows(sr);
      });
    }
    function runSwap() {
      if (painting) {
        pending = true;
        return;
      }
      painting = true;
      pending = false;
      try {
        watchShadows(document);
        if (!swap) maskEcho();
        redrawScreen();
      } finally {
        painting = false;
        if (pending) {
          pending = false;
          setTimeout(runSwap, 30);
        }
      }
    }
    function scheduleSwap() {
      clearTimeout(swapTimer);
      swapTimer = setTimeout(runSwap, 40);
    }
    var observer = new MutationObserver(function () { scheduleSwap(); });
    onReady(function () {
      var root = document.documentElement || document.body;
      if (root) observer.observe(root, { subtree: true, childList: true, characterData: true });
      watchShadows(document);
      scheduleSwap();
    });
    window.addEventListener("popstate", function () { refresh(); scheduleSwap(); });
    var pushState = history.pushState;
    if (pushState) {
      history.pushState = function () {
        var out = pushState.apply(this, arguments);
        refresh();
        scheduleSwap();
        return out;
      };
    }
  }

  function chipClass(type) {
    return RoboVeilWidget.chipClass(type);
  }

  function splitParts(original, items) {
    var marks = [];
    (items || []).forEach(function (item) {
      if (!item.value) return;
      var at = original.indexOf(item.value);
      if (at >= 0) marks.push({ start: at, end: at + item.value.length, item: item });
    });
    marks.sort(function (a, b) { return a.start - b.start; });
    var parts = [];
    var cursor = 0;
    marks.forEach(function (mark) {
      if (mark.start < cursor) return;
      if (mark.start > cursor) parts.push({ text: original.slice(cursor, mark.start) });
      parts.push({ item: mark.item });
      cursor = mark.end;
    });
    if (cursor < original.length) parts.push({ text: original.slice(cursor) });
    return parts;
  }

  function animateMorph(original, items) {
    var host = document.getElementById("morph");
    var moment = document.getElementById("moment");
    if (!host) return;
    host.textContent = "";
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    splitParts(original, items).forEach(function (part, index) {
      if (!part.item) {
        host.appendChild(document.createTextNode(part.text));
        return;
      }
      var chip = document.createElement("span");
      chip.className = "ent " + chipClass(part.item.entityType);
      var real = document.createElement("span");
      real.className = "face real";
      real.textContent = part.item.value;
      var hold = document.createElement("span");
      hold.className = "face hold";
      hold.textContent = part.item.outgoing || part.item.placeholder;
      chip.appendChild(real);
      chip.appendChild(hold);
      host.appendChild(chip);
      var go = function () { chip.classList.add("go"); };
      if (reduce) go();
      else setTimeout(go, 80 * index);
    });
      if (moment) {
      moment.hidden = false;
      var stamp = function () { moment.classList.add("show"); };
      if (reduce) stamp();
      else setTimeout(stamp, 80 * Math.max(items.length, 1) + 220);
    }
  }

  function showDemo(original) {
    var outbound = document.getElementById("outbound");
    var wire = document.getElementById("reply-wire");
    var screen = document.getElementById("screen");
    RoboVeilApi.sendMessage({ type: "redact", texts: [original], host: location.host, chat: chatKey() }).then(function (res) {
      if (!res || !res.ok) {
        if (outbound) outbound.textContent = "Redaction did not finish. Nothing was marked as sent.";
        return;
      }
      var result = (res.results && res.results[0]) || { redacted: original, items: [] };
      var redacted = result.redacted;
      var items = result.items || [];
      var reply = "I can help with that. You wrote: " + redacted;
      var screenMap = res.screenMap || res.map || {};
      if (outbound) outbound.textContent = redacted;
      if (wire) wire.textContent = reply;
      if (screen) {
        screen.textContent = "";
        var you = document.createElement("div");
        you.className = "bubble you";
        you.setAttribute("data-message-author-role", "user");
        you.textContent = swap ? original : redacted;
        var bot = document.createElement("div");
        bot.className = "bubble bot";
        bot.setAttribute("data-message-author-role", "assistant");
        bot.textContent = swap ? RoboVeilRedact.revealText(reply, screenMap) : reply;
        screen.appendChild(you);
        screen.appendChild(bot);
      }
      lastMap = screenMap;
      lastOriginal = original;
      lastJob = { original: original, redacted: redacted, items: items };
      var momentLabel = document.querySelector("#moment span");
      if (momentLabel) momentLabel.textContent = "Verified in " + (res.ms == null ? "" : res.ms + " ms. ") + "Your data stayed here.";
      animateMorph(original, items);
      document.dispatchEvent(new CustomEvent("roboveil-portrait"));
      var decision = RoboVeilComposer.decideComposerSend({
        enabled: true,
        ok: true,
        original: original,
        redacted: redacted,
        readback: redacted,
        pairs: pairsFrom(items),
        count: items.length
      });
      record(lastJob, decision.verified);
      if (widget) widget.render(res);
      redrawScreen();
    });
  }

  var shieldNodes = [];
  function drawShield(btn, on) {
    btn.style.background = on ? "#0c1424" : "#e5e7eb";
    btn.style.color = on ? "#ffffff" : "#4b5563";
    btn.setAttribute("aria-label", on ? "RoboVeil on" : "RoboVeil off");
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  }
  function ownBlockers() {
    var rects = [];
    var host = document.getElementById("roboveil-root");
    var root = host && host.shadowRoot;
    if (!root) return rects;
    [root.getElementById("roboveil-badge"), root.getElementById("roboveil-card"), root.querySelector(".tab")].forEach(function (node) {
      if (!node || node.hidden) return;
      if (node.classList && node.classList.contains("away")) return;
      var box = node.getBoundingClientRect();
      if (box.width < 2 || box.height < 2) return;
      rects.push({ top: box.top, left: box.left, right: box.right, bottom: box.bottom });
    });
    return rects;
  }
  function reserveCorner(el) {
    if (el.dataset.rvShieldPad === "1") return;
    el.dataset.rvShieldPad = "1";
    var view = (el.ownerDocument && el.ownerDocument.defaultView) || window;
    var bottom = parseFloat(view.getComputedStyle(el).paddingBottom) || 0;
    if (bottom < 40) el.style.paddingBottom = "40px";
  }
  function placeShields(on) {
    var found = [];
    var selectors = [
      "#prompt",
      "#prompt-textarea",
      "div.ProseMirror[contenteditable='true']",
      "[aria-label*='Help me write'] textarea",
      "[aria-label*='Help me write'] [contenteditable='true']",
      "[aria-label*='Gemini'] [contenteditable='true']",
      "[aria-label*='Copilot'] textarea",
      "[aria-label*='Copilot'] [contenteditable='true']",
      "[aria-label*='Draft with Copilot'] [contenteditable='true']",
      "[data-testid*='copilot'] [contenteditable='true']"
    ];
    selectors.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (node) {
        if (!RoboVeilComposer.shieldHostOk(node)) return;
        if (RoboVeilComposer.isComposer(node)) found.push(node);
      });
    });
    shieldNodes.forEach(function (entry) { if (found.indexOf(entry.el) < 0) entry.btn.remove(); });
    shieldNodes = shieldNodes.filter(function (entry) { return found.indexOf(entry.el) >= 0; });
    found.forEach(function (el) {
      var entry = null;
      for (var i = 0; i < shieldNodes.length; i++) if (shieldNodes[i].el === el) entry = shieldNodes[i];
      if (!entry) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "rv-shield";
        btn.style.cssText = "position:fixed;z-index:2147483646;width:32px;height:32px;border:0;border-radius:10px;padding:4px;cursor:pointer;box-shadow:0 6px 16px rgba(12,20,36,.28);";
        var mark = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        mark.setAttribute("viewBox", "0 0 32 32");
        mark.setAttribute("width", "22");
        mark.setAttribute("height", "22");
        mark.setAttribute("aria-hidden", "true");
        var markPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
        markPath.setAttribute("d", "M16 4l9 3.4v6.4c0 5.6-3.7 9.6-9 11.2-5.3-1.6-9-5.6-9-11.2V7.4L16 4z");
        markPath.setAttribute("fill", "none");
        markPath.setAttribute("stroke", "currentColor");
        markPath.setAttribute("stroke-width", "2");
        mark.appendChild(markPath);
        btn.appendChild(mark);
        btn.addEventListener("click", function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          if (widget && widget.open) widget.open();
        });
        document.documentElement.appendChild(btn);
        entry = { el: el, btn: btn };
        shieldNodes.push(entry);
      }
      drawShield(entry.btn, on);
      reserveCorner(el);
      var rect = el.getBoundingClientRect();
      if (rect.width < 48 || rect.height < 48) {
        entry.btn.style.display = "none";
        return;
      }
      var pos = RoboVeilComposer.shieldPosition(
        { top: rect.top, left: rect.left, right: rect.right, bottom: rect.bottom },
        ownBlockers(),
        32
      );
      if (!pos) {
        entry.btn.style.display = "none";
        return;
      }
      entry.btn.style.display = "block";
      entry.btn.style.top = pos.top + "px";
      entry.btn.style.left = pos.left + "px";
    });
  }
  var shieldTick = false;
  function scheduleShields(on) {
    if (shieldTick) return;
    shieldTick = true;
    requestAnimationFrame(function () {
      shieldTick = false;
      placeShields(on);
    });
  }

  onReady(function () {
    try {
    widget = RoboVeilWidget.mount(document.body, {
      onEnabled: function (value) {
        RoboVeilApi.sendMessage({ type: "setEnabled", enabled: value }).then(refresh);
      },
      onSwap: function (value) {
        swap = value;
        if (value) shownChips = Object.create(null);
        RoboVeilApi.sendMessage({ type: "setSwap", swap: value }).then(function () {
          if (DEMO && lastOriginal) showDemo(lastOriginal);
          else redrawScreen();
          refresh();
        });
      },
      onClear: function () {
        RoboVeilApi.sendMessage({ type: "clearKept" }).then(refresh);
      },
      onFlipAll: function () {
        flipAll(true);
      },
      onStyle: function (value) {
        RoboVeilApi.sendMessage({ type: "setStyle", style: value }).then(function () {
          if (DEMO && lastOriginal) showDemo(lastOriginal);
          refresh();
        });
      },
      onHintLevel: function (level) {
        RoboVeilApi.sendMessage({ type: "setHintLevel", hintLevel: level }).then(function () {
          if (DEMO && lastOriginal) showDemo(lastOriginal);
          refresh();
        });
      },
      onCopy: function (value) {
        copyReal = value !== false;
        RoboVeilApi.sendMessage({ type: "setCopy", copyReal: copyReal });
      },
      onForget: function (id) {
        RoboVeilApi.sendMessage({ type: "forgetBook", id: id }).then(refresh);
      },
      onHint: function (id, hint) {
        RoboVeilApi.sendMessage({ type: "setHint", id: id, hint: hint }).then(refresh);
      },
      onExport: function () {
        RoboVeilApi.sendMessage({ type: "exportBook" }).then(function (res) {
          if (!res || !res.file) return;
          var blob = new Blob([res.file], { type: "application/json" });
          var url = URL.createObjectURL(blob);
          var link = document.createElement("a");
          link.href = url;
          link.download = "roboveil-identity-book.json";
          link.click();
          URL.revokeObjectURL(url);
        });
      },
      onImport: function (text) {
        RoboVeilApi.sendMessage({ type: "importBook", file: text }).then(refresh);
      },
      onRemember: function (value) {
        RoboVeilApi.sendMessage({ type: "setRemember", rememberMaps: value }).then(refresh);
      },
      onCustom: function (payload) {
        RoboVeilApi.sendMessage({
          type: "setCustom",
          customWords: payload.customWords || [],
          workTerms: payload.workTerms || {}
        }).then(refresh);
      },
      onSendAnyway: function () {
        window.postMessage({ source: "roboveil-content", kind: "send-anyway" }, "*");
      },
      onPlace: function (spot) {
        RoboVeilApi.sendMessage({ type: "setPlace", host: location.host, place: spot });
      },
      onPanel: function (panel) {
        RoboVeilApi.sendMessage({ type: "setPanel", panel: panel });
      },
      onLayout: function () {
        scheduleShields(shieldOn);
      }
    });
    var runtime = RoboVeilApi.api();
    if (runtime && runtime.runtime && runtime.runtime.onMessage) {
      runtime.runtime.onMessage.addListener(function (message) {
        if (message && message.type === "togglePanel" && widget) widget.toggle();
      });
    }
    refresh();
    scheduleShields(true);
    window.addEventListener("scroll", function () { scheduleShields(true); }, true);
    window.addEventListener("resize", function () { scheduleShields(true); });
    var finderRoot = document.querySelector("main") || document.body;
    if (finderRoot && (MAIL || CHAT || DEMO)) {
      var finder = new MutationObserver(function () { scheduleShields(true); });
      finder.observe(finderRoot, { childList: true, subtree: true });
    }
    if (!DEMO) return;
    document.documentElement.dataset.roboveil = "on";
    var button = document.getElementById("send");
    var box = document.getElementById("prompt");
    if (!button || button.dataset.roboveilBound === "1") return;
    button.dataset.roboveilBound = "1";
    button.addEventListener("click", function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      if (box) showDemo(box.value);
    }, true);
    if (box) {
      box.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" && !ev.shiftKey) {
          ev.preventDefault();
          showDemo(box.value);
        }
      });
    }
    } catch (err) {
      rvLog(err);
      if (!document.getElementById("roboveil-badge") && document.body) {
        var fallback = document.createElement("button");
        fallback.id = "roboveil-badge";
        fallback.type = "button";
        fallback.textContent = "RoboVeil Locked";
        fallback.setAttribute("style", "position:fixed;top:16px;right:16px;z-index:2147483646;border:0;border-radius:999px;padding:8px 12px;background:#0c1424;color:#fff;font:700 14px Segoe UI,Helvetica,sans-serif;");
        document.body.appendChild(fallback);
      }
    }
  });
})();
