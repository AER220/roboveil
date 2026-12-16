const test = require("node:test");
const assert = require("node:assert/strict");
const c = require("./extension/composer.js");

const PAIRS = [
  { value: "Jane Doe", token: "[NAME_1]" },
  { value: "jane@example.com", token: "[EMAIL_1]" },
  { value: "315-555-0100", token: "[PHONE_1]" },
  { value: "12 Main St", token: "[ADDRESS_1]" }
];
const ORIGINAL = "My name is Jane Doe, email jane@example.com, call 315-555-0100, I live at 12 Main St";
const REDACTED = "My name is [NAME_1], email [EMAIL_1], call [PHONE_1], I live at [ADDRESS_1]";

test("a ProseMirror-style readback with placeholders is verified", () => {
  const decision = c.decideComposerSend({
    enabled: true,
    ok: true,
    original: ORIGINAL,
    redacted: REDACTED,
    readback: REDACTED + "\n",
    pairs: PAIRS,
    count: 4
  });
  assert.equal(decision.action, "allow");
  assert.equal(decision.verified, true);
  assert.equal(decision.count, 4);
});

test("a text box that still shows the email is blocked", () => {
  const decision = c.decideComposerSend({
    enabled: true,
    ok: true,
    original: ORIGINAL,
    redacted: REDACTED,
    readback: ORIGINAL,
    pairs: PAIRS,
    count: 4
  });
  assert.equal(decision.action, "block");
  assert.equal(decision.verified, false);
});

test("redaction failure blocks and an empty box is allowed", () => {
  assert.equal(c.decideComposerSend({ enabled: true, ok: false, original: ORIGINAL, pairs: PAIRS }).action, "block");
  assert.equal(c.decideComposerSend({ enabled: true, ok: true, original: "  ", redacted: "", readback: "", pairs: [] }).action, "allow");
  assert.equal(c.decideComposerSend({ enabled: false, ok: true, original: ORIGINAL, readback: ORIGINAL, pairs: PAIRS }).action, "allow");
});

test("scrub replaces raw values in a request body", () => {
  const body = JSON.stringify({ parts: [ORIGINAL] });
  const next = c.scrubBody(body, PAIRS);
  assert.equal(next.includes("Jane Doe"), false);
  assert.equal(next.includes("jane@example.com"), false);
  assert.equal(next.includes("[NAME_1]"), true);
  const decision = c.decideNetwork({ method: "POST", readable: true, body: body, pairs: PAIRS, pending: true, ageMs: 10 });
  assert.equal(decision.action, "allow");
  assert.equal(decision.changed, true);
  assert.equal(decision.body.includes("315-555-0100"), false);
});

test("an unreadable body is blocked unless the composer was just verified", () => {
  const blocked = c.decideNetwork({
    method: "POST", readable: false, pairs: PAIRS, pending: true, composerVerified: false, ageMs: 100
  });
  assert.equal(blocked.action, "block");
  const allowed = c.decideNetwork({
    method: "POST", readable: false, pairs: PAIRS, pending: true, composerVerified: true, ageMs: 100
  });
  assert.equal(allowed.action, "allow");
  assert.equal(allowed.where, "composer");
  const stale = c.decideNetwork({
    method: "POST", readable: false, pairs: PAIRS, pending: true, composerVerified: true, ageMs: 9000
  });
  assert.equal(stale.action, "block");
});

test("mail hosts are recognized and a normal mail Send is not an AI button", () => {
  assert.equal(c.isMailHost("mail.google.com"), true);
  assert.equal(c.isMailHost("outlook.office.com"), true);
  assert.equal(c.isMailHost("chatgpt.com"), false);
});

test("kept values are not copied into the receipt event", () => {
  const record = c.buildKeptRecord({
    confirmed: true,
    outgoing: "My name is [NAME_1], email [EMAIL_1]",
    items: [
      { placeholder: "[NAME_1]", entityType: "PERSON", value: "Jane Doe" },
      { placeholder: "[EMAIL_1]", entityType: "EMAIL_ADDRESS", value: "jane@example.com" }
    ]
  });
  assert.equal(record.verified, true);
  assert.equal(record.outgoing.includes("Jane Doe"), false);
  const event = c.bridgeEventFromSend(record, "chatgpt.com", "core");
  const blob = JSON.stringify(event);
  assert.equal(blob.includes("Jane Doe"), false);
  assert.equal(blob.includes("jane@example.com"), false);
  assert.equal(blob.includes("[NAME_1]"), false);
  assert.equal(event.counts.PERSON, 1);
  assert.equal(event.counts.EMAIL_ADDRESS, 1);
  assert.deepEqual(Object.keys(event).sort(), ["counts", "host", "mode"]);
});

test("a readable body that still contains a raw value is blocked", () => {
  const decision = c.decideNetwork({
    method: "POST",
    readable: true,
    body: "hello Jane Doe",
    pairs: [{ value: "Jane Doe", token: "" }],
    pending: true,
    ageMs: 10
  });
  assert.equal(decision.action, "block");
});

