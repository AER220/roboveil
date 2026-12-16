const test = require("node:test");
const assert = require("node:assert/strict");

const store = {
  bookKey: "abc",
  bookCipher: { iv: "iv", data: "cipher" },
  sessionCount: 4,
  enabled: true,
  panelBox: { w: 640, h: 700, font: 14 }
};

function chromeGet(keys, cb) {
  if (keys == null) {
    cb(Object.assign({}, store));
    return;
  }
  if (typeof keys === "object") {
    const out = {};
    Object.keys(keys).forEach(function (key) {
      out[key] = Object.prototype.hasOwnProperty.call(store, key) ? store[key] : keys[key];
    });
    cb(out);
    return;
  }
  cb({});
}

global.chrome = {
  storage: {
    local: { get: chromeGet },
    session: { get: chromeGet }
  },
  runtime: {}
};

require("./extension/api.js");

test("storage get returns the identity book, not only the named defaults", async () => {
  const local = await global.RoboVeilApi.storageGet("local", { enabled: true, swap: true, useCore: false });
  assert.equal(local.bookKey, "abc");
  assert.equal(local.bookCipher.data, "cipher");
  assert.equal(local.sessionCount, 4);
  assert.equal(local.panelBox.w, 640);
  assert.equal(local.enabled, true);
  assert.equal(local.swap, true);
  assert.equal(local.useCore, false);
});
