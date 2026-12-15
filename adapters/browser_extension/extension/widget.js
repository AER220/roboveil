/* Floating widget. Shadow DOM so the chat site's CSS cannot restyle it,
   and this widget does not change the page layout. */
(function (g) {
  var CSS = [
    ":host { all: initial; }",
    "* { box-sizing: border-box; }",
    ".pill, .card { font-family: ui-sans-serif, system-ui, Segoe UI, Helvetica, Arial, sans-serif; }",
    ".pill {",
    "  position: fixed; top: 16px; right: 16px; z-index: 2147483646;",
    "  display: inline-flex; align-items: center; gap: 8px;",
    "  width: max-content; min-width: 160px; max-width: calc(100vw - 24px);",
    "  height: 40px; padding: 0 12px 0 10px; border-radius: 999px; cursor: pointer;",
    "  white-space: nowrap;",
    "  border: 1px solid rgba(255,255,255,.45);",
    "  background: color-mix(in srgb, #0c1424 88%, transparent);",
    "  color: #f8fafc; box-shadow: 0 10px 28px rgba(12,20,36,.22);",
    "  backdrop-filter: blur(14px) saturate(1.2);",
    "  pointer-events: auto;",
    "}",
    ".mark { width: 18px; height: 18px; display: block; }",
    ".name { font-weight: 700; letter-spacing: .01em; font-size: 14px; flex-shrink: 0; white-space: nowrap; }",
    ".meta { font-size: 12px; color: #d7e3f0; flex-shrink: 0; white-space: nowrap; }",
    ".pill.ok { background: #0d6b4c; }",
    ".pill.away { display: none; }",
    ".head { display: flex; align-items: center; justify-content: space-between; gap: 8px; cursor: grab; }",
    ".tab {",
    "  position: fixed; top: 42%; right: 0; z-index: 2147483646;",
    "  width: 22px; height: 84px; padding: 0; border: 0; border-radius: 10px 0 0 10px;",
    "  background: #0c1424; color: #fff; font: 700 11px/1 ui-sans-serif, system-ui, sans-serif;",
    "  writing-mode: vertical-rl; cursor: pointer; pointer-events: auto;",
    "}",
    ".tab:hover, .tab:focus { width: 28px; }",
    ".card {",
    "  position: fixed; top: 64px; right: 16px; z-index: 2147483646;",
    "  width: min(320px, calc(100vw - 24px)); max-height: 420px; overflow: auto;",
    "  padding: 14px 14px 12px; border-radius: 18px; pointer-events: auto;",
    "  background: color-mix(in srgb, #ffffff 86%, transparent);",
    "  color: #1c2b3a; border: 1px solid rgba(213,223,235,.9);",
    "  box-shadow: 0 18px 50px rgba(12,20,36,.18);",
    "  backdrop-filter: blur(18px) saturate(1.15);",
    "}",
    ".card h2 { margin: 0; font-size: 16px; letter-spacing: -0.02em; color: #122033; }",
    ".sub { margin: 4px 0 10px; color: #3e5166; font-size: 13px; }",
    ".row { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: 8px 0; font-size: 14px; }",
    ".cols { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }",
    ".col { background: rgba(243,246,250,.85); border-radius: 12px; padding: 8px; min-width: 0; }",
    ".col h3 { margin: 0 0 6px; font-size: 11px; letter-spacing: .06em; text-transform: uppercase; color: #3e5166; }",
    ".out { margin: 0; white-space: pre-wrap; word-break: break-word; font: 12.5px/1.4 ui-monospace, Consolas, monospace; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }",
    ".status { display: inline-flex; align-items: center; gap: 6px; font-weight: 700; font-size: 13px; margin: 0 0 8px; }",
    ".status.ok { color: #0d6b4c; }",
    ".status.bad { color: #9f1239; }",
    ".check { width: 16px; height: 16px; }",
    ".check path { stroke-dasharray: 20; stroke-dashoffset: 20; }",
    ".status.ok .check path { animation: draw .45s ease forwards; }",
    "@keyframes draw { to { stroke-dashoffset: 0; } }",
    ".chip { display: inline-flex; align-items: center; gap: 6px; margin: 0 0 6px; padding: 3px 8px; border-radius: 999px; font-size: 12px; font-weight: 650; }",
    ".chip b { font-weight: 700; }",
    ".namechip { background: #dbeafe; color: #1e3a8a; }",
    ".email { background: #ede9fe; color: #5b21b6; }",
    ".phone { background: #fef3c7; color: #92400e; }",
    ".address { background: #d1fae5; color: #065f46; }",
    ".id { background: #ffe4e6; color: #9f1239; }",
    ".risk { background: #9f1239; color: #fff; }",
    ".warn { margin: 6px 0 0; color: #9f1239; font-size: 12px; font-weight: 700; }",
    ".local { display: none; }",
    ".local.show { display: block; }",
    "button.link, button.tiny {",
    "  border: 0; background: transparent; color: #0b4f8a; font-weight: 700; cursor: pointer; padding: 0;",
    "}",
    "button.block { margin-top: 8px; width: 100%; border: 0; border-radius: 10px; padding: 8px 10px; font-weight: 700; cursor: pointer; background: #0c1424; color: white; }",
    "details.words { margin-top: 10px; font-size: 13px; }",
    "details.words summary { cursor: pointer; font-weight: 700; color: #122033; }",
    "textarea, input.term { width: 100%; margin-top: 6px; border: 1px solid #d5dfeb; border-radius: 8px; padding: 6px 8px; font: 13px/1.4 inherit; color: inherit; background: transparent; }",
    "textarea { min-height: 64px; resize: vertical; }",
    ".send { border-top: 1px solid rgba(213,223,235,.9); margin-top: 10px; padding-top: 10px; }",
    ".empty { color: #3e5166; font-size: 13px; margin: 0; }",
    "@media (prefers-color-scheme: dark) {",
    "  .card { background: color-mix(in srgb, #0c1424 90%, transparent); color: #e7eef6; border-color: rgba(255,255,255,.12); }",
    "  .card h2 { color: #f8fafc; }",
    "  .sub, .col h3, .empty, details.words summary { color: #d7e3f0; }",
    "  .col { background: rgba(255,255,255,.06); }",
    "  .namechip { background: #1e3a8a; color: #dbeafe; }",
    "  .email { background: #5b21b6; color: #ede9fe; }",
    "  .phone { background: #92400e; color: #fef3c7; }",
    "  .address { background: #065f46; color: #d1fae5; }",
    "  .id { background: #9f1239; color: #ffe4e6; }",
    "  button.link, button.tiny { color: #93c5fd; }",
    "}",
    "@media (prefers-reduced-motion: reduce) {",
    "  .status.ok .check path { animation: none; stroke-dashoffset: 0; }",
    "}"
  ].join("\n");

  function chipClass(type) {
    if (type === "SECRET" || type === "US_SSN" || type === "ITIN" || type === "CREDIT_CARD" || type === "CVV" || type === "ROUTING" || type === "IBAN" || type === "ACCOUNT_NUMBER") return "risk";
    if (type === "PERSON") return "namechip";
    if (type === "EMAIL_ADDRESS") return "email";
    if (type === "PHONE_NUMBER") return "phone";
    if (type === "US_ADDRESS" || type === "LOCATION") return "address";
    return "id";
  }

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function shield() {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 32 32");
    svg.setAttribute("class", "mark");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = "<path d='M16 4l9 3.4v6.4c0 5.6-3.7 9.6-9 11.2-5.3-1.6-9-5.6-9-11.2V7.4L16 4z' fill='none' stroke='#fff' stroke-width='2'/>";
    return svg;
  }

  function check() {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 16 16");
    svg.setAttribute("class", "check");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML = "<path d='M3 8.2l3.2 3.2L13 4.6' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round'/>";
    return svg;
  }

  function mount(parent, handlers) {
    var host = document.createElement("div");
    host.id = "roboveil-root";
    host.setAttribute("style", "position:fixed;inset:0 auto auto 0;width:0;height:0;overflow:visible;z-index:2147483646;pointer-events:none;");
    var shadow = host.attachShadow({ mode: "open" });
    var style = document.createElement("style");
    style.textContent = CSS;
    shadow.appendChild(style);

    var pill = el("button", "pill");
    pill.id = "roboveil-badge";
    pill.type = "button";
    pill.setAttribute("aria-expanded", "false");
    pill.appendChild(shield());
    var name = el("span", "name", "RoboVeil");
    var meta = el("span", "meta", "On");
    pill.appendChild(name);
    pill.appendChild(meta);

    var card = el("section", "card");
    card.id = "roboveil-card";
    card.hidden = true;
    card.setAttribute("role", "region");
    card.setAttribute("aria-label", "RoboVeil");

    var head = el("div", "head");
    var title = el("h2", "", "RoboVeil");
    var dockBtn = el("button", "link", "Dock");
    dockBtn.type = "button";
    head.appendChild(title);
    head.appendChild(dockBtn);
    var sub = el("p", "sub", "Built-in mode catches common names, addresses, and keys. The optional local app catches more.");
    var tab = el("button", "tab", "RoboVeil");
    tab.type = "button";
    tab.hidden = true;
    tab.setAttribute("aria-label", "Show RoboVeil");
    var protect = el("label", "row");
    protect.appendChild(el("span", "", "Protection"));
    var protectInput = el("input");
    protectInput.type = "checkbox";
    protectInput.checked = true;
    protect.appendChild(protectInput);
    var swapRow = el("label", "row");
    swapRow.appendChild(el("span", "", "Swap on screen"));
    var swapInput = el("input");
    swapInput.type = "checkbox";
    swapInput.id = "rv-swap";
    swapInput.checked = true;
    swapRow.appendChild(swapInput);
    var list = el("div", "sends");
    var tools = el("div", "row");
    var clear = el("button", "link", "Clear now");
    clear.type = "button";
    var flip = el("button", "link", "Flip all");
    flip.type = "button";
    flip.id = "rv-flip";
    tools.appendChild(flip);
    tools.appendChild(clear);
    card.appendChild(head);
    card.appendChild(sub);
    card.appendChild(protect);
    card.appendChild(swapRow);
    var words = el("details", "words");
    var summary = el("summary", "", "Custom words");
    var company = el("input", "term");
    company.placeholder = "Company";
    company.setAttribute("aria-label", "Company");
    var client = el("input", "term");
    client.placeholder = "Client";
    client.setAttribute("aria-label", "Client");
    var project = el("input", "term");
    project.placeholder = "Project name";
    project.setAttribute("aria-label", "Project name");
    var customBox = el("textarea");
    customBox.placeholder = "One extra term per line. Leave common words out.";
    customBox.setAttribute("aria-label", "Custom words");
    var saveWords = el("button", "block", "Save words");
    saveWords.type = "button";
    words.appendChild(summary);
    words.appendChild(company);
    words.appendChild(client);
    words.appendChild(project);
    words.appendChild(customBox);
    words.appendChild(saveWords);
    card.appendChild(list);
    card.appendChild(tools);
    card.appendChild(words);
    shadow.appendChild(pill);
    shadow.appendChild(tab);
    shadow.appendChild(card);
    (parent || document.documentElement).appendChild(host);

    var state = { open: false, showValues: false, enabled: true, swap: true, mode: "builtin", count: 0, sends: [] };
    var place = { x: null, y: null, docked: false };
    var dragging = false;

    function applyPlace() {
      tab.hidden = !place.docked;
      pill.classList.toggle("away", place.docked && !state.open);
      if (place.x == null || place.y == null) {
        pill.style.top = "16px";
        pill.style.right = "16px";
        pill.style.left = "auto";
        card.style.top = "64px";
        card.style.right = "16px";
        card.style.left = "auto";
      } else {
        pill.style.left = place.x + "px";
        pill.style.top = place.y + "px";
        pill.style.right = "auto";
        card.style.left = Math.max(8, Math.min(place.x, window.innerWidth - 328)) + "px";
        card.style.top = Math.max(8, Math.min(place.y + 48, window.innerHeight - 120)) + "px";
        card.style.right = "auto";
      }
      if (handlers && handlers.onLayout) handlers.onLayout();
    }

    function savePlace() {
      if (handlers && handlers.onPlace) handlers.onPlace({ x: place.x, y: place.y, docked: place.docked });
    }

    function paint() {
      var modeWord = !state.enabled ? "Off" : (state.mode === "core" ? "Core" : "Built-in");
      meta.textContent = modeWord + " \u00b7 " + state.count;
      pill.classList.toggle("ok", !!(state.sends[0] && state.sends[0].verified));
      pill.setAttribute("aria-label", "RoboVeil " + modeWord + ", " + state.count + " items this session");
      protectInput.checked = state.enabled;
      swapInput.checked = state.swap;
      sub.textContent = !state.enabled
        ? "Protection is off. Sends are not changed."
        : (state.mode === "core"
          ? "Local app is on. It catches more than built-in mode."
          : "Built-in mode catches common names, addresses, and keys. The optional local app catches more.");
      list.textContent = "";
      if (!state.sends.length) {
        list.appendChild(el("p", "empty", "Nothing held back yet. Send a message and the swap shows up here."));
        return;
      }
      state.sends.forEach(function (send, index) {
        var block = el("div", "send");
        var status = el("div", "status " + (send.verified ? "ok" : (send.blocked ? "bad" : "")));
        if (send.verified) status.appendChild(check());
        var label = send.verified ? "verified" : (send.blocked ? "not verified, blocked" : "nothing held back");
        if (send.blocked && send.repeat > 1) label += " · " + send.repeat + " tries";
        status.appendChild(document.createTextNode(label));
        block.appendChild(status);
        var cols = el("div", "cols");
        var left = el("div", "col");
        left.appendChild(el("h3", "", "What the AI sees"));
        left.appendChild(el("pre", "out", send.outgoing || (send.verified ? "" : "Not sent.")));
        var right = el("div", "col");
        right.appendChild(el("h3", "", "What stays on your computer"));
        var toggle = el("button", "tiny", state.showValues ? "Hide values" : "Show values");
        toggle.type = "button";
        toggle.addEventListener("click", function () {
          state.showValues = !state.showValues;
          paint();
        });
        right.appendChild(toggle);
        var local = el("div", "local" + (state.showValues ? " show" : ""));
        (send.items || []).forEach(function (item) {
          var chip = el("div", "chip " + chipClass(item.entityType));
          chip.appendChild(el("b", "", item.placeholder || ""));
          chip.appendChild(document.createTextNode(" " + (item.provider || item.entityType || "ID") + " "));
          chip.appendChild(document.createTextNode(item.value || ""));
          local.appendChild(chip);
        });
        right.appendChild(local);
        cols.appendChild(left);
        cols.appendChild(right);
        block.appendChild(cols);
        if (!send.verified && index === 0 && handlers && handlers.onSendAnyway) {
          var anyway = el("button", "block", "Send anyway");
          anyway.type = "button";
          anyway.addEventListener("click", function () { handlers.onSendAnyway(); });
          block.appendChild(anyway);
        }
        if ((send.items || []).some(function (item) { return item.entityType === "SECRET"; })) {
          block.appendChild(el("p", "warn", "This looks like a real key. Consider rotating it."));
        }
        list.appendChild(block);
      });
    }

    function setOpen(open) {
      state.open = open;
      card.hidden = !open;
      pill.setAttribute("aria-expanded", open ? "true" : "false");
      applyPlace();
    }
    pill.addEventListener("click", function () {
      if (dragging) return;
      setOpen(!state.open);
    });
    dockBtn.addEventListener("click", function (ev) {
      ev.stopPropagation();
      place.docked = true;
      setOpen(false);
      savePlace();
    });
    tab.addEventListener("mouseenter", function () {
      pill.classList.remove("away");
    });
    tab.addEventListener("mouseleave", function () {
      if (place.docked && !state.open) pill.classList.add("away");
    });
    tab.addEventListener("click", function () {
      place.docked = false;
      setOpen(true);
      savePlace();
    });
    head.addEventListener("pointerdown", function (ev) {
      if (ev.target === dockBtn) return;
      var rect = pill.getBoundingClientRect();
      var startX = ev.clientX;
      var startY = ev.clientY;
      var originX = rect.left;
      var originY = rect.top;
      dragging = false;
      function move(e) {
        var dx = e.clientX - startX;
        var dy = e.clientY - startY;
        if (Math.abs(dx) + Math.abs(dy) < 4) return;
        dragging = true;
        var x = originX + dx;
        var y = originY + dy;
        var w = pill.offsetWidth || 160;
        var h = 40;
        if (x < 24) x = 8;
        if (y < 24) y = 8;
        if (window.innerWidth - (x + w) < 24) x = Math.max(8, window.innerWidth - w - 8);
        if (window.innerHeight - (y + h) < 24) y = Math.max(8, window.innerHeight - h - 8);
        place.x = Math.round(x);
        place.y = Math.round(y);
        place.docked = false;
        applyPlace();
      }
      function up() {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        if (dragging) savePlace();
        setTimeout(function () { dragging = false; }, 0);
      }
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
    });
    protectInput.addEventListener("change", function () {
      state.enabled = protectInput.checked;
      if (handlers && handlers.onEnabled) handlers.onEnabled(state.enabled);
    });
    swapInput.addEventListener("change", function () {
      state.swap = swapInput.checked;
      if (handlers && handlers.onSwap) handlers.onSwap(state.swap);
    });
    clear.addEventListener("click", function () {
      if (handlers && handlers.onClear) handlers.onClear();
    });
    flip.addEventListener("click", function () {
      if (handlers && handlers.onFlipAll) handlers.onFlipAll();
    });
    saveWords.addEventListener("click", function () {
      if (handlers && handlers.onCustom) {
        handlers.onCustom({
          customWords: customBox.value.split(/\n+/),
          workTerms: { company: company.value, client: client.value, project: project.value }
        });
      }
    });

    function render(next) {
      state.enabled = next.enabled !== false;
      state.swap = next.swap !== false;
      state.mode = next.mode || "builtin";
      state.count = next.sessionCount || 0;
      state.sends = next.sends || [];
      if (next.place && !dragging) {
        place.x = typeof next.place.x === "number" ? next.place.x : place.x;
        place.y = typeof next.place.y === "number" ? next.place.y : place.y;
        place.docked = next.place.docked === true;
        applyPlace();
      }
      if (document.activeElement !== customBox) {
        customBox.value = (next.customWords || []).join("\n");
      }
      if (next.workTerms) {
        if (document.activeElement !== company) company.value = next.workTerms.company || "";
        if (document.activeElement !== client) client.value = next.workTerms.client || "";
        if (document.activeElement !== project) project.value = next.workTerms.project || "";
      }
      paint();
    }

    paint();
    applyPlace();
    return {
      render: render,
      toggle: function () { setOpen(!state.open); },
      open: function () { setOpen(true); },
      showValues: function () { state.showValues = true; paint(); }
    };
  }

  g.RoboVeilWidget = { mount: mount, chipClass: chipClass };
})(typeof globalThis !== "undefined" ? globalThis : this);