test("extra spaces still count as the original value", () => {
  const decision = c.decideComposerSend({
    enabled: true,
    ok: true,
    original: "Hi my name is  Jane Doe",
    redacted: "Hi my name is  [NAME_1]",
    readback: "Hi my name is Jane Doe",
    pairs: [{ value: "Jane  Doe", token: "[NAME_1]" }],
    count: 1
  });
  assert.equal(decision.action, "block");
});

function boxNode(id, parent) {
  return {
    nodeType: 1,
    id: id || "",
    className: "",
    parentElement: parent || null,
    getAttribute: function () { return null; }
  };
}

test("the prompt shield skips the widget, panel, and demo controls", () => {
  const page = boxNode("main");
  const prompt = boxNode("prompt", page);
  assert.equal(c.shieldHostOk(prompt), true);
  assert.equal(c.shieldHostOk(boxNode("note", boxNode("roboveil-root"))), false);
  assert.equal(c.shieldHostOk(boxNode("outbound", boxNode("pane", page))), true);
  const kept = boxNode("outbound", page);
  kept.getAttribute = function (name) { return name === "data-roboveil-keep" ? "1" : null; };
  assert.equal(c.shieldHostOk(kept), false);
  assert.equal(c.shieldHostOk(boxNode("send")), false);
  const chip = boxNode("value", page);
  chip.className = "rv-chip";
  assert.equal(c.shieldHostOk(chip), false);
});

test("the shield stays in a prompt corner that is clear of the panel", () => {
  const prompt = { top: 300, left: 40, right: 900, bottom: 460 };
  const panel = { top: 64, left: 700, right: 1020, bottom: 500 };
  const spot = c.shieldPosition(prompt, [panel], 32);
  assert.ok(spot);
  assert.ok(spot.top >= prompt.top && spot.left >= prompt.left);
  assert.ok(spot.top + 32 <= prompt.bottom && spot.left + 32 <= prompt.right);
  assert.ok(spot.left + 32 <= panel.left);
  const both = c.shieldPosition(prompt, [
    { top: 400, left: 820, right: 900, bottom: 460 },
    { top: 400, left: 40, right: 120, bottom: 460 }
  ], 32);
  assert.equal(both, null);
});

test("a readback without brackets still counts as verified when the tags and no raw values remain", () => {
  const decision = c.decideComposerSend({
    enabled: true,
    ok: true,
    original: "to my landlord Robert King at 742 Evergreen Terrace, Springfield, IL 62704",
    redacted: "to my landlord [Person_1: landlord] at [Address_1: Springfield, IL]",
    readback: "to my landlord Person_1: landlord at Address_1: Springfield, IL",
    pairs: [
      { value: "Robert King", token: "[Person_1]" },
      { value: "742 Evergreen Terrace, Springfield, IL 62704", token: "[Address_1]" }
    ],
    count: 2
  });
  assert.equal(decision.action, "allow");
  assert.equal(decision.verified, true);
});

test("a panel size stays inside the screen and inside the text range", () => {
  const big = c.clampPanel({ w: 4000, h: 20, font: 40 }, { width: 1280, height: 800 });
  assert.equal(big.w, 720);
  assert.equal(big.h, 240);
  assert.equal(big.font, 20);
  const small = c.clampPanel({ w: 10, h: 9000, font: 8 }, { width: 900, height: 700 });
  assert.equal(small.w, 280);
  assert.ok(small.h <= 700 - 24);
  assert.equal(small.font, 12);
});

test("a saved pill position that is off screen is pulled back on", () => {
  const far = c.clampPlace({ x: 4000, y: -80, docked: false }, { width: 1280, height: 720 });
  assert.ok(far.x >= 0 && far.x <= 1280 - 48);
  assert.ok(far.y >= 0 && far.y <= 720 - 24);
  const fine = c.clampPlace({ x: 24, y: 16, docked: false }, { width: 1280, height: 720 });
  assert.equal(fine.x, 24);
  assert.equal(fine.y, 16);
  const tucked = c.clampPlace({ x: 9000, y: 40, docked: true }, { width: 1280, height: 720 });
  assert.equal(tucked.docked, true);
  assert.ok(tucked.x <= 1280 - 48);
});

test("repeated blocked sends collapse into one row", () => {
  const blocked = { blocked: true, verified: false, items: [{ placeholder: "[NAME_1]", value: "Jane Doe" }] };
  let sends = c.collapseKept([], blocked);
  sends = c.collapseKept(sends, blocked);
  sends = c.collapseKept(sends, blocked);
  assert.equal(sends.length, 1);
  assert.equal(sends[0].repeat, 3);
  sends = c.collapseKept(sends, { blocked: false, verified: true, items: blocked.items });
  assert.equal(sends.length, 1);
  assert.equal(sends[0].verified, true);
});
