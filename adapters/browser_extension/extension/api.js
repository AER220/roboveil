/* Tiny bridge so the same files run in Chromium and Firefox.
   Chromium calls back. Firefox often returns a promise. Both are handled. */
(function (g) {
  function api() {
    if (g.chrome && g.chrome.runtime) return g.chrome;
    return g.browser;
  }

  function storageArea(name) {
    var root = api();
    if (!root || !root.storage || !root.storage[name]) return null;
    return root.storage[name];
  }

  function storageGet(name, defaults) {
    return new Promise(function (resolve) {
      var area = storageArea(name);
      var base = defaults || {};
      if (!area) {
        resolve(base);
        return;
      }
      var settled = false;
      function finish(value) {
        if (settled) return;
        settled = true;
        resolve(value || base);
      }
      try {
        var pending = area.get(base, finish);
        if (pending && typeof pending.then === "function") pending.then(finish, function () { finish(base); });
      } catch (err) {
        finish(base);
      }
    });
  }

  function storageSet(name, value) {
    return new Promise(function (resolve) {
      var area = storageArea(name);
      if (!area) {
        resolve();
        return;
      }
      var settled = false;
      function finish() {
        if (settled) return;
        settled = true;
        resolve();
      }
      try {
        var pending = area.set(value, finish);
        if (pending && typeof pending.then === "function") pending.then(finish, finish);
      } catch (err) {
        finish();
      }
    });
  }

  function sendMessage(message) {
    return new Promise(function (resolve) {
      var root = api();
      if (!root || !root.runtime || !root.runtime.sendMessage) {
        resolve(null);
        return;
      }
      var settled = false;
      function finish(value) {
        if (settled) return;
        settled = true;
        resolve(value);
      }
      try {
        var pending = root.runtime.sendMessage(message, finish);
        if (pending && typeof pending.then === "function") pending.then(finish, function () { finish(null); });
      } catch (err) {
        finish(null);
      }
    });
  }

  g.RoboVeilApi = {
    api: api,
    storageGet: storageGet,
    storageSet: storageSet,
    sendMessage: sendMessage
  };
})(typeof globalThis !== "undefined" ? globalThis : this);
