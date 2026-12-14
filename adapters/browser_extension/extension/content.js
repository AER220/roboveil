/* Isolated world. Demo page, on-page badge, and the bridge between the page hook and the service worker. */

(function () {
  var path = location.pathname || "";
  var DEMO = document.documentElement.dataset.roboveilDemo === "1"
    || /\/demo\/?$/.test(path)
    || /(?:^|\/)test_page\.html$/.test(path);
  var CHAT = /^(?:[\w-]+\.)*(?:chatgpt\.com|chat\.openai\.com|claude\.ai|gemini\.google\.com)$/i.test(location.hostname);
  if (!DEMO && !CHAT) return;

  var lastMap = {};
  var TOKEN = /\[[A-Z][A-Z0-9]*_\d+\]/;

  function badgeText(mode, note) {
    if (mode === "off") return "RoboVeil: off";
    if (mode === "core") return note ? "RoboVeil: core (" + note + ")" : "RoboVeil: core";
    if (mode === "fallback") return note ? "RoboVeil: fallback regex (" + note + ")" : "RoboVeil: fallback regex";
    return "RoboVeil: " + (mode || "starting");
  }

  function ensureBadge(text, mode) {
    var el = document.getElementById("roboveil-badge");
    if (!el) {
      el = document.createElement("div");
      el.id = "roboveil-badge";
      el.setAttribute("role", "status");
      var style = document.createElement("style");
      style.textContent = [
        "#roboveil-badge {",
        "position: fixed; z-index: 2147483646; top: 12px; right: 12px;",
        "font: 600 13px/1.3 Segoe UI, Helvetica, Arial, sans-serif;",
        "padding: 6px 10px; border-radius: 999px; border: 1px solid transparent;",
        "box-shadow: 0 1px 4px rgba(0,0,0,.18); pointer-events: none;",
        "}",
        "#roboveil-badge[data-mode='core'] { background: #ecfdf5; color: #065f46; border-color: #6ee7b7; }",
        "#roboveil-badge[data-mode='fallback'] { background: #fffbeb; color: #92400e; border-color: #fcd34d; }",
        "#roboveil-badge[data-mode='off'] { background: #f3f4f6; color: #374151; border-color: #d1d5db; }",
        "#roboveil-badge[data-mode='problem'] { background: #fef2f2; color: #991b1b; border-color: #fca5a5; }"
      ].join("");
      (document.head || document.documentElement).appendChild(style);
      (document.body || document.documentElement).appendChild(el);
    }
    el.dataset.mode = mode === "core" || mode === "fallback" || mode === "off" ? mode : "problem";
    el.textContent = text;
  }

  function rememberMap(map) {
    if (map && typeof map === "object") lastMap = map;
  }

  function unmaskTree(root) {
    if (!root || !lastMap) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var node;
    var pending = [];
    while ((node = walker.nextNode())) {
      if (!node.nodeValue || !TOKEN.test(node.nodeValue)) continue;
      var parent = node.parentElement;
      if (!parent) continue;
      if (parent.closest("[data-roboveil-keep], textarea, input")) continue;
      pending.push(node);
    }
    pending.forEach(function (textNode) {
      var next = RoboVeilRedact.unmask(textNode.nodeValue, lastMap);
      if (next !== textNode.nodeValue) textNode.nodeValue = next;
    });
  }

  window.addEventListener("message", function (ev) {
    if (ev.source !== window || !ev.data || ev.data.source !== "roboveil-page") return;
    if (ev.data.kind === "status") {
      var note = "";
      var mode = "core";
      if (ev.data.status === "blocked") {
        ensureBadge("RoboVeil: blocked this send (redaction did not finish)", "problem");
        return;
      }
      if (ev.data.status === "unrecognized") note = "could not read the last request";
      else if (ev.data.status === "skipped") note = "last request was not text";
      else if (ev.data.status === "redacted") note = "last request redacted";
      else if (ev.data.status === "checked") note = "last request checked";
      chrome.runtime.sendMessage({ type: "status" }, function (status) {
        var active = status && status.mode ? status.mode : "fallback";
        if (active === "off") {
          ensureBadge(badgeText("off"), "off");
          return;
        }
        ensureBadge(badgeText(active, note), active === "core" || active === "fallback" ? active : "problem");
      });
      return;
    }
    if (ev.data.kind !== "redact" || !ev.data.id) return;
    var texts = Array.isArray(ev.data.texts) ? ev.data.texts : [];
    chrome.runtime.sendMessage({ type: "redact", texts: texts, host: location.host }, function (res) {
      if (chrome.runtime.lastError || !res || !res.ok) {
        window.postMessage({
          source: "roboveil-content",
          id: ev.data.id,
          ok: false,
          error: (res && res.error) || (chrome.runtime.lastError && chrome.runtime.lastError.message) || "redact failed"
        }, "*");
        return;
      }
      rememberMap(res.map);
      window.postMessage({
        source: "roboveil-content",
        id: ev.data.id,
        ok: true,
        enabled: res.enabled,
        mode: res.mode,
        redacted: (res.results || []).map(function (item) { return item.redacted; })
      }, "*");
    });
  });

  function refreshBadge() {
    chrome.runtime.sendMessage({ type: "status" }, function (status) {
      if (chrome.runtime.lastError || !status) {
        ensureBadge("RoboVeil: extension status unavailable", "problem");
        return;
      }
      if (status.mode === "off") ensureBadge(badgeText("off"), "off");
      else if (status.mode === "core") ensureBadge(badgeText("core"), "core");
      else ensureBadge(badgeText("fallback"), "fallback");
    });
  }

  if (CHAT) {
    var scheduled = false;
    var observer = new MutationObserver(function () {
      if (scheduled) return;
      scheduled = true;
      requestAnimationFrame(function () {
        scheduled = false;
        if (!Object.keys(lastMap).length) {
          chrome.runtime.sendMessage({ type: "getMap" }, function (res) {
            if (res && res.map) rememberMap(res.map);
            unmaskTree(document.body);
          });
          return;
        }
        unmaskTree(document.body);
      });
    });
    function watch() {
      if (!document.body) return;
      observer.observe(document.body, { subtree: true, childList: true, characterData: true });
      refreshBadge();
    }
    if (document.body) watch();
    else document.addEventListener("DOMContentLoaded", watch);
  }

  if (!DEMO) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", refreshBadge);
    else refreshBadge();
    return;
  }

  document.documentElement.dataset.roboveil = "on";

  function showDemo(original) {
    var outbound = document.getElementById("outbound");
    var wire = document.getElementById("reply-wire");
    var screen = document.getElementById("screen");
    if (!outbound || !wire || !screen) return;
    chrome.runtime.sendMessage({ type: "redact", texts: [original], host: location.host }, function (res) {
      if (chrome.runtime.lastError || !res || !res.ok) {
        outbound.textContent = "Redaction did not finish. Nothing was marked as sent.";
        ensureBadge("RoboVeil: redaction did not finish", "problem");
        return;
      }
      rememberMap(res.map);
      var redacted = (res.results && res.results[0] && res.results[0].redacted) || original;
      var reply = "I can help with that. You wrote: " + redacted;
      outbound.textContent = redacted;
      wire.textContent = reply;
      var you = document.createElement("div");
      you.className = "bubble you";
      you.textContent = original;
      var bot = document.createElement("div");
      bot.className = "bubble bot";
      bot.textContent = RoboVeilRedact.unmask(reply, res.map || {});
      screen.textContent = "";
      screen.appendChild(you);
      screen.appendChild(bot);
      var mode = res.enabled ? res.mode : "off";
      ensureBadge(badgeText(mode), mode === "core" || mode === "fallback" || mode === "off" ? mode : "problem");
    });
  }

  function onSend(ev) {
    var box = document.getElementById("prompt");
    if (!box) return;
    ev.preventDefault();
    ev.stopPropagation();
    showDemo(box.value);
  }

  function bindDemo() {
    var button = document.getElementById("send");
    var box = document.getElementById("prompt");
    if (!button || button.dataset.roboveilBound === "1") return;
    button.dataset.roboveilBound = "1";
    button.addEventListener("click", onSend, true);
    if (box) {
      box.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" && !ev.shiftKey) onSend(ev);
      });
    }
    refreshBadge();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bindDemo);
  else bindDemo();
})();
