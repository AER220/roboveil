/* Page world. Stops Enter and the send button, then lets the site continue
   only after the text box holds placeholders. Raw values are not stored here. */
(function () {
  if (typeof RoboVeilComposer === "undefined") return;
  try {
  var CHAT = /^(?:[\w-]+\.)*(?:chatgpt\.com|chat\.openai\.com|claude\.ai|gemini\.google\.com)$/i;
  var HARNESS = document.documentElement.dataset.roboveilComposer === "1";
  var MAIL = RoboVeilComposer.isMailHost(location.hostname);
  var DEMO = document.documentElement.dataset.roboveilDemo === "1" || /\/demo\/?$/.test(location.pathname);
  var CHAT_ON = CHAT.test(location.hostname) || MAIL || HARNESS;
  if (!CHAT_ON && !DEMO) return;

  var passComposer = null;
  var networkBypass = false;
  var lastAttempt = null;
  var pending = null;

  function ask(kind, extra) {
    return new Promise(function (resolve, reject) {
      var id = Math.random().toString(36).slice(2) + Date.now().toString(36);
      var timer = setTimeout(function () {
        window.removeEventListener("message", onMsg);
        reject(new Error("timeout"));
      }, 8000);
      function onMsg(ev) {
        if (ev.source !== window || !ev.data || ev.data.source !== "roboveil-content" || ev.data.id !== id) return;
        clearTimeout(timer);
        window.removeEventListener("message", onMsg);
        if (!ev.data.ok) reject(new Error(ev.data.error || "failed"));
        else resolve(ev.data);
      }
      window.addEventListener("message", onMsg);
      var msg = { source: "roboveil-page", id: id, kind: kind };
      if (extra) Object.keys(extra).forEach(function (key) { msg[key] = extra[key]; });
      window.postMessage(msg, "*");
    });
  }

  function installClipboard() {
    if (!navigator.clipboard || navigator.clipboard.__rv) return;
    var clip = navigator.clipboard;
    var writeText = clip.writeText && clip.writeText.bind(clip);
    var write = clip.write && clip.write.bind(clip);
    function rewritten(text, html) {
      return ask("copy-rewrite", { text: String(text || ""), html: String(html || "") }).then(function (res) {
        if (res && res.wrote) return;
        if (writeText) return writeText(text);
      });
    }
    if (writeText) {
      clip.writeText = function (text) { return rewritten(text, ""); };
    }
    if (write) {
      clip.write = function (items) {
        var first = items && items[0];
        if (!first || !first.getType) return write(items);
        return first.getType("text/plain").then(function (blob) { return blob.text(); }).then(function (text) {
          return rewritten(text, "");
        }).catch(function () { return write(items); });
      };
    }
    clip.__rv = true;
  }
  installClipboard();
  if (!CHAT_ON) return;

  function replay(snapshot) {
    passComposer = snapshot.composer || snapshot.button || document.body;
    try {
      if (snapshot.type === "keydown" && snapshot.composer) {
        snapshot.composer.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", bubbles: true, cancelable: true }));
      } else if (snapshot.button) {
        snapshot.button.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window }));
      }
    } finally {
      passComposer = null;
    }
  }

  function handleSend(ev, composer) {
    if (!composer) {
      ev.preventDefault();
      ev.stopPropagation();
      ask("note", { blocked: true }).catch(function () {});
      return;
    }
    var original = RoboVeilComposer.readComposer(composer);
    if (!RoboVeilComposer.norm(original)) return;
    ev.preventDefault();
    ev.stopPropagation();
    ev.stopImmediatePropagation();
    var button = ev.target && ev.target.closest ? ev.target.closest("button, [role='button']") : null;
    lastAttempt = { type: ev.type, composer: composer, button: button };
    pending = { phase: "editing", at: Date.now() };
    ask("protect", { text: original }).then(function (res) {
      if (!res.enabled) {
        pending = null;
        replay(lastAttempt);
        return;
      }
      if (!res.count) {
        pending = null;
        replay(lastAttempt);
        return;
      }
      var redacted = res.redacted || "";
      var started = Date.now();
      function settle() {
        RoboVeilComposer.writeComposer(composer, redacted);
        var readback = RoboVeilComposer.readComposer(composer);
        var stuck = !RoboVeilComposer.tagsSettled(readback, redacted);
        if (!stuck || Date.now() - started > 800) {
          return ask("confirm", { readback: readback, redacted: redacted });
        }
        return new Promise(function (resolve) { setTimeout(resolve, 40); }).then(settle);
      }
      return settle();
    }).then(function (decision) {
      if (!decision) return;
      if (!decision.allow) {
        pending = { phase: "blocked", at: Date.now() };
        return;
      }
      pending = { phase: "verified", at: Date.now(), composerVerified: true };
      replay(lastAttempt);
    }).catch(function () {
      pending = { phase: "blocked", at: Date.now() };
      ask("note", { blocked: true }).catch(function () {});
    });
  }

  function prepared(ev, composer) {
    if (!composer) return "block";
    composer.setAttribute("data-rv-ask", "1");
    document.dispatchEvent(new CustomEvent("roboveil-prepare"));
    var decision = composer.getAttribute("data-rv-decision") || "block";
    composer.removeAttribute("data-rv-ask");
    composer.removeAttribute("data-rv-decision");
    if (decision === "allow") {
      var out = composer.getAttribute("data-rv-out");
      composer.removeAttribute("data-rv-out");
      if (out) {
        RoboVeilComposer.writeComposer(composer, out);
        var readback = RoboVeilComposer.readComposer(composer);
        if (!RoboVeilComposer.tagsSettled(readback, out)) return "block";
      }
      pending = { phase: "verified", at: Date.now(), composerVerified: true };
      if (ev && (ev.type === "click" || ev.type === "keydown")) document.dispatchEvent(new CustomEvent("roboveil-sent"));
      return "allow";
    }
    return "block";
  }

  document.addEventListener("roboveil-apply", function () {
    var el = document.querySelector("[data-rv-out]");
    if (!el) return;
    var out = el.getAttribute("data-rv-out");
    el.removeAttribute("data-rv-out");
    if (!out) return;
    setTimeout(function () { RoboVeilComposer.writeComposer(el, out); }, 0);
  });

  document.addEventListener("pointerdown", function (ev) {
    if (passComposer) return;
    if (!RoboVeilComposer.isAiSendButton(ev.target)) return;
    var composer = RoboVeilComposer.findComposer(document, ev.target);
    prepared(ev, composer);
  }, true);

  document.addEventListener("keydown", function (ev) {
    if (passComposer) return;
    if (ev.key !== "Enter" || ev.shiftKey || ev.altKey || ev.ctrlKey || ev.metaKey || ev.isComposing) return;
    var composer = RoboVeilComposer.findComposer(document, ev.target);
    if (!composer || !RoboVeilComposer.isAiComposer(composer)) return;
    if (ev.target !== composer && !(composer.contains && composer.contains(ev.target))) return;
    if (prepared(ev, composer) === "allow") return;
    handleSend(ev, composer);
  }, true);

  document.addEventListener("click", function (ev) {
    if (passComposer) return;
    if (!RoboVeilComposer.isAiSendButton(ev.target)) return;
    var composer = RoboVeilComposer.findComposer(document, ev.target);
    if (prepared(ev, composer) === "allow") return;
    handleSend(ev, composer);
  }, true);

  window.addEventListener("message", function (ev) {
    if (ev.source !== window || !ev.data || ev.data.source !== "roboveil-content" || ev.data.kind !== "send-anyway") return;
    networkBypass = true;
    pending = null;
    if (lastAttempt) replay(lastAttempt);
  });

  function hostOf(url) {
    try { return new URL(url, location.href).hostname; } catch (err) { return ""; }
  }

  async function readAny(body, request) {
    if (typeof body === "string") return body;
    if (body == null && request && request.clone) {
      try { return await request.clone().text(); } catch (err) { return null; }
    }
    if (typeof URLSearchParams !== "undefined" && body instanceof URLSearchParams) return body.toString();
    if (typeof Blob !== "undefined" && body instanceof Blob) {
      try { return await body.text(); } catch (err2) { return null; }
    }
    if (body instanceof ArrayBuffer) return new TextDecoder().decode(body);
    if (ArrayBuffer.isView && ArrayBuffer.isView(body)) return new TextDecoder().decode(body);
    return null;
  }

  async function gate(method, text, readable) {
    var age = pending ? Date.now() - pending.at : 99999;
    var methodName = String(method || "GET").toUpperCase();
    if (networkBypass) {
      networkBypass = false;
      return null;
    }
    if (methodName === "GET" || methodName === "HEAD" || methodName === "OPTIONS") return null;
    if (!pending) return null;
    if (pending.phase === "editing" || pending.phase === "blocked") {
      ask("note", { blocked: true }).catch(function () {});
      throw new Error("blocked");
    }
    if (!readable) {
      if (pending.composerVerified && age >= 0 && age < 8000) {
        pending.composerVerified = false;
        return null;
      }
      ask("note", { blocked: true }).catch(function () {});
      throw new Error("blocked");
    }
    var scrubbed = await ask("scrub", { body: text });
    if (scrubbed.block) {
      ask("note", { blocked: true }).catch(function () {});
      throw new Error("blocked");
    }
    if (typeof scrubbed.body === "string" && scrubbed.body !== text) return scrubbed.body;
    return null;
  }

  var origFetch = window.fetch;
  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    var hostName = hostOf(url);
    if (!CHAT.test(hostName) && !RoboVeilComposer.isMailHost(hostName)) return origFetch.apply(this, arguments);
    if (!pending && !networkBypass) return origFetch.apply(this, arguments);
    var method = (init && init.method) || (input && input.method) || "GET";
    return (async function () {
      var body = init && Object.prototype.hasOwnProperty.call(init, "body") ? init.body : undefined;
      var fromRequest = body == null && typeof Request !== "undefined" && input instanceof Request;
      var text = await readAny(body, fromRequest ? input : null);
      var replacement = await gate(method, text, typeof text === "string");
      if (replacement != null && !fromRequest) return origFetch.call(window, input, Object.assign({}, init, { body: replacement }));
      if (replacement != null && fromRequest) return origFetch.call(window, new Request(input, { body: replacement }));
      return origFetch.call(window, input, init);
    })();
  };

  document.documentElement.dataset.roboveilHook = "1";
  } catch (err) {
    try { console.error("[RoboVeil]", err && err.message ? err.message : err); } catch (e) {}
  }
})();
