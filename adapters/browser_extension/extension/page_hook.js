/* Runs in the page. Rewrites chat request bodies before they leave the tab.
   The placeholder map never enters this world. The content script does the redaction. */
(function () {
  var CHAT = /^(?:[\w-]+\.)*(?:chatgpt\.com|chat\.openai\.com|claude\.ai|gemini\.google\.com)$/i;

  function hostOf(url) {
    try {
      return new URL(url, location.href).hostname;
    } catch (err) {
      return "";
    }
  }

  function shouldHandle(url) {
    return CHAT.test(hostOf(url || location.href));
  }

  function notify(kind) {
    window.postMessage({ source: "roboveil-page", kind: "status", status: kind }, "*");
  }

  function askRedact(texts) {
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
        if (!ev.data.ok) reject(new Error(ev.data.error || "redact failed"));
        else resolve(ev.data.redacted);
      }
      window.addEventListener("message", onMsg);
      window.postMessage({ source: "roboveil-page", id: id, kind: "redact", texts: texts }, "*");
    });
  }

  async function rewrite(body) {
    if (typeof RoboVeilRedact === "undefined" || !RoboVeilRedact.rewritePayload) {
      throw new Error("rewrite helper missing");
    }
    return RoboVeilRedact.rewritePayload(body, askRedact);
  }

  function report(result) {
    if (!result.recognized) notify("unrecognized");
    else if (result.changed) notify("redacted");
    else notify("checked");
  }

  var origFetch = window.fetch;
  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    if (!shouldHandle(url)) return origFetch.apply(this, arguments);
    return (async function () {
      var body = init && Object.prototype.hasOwnProperty.call(init, "body") ? init.body : undefined;
      var fromRequest = false;
      if (body == null && typeof Request !== "undefined" && input instanceof Request) {
        body = await input.clone().text();
        fromRequest = true;
      }
      if (typeof body !== "string") {
        notify("skipped");
        return origFetch.call(window, input, init);
      }
      var result = await rewrite(body);
      report(result);
      if (!fromRequest) {
        var nextInit = Object.assign({}, init, { body: result.body });
        return origFetch.call(window, input, nextInit);
      }
      return origFetch.call(window, new Request(input, { body: result.body }));
    })();
  };

  var origSend = XMLHttpRequest.prototype.send;
  var origOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, url) {
    this.__rvUrl = url;
    return origOpen.apply(this, arguments);
  };
  XMLHttpRequest.prototype.send = function (body) {
    if (typeof body !== "string" || !shouldHandle(this.__rvUrl || location.href)) {
      return origSend.call(this, body);
    }
    var xhr = this;
    rewrite(body).then(function (result) {
      report(result);
      origSend.call(xhr, result.body);
    }).catch(function () {
      notify("blocked");
    });
  };

  var OrigWS = window.WebSocket;
  if (typeof OrigWS === "function") {
    function Wrapped(url, protocols) {
      var ws = protocols === undefined ? new OrigWS(url) : new OrigWS(url, protocols);
      if (!shouldHandle(url)) return ws;
      var origWsSend = ws.send;
      var chain = Promise.resolve();
      ws.send = function (data) {
        if (typeof data !== "string") return origWsSend.call(ws, data);
        chain = chain.then(function () {
          return rewrite(data);
        }).then(function (result) {
          report(result);
          origWsSend.call(ws, result.body);
        }).catch(function () {
          notify("blocked");
        });
      };
      return ws;
    }
    Wrapped.prototype = OrigWS.prototype;
    window.WebSocket = Wrapped;
  }
})();
