/* Floating widget. Shadow DOM so the chat site's CSS cannot restyle it,
   and this widget does not change the page layout. */
(function (g) {
  var CSS = [
    ":host { all: initial; }",
    "* { box-sizing: border-box; }",
    ".pill, .card { font-family: ui-sans-serif, system-ui, Segoe UI, Helvetica, Arial, sans-serif; }",
    ".pillwrap { position: fixed; top: 16px; right: 16px; z-index: 2147483646; display: inline-flex; align-items: center; gap: 6px; pointer-events: auto; }",
    ".pill {",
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
    ".pill.away, .pillwrap.away { display: none; }",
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
    "  width: 420px; height: 560px; max-height: none; overflow: hidden;",
    "  padding: 0; border-radius: 18px; pointer-events: auto;",
    "  background: color-mix(in srgb, #ffffff 86%, transparent);",
    "  color: #1c2b3a; border: 1px solid rgba(213,223,235,.9);",
    "  box-shadow: 0 18px 50px rgba(12,20,36,.18);",
    "  backdrop-filter: blur(18px) saturate(1.15);",
    "}",
    ".card h2 { margin: 0; font-size: 16px; letter-spacing: -0.02em; color: #122033; }",
    ".sub { margin: 4px 0 10px; color: #3e5166; font-size: 13px; }",
    ".row { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: 8px 0; font-size: 14px; }",
    ".cols { display: grid; grid-template-columns: 1fr; gap: 8px; }",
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
    "button.danger { margin-top: 8px; width: 100%; border: 0; border-radius: 10px; padding: 8px 10px; font-weight: 700; cursor: pointer; background: #9f1239; color: white; }",
    ".mode { display: flex; gap: 6px; margin: 8px 0; }",
    ".modebtn { flex: 1; border: 1px solid #d5dfeb; background: transparent; border-radius: 999px; padding: 6px 8px; font-weight: 700; cursor: pointer; color: inherit; }",
    ".modebtn.on { background: #0c1424; color: white; border-color: #0c1424; }",
    ".help, .hint { margin: 6px 0; color: #3e5166; font-size: 12px; line-height: 1.4; }",
    ".hgroup { margin: 8px 0; }",
    ".hgroup h3 { margin: 0 0 4px; font-size: 12px; letter-spacing: .02em; font-weight: 700; }",
    ".hrow { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin: 4px 0; }",
    "details.recent, details.words { margin-top: 8px; }",
    "details summary { cursor: pointer; font-weight: 700; }",
    ".lab { display: inline-flex; align-items: center; gap: 4px; }",
    ".sizer { display: inline-flex; align-items: center; gap: 4px; }",
    ".tipwrap { position: relative; display: inline-flex; }",
    ".q { width: 16px; height: 16px; border-radius: 999px; border: 1px solid currentColor; background: transparent; color: inherit; font: 700 11px/14px inherit; cursor: pointer; padding: 0; }",
    ".qtip { display: none; position: absolute; z-index: 8; left: 0; top: calc(100% + 6px); width: 220px; padding: 8px 10px; border-radius: 10px; background: #0c1424; color: #f8fafc; font-size: 12px; font-weight: 500; line-height: 1.35; box-shadow: 0 8px 20px rgba(12,20,36,.28); }",
    ".tipwrap:hover .qtip, .tipwrap:focus-within .qtip, .tipwrap.open .qtip { display: block; }",
    ".pillwrap .qtip, .mode > .tipwrap .qtip { left: auto; right: 0; }",
    ".body { height: 100%; overflow: auto; padding: 14px 16px 18px; }",
    ".edge { position: absolute; z-index: 6; border: 0; padding: 0; background: transparent; }",
    ".edge:after { content: \"\"; position: absolute; background: #0b4f8a; border-radius: 99px; opacity: .7; }",
    ".edge.n, .edge.s { left: 18px; right: 18px; height: 12px; cursor: ns-resize; }",
    ".edge.n { top: -2px; } .edge.s { bottom: -2px; }",
    ".edge.n:after, .edge.s:after { left: 28%; right: 28%; height: 4px; top: 4px; }",
    ".edge.e, .edge.w { top: 18px; bottom: 18px; width: 14px; cursor: ew-resize; }",
    ".edge.e { right: -2px; } .edge.w { left: -2px; }",
    ".edge.w:after, .edge.e:after { top: 22%; bottom: 22%; width: 5px; left: 4px; }",
    ".edge.nw, .edge.ne, .edge.sw, .edge.se { width: 18px; height: 18px; }",
    ".edge.nw { top: -2px; left: -2px; cursor: nwse-resize; }",
    ".edge.ne { top: -2px; right: -2px; cursor: nesw-resize; }",
    ".edge.sw { bottom: -2px; left: -2px; cursor: nesw-resize; }",
    ".edge.se { bottom: -2px; right: -2px; cursor: nwse-resize; }",
    ".edge.nw:after, .edge.ne:after, .edge.sw:after, .edge.se:after { width: 10px; height: 10px; background: transparent; border-color: #0b4f8a; border-style: solid; opacity: 1; }",
    ".edge.nw:after { top: 3px; left: 3px; border-width: 3px 0 0 3px; }",
    ".edge.ne:after { top: 3px; right: 3px; border-width: 3px 3px 0 0; }",
    ".edge.sw:after { bottom: 3px; left: 3px; border-width: 0 0 3px 3px; }",
    ".edge.se:after { bottom: 3px; right: 3px; border-width: 0 3px 3px 0; }",
    "details.words { margin-top: 10px; font-size: 13px; }",
    "details.words summary { cursor: pointer; font-weight: 700; color: #122033; }",
    "textarea, input.term { width: 100%; margin-top: 6px; border: 1px solid #d5dfeb; border-radius: 8px; padding: 6px 8px; font: 13px/1.4 inherit; color: inherit; background: transparent; }",
    "textarea { min-height: 64px; resize: vertical; }",
    ".send { border-top: 1px solid rgba(213,223,235,.9); margin-top: 10px; padding-top: 10px; }",
    ".empty { color: #3e5166; font-size: 13px; margin: 0; }",
    "@media (prefers-color-scheme: dark) {",
    "  .card { background: color-mix(in srgb, #0c1424 90%, transparent); color: #e7eef6; border-color: rgba(255,255,255,.12); }",
    "  .card h2 { color: #f8fafc; }",
    "  .sub, .col h3, .empty, .help, .hint, details summary { color: #d7e3f0; }",
    "  .modebtn.on { background: #f8fafc; color: #0c1424; }",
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

  function svgPath(svg, d, stroke, width) {
    var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", stroke);
    path.setAttribute("stroke-width", width);
    if (width !== "2") path.setAttribute("stroke-linecap", "round");
    svg.appendChild(path);
    return svg;
  }

  function shield() {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 32 32");
    svg.setAttribute("class", "mark");
    svg.setAttribute("aria-hidden", "true");
    return svgPath(svg, "M16 4l9 3.4v6.4c0 5.6-3.7 9.6-9 11.2-5.3-1.6-9-5.6-9-11.2V7.4L16 4z", "#fff", "2");
  }

  function check() {
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 16 16");
    svg.setAttribute("class", "check");
    svg.setAttribute("aria-hidden", "true");
    return svgPath(svg, "M3 8.2l3.2 3.2L13 4.6", "currentColor", "1.8");
  }

  function mount(parent, handlers) {
    var host = document.createElement("div");
    host.id = "roboveil-root";
    host.setAttribute("style", "position:fixed;inset:0 auto auto 0;width:0;height:0;overflow:visible;z-index:2147483646;pointer-events:none;");
    var shadow = host.attachShadow({ mode: "open" });
    var style = document.createElement("style");
    style.textContent = CSS;
    shadow.appendChild(style);

    function tipButton(sentence) {
      var wrap = el("span", "tipwrap");
      var q = el("button", "q", "?");
      q.type = "button";
      q.setAttribute("aria-label", sentence);
      var tip = el("span", "qtip", sentence);
      tip.setAttribute("role", "tooltip");
      q.addEventListener("click", function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        var open = wrap.classList.contains("open");
        shadow.querySelectorAll(".tipwrap.open").forEach(function (node) { node.classList.remove("open"); });
        if (!open) wrap.classList.add("open");
      });
      wrap.appendChild(q);
      wrap.appendChild(tip);
      return wrap;
    }

    var pill = el("button", "pill");
    pill.id = "roboveil-badge";
    pill.type = "button";
    pill.setAttribute("aria-expanded", "false");
    pill.appendChild(shield());
    var name = el("span", "name", "RoboVeil");
    var meta = el("span", "meta", "On");
    pill.appendChild(name);
    pill.appendChild(meta);
    var pillWrap = el("div", "pillwrap");
    pillWrap.appendChild(pill);
    pillWrap.appendChild(tipButton("This pill shows RoboVeil is on. Open it to see what stayed on this computer."));

    var card = el("section", "card");
    card.id = "roboveil-card";
    card.hidden = true;
    card.setAttribute("role", "region");
    card.setAttribute("aria-label", "RoboVeil");

    var head = el("div", "head");
    var title = el("h2", "", "RoboVeil");
    var titleLab = el("span", "lab");
    titleLab.appendChild(title);
    titleLab.appendChild(tipButton("Drag this bar to move the window. Expand opens a large view."));
    var helpBtn = el("button", "link", "Help");
    helpBtn.type = "button";
    helpBtn.setAttribute("aria-label", "Explain these controls");
    var dockBtn = el("button", "link", "Tuck away");
    dockBtn.type = "button";
    var sizer = el("div", "sizer");
    var smaller = el("button", "tiny", "A-");
    smaller.type = "button";
    smaller.setAttribute("aria-label", "Smaller text");
    var bigger = el("button", "tiny", "A+");
    bigger.type = "button";
    bigger.setAttribute("aria-label", "Larger text");
    sizer.appendChild(smaller);
    sizer.appendChild(bigger);
    var expand = el("button", "link", "Expand");
    expand.type = "button";
    expand.id = "rv-expand";
    head.appendChild(titleLab);
    head.appendChild(expand);
    head.appendChild(sizer);
    head.appendChild(helpBtn);
    head.appendChild(dockBtn);
    var sub = el("p", "sub", "Stand-ins are consistent fakes so the chat stays useful. Placeholders are labels like [NAME_1].");
    var helpBox = el("div", "help");
    helpBox.hidden = true;
    [
      "Protect what I send: block a message that still has personal details.",
      "Show real values in chat: you see the real text. The model still got the stand-in or placeholder.",
      "Smart tags: a label like [Person_1: cousin]. The hint is not the real name.",
      "Stand-ins: a consistent fake, optional. Secrets stay as tags.",
      "Identity book: one number for each real detail, on this computer only, for every chat and every site.",
      "Copy real details: a copy from a reply puts the real text on this computer's clipboard."
    ].forEach(function (line) { helpBox.appendChild(el("p", "hint", line)); });
    var tab = el("button", "tab", "RoboVeil");
    tab.type = "button";
    tab.hidden = true;
    tab.setAttribute("aria-label", "Show RoboVeil");
    var protect = el("label", "row");
    var protectLab = el("span", "lab");
    protectLab.appendChild(el("span", "", "Protect what I send"));
    protectLab.appendChild(tipButton("When this is on, a message that still has a real detail is not sent."));
    protect.appendChild(protectLab);
    var protectInput = el("input");
    protectInput.type = "checkbox";
    protectInput.checked = true;
    protect.appendChild(protectInput);
    var swapRow = el("label", "row");
    var swapLab = el("span", "lab");
    swapLab.appendChild(el("span", "", "Show real values in chat"));
    swapLab.appendChild(tipButton("Turn this on to see real words in the chat. The model still received only the tags."));
    swapRow.appendChild(swapLab);
    var swapInput = el("input");
    swapInput.type = "checkbox";
    swapInput.id = "rv-swap";
    swapInput.checked = true;
    swapRow.appendChild(swapInput);
    var swapStat = el("p", "hint");
    swapStat.id = "rv-swap-stat";
    swapStat.textContent = "Swap: 0 tags found, 0 swapped, 0 missing values";
    var modeRow = el("div", "mode");
    var smartBtn = el("button", "modebtn on", "Smart tags");
    smartBtn.type = "button";
    smartBtn.id = "rv-smart";
    var standBtn = el("button", "modebtn", "Stand-ins");
    standBtn.type = "button";
    standBtn.id = "rv-standin";
    modeRow.appendChild(smartBtn);
    modeRow.appendChild(standBtn);
    modeRow.appendChild(tipButton("Smart tags are labels with a safe hint. Stand-ins are optional fake values."));
    var modeTip = el("p", "hint", "For medical, legal, or money questions, turn hints off.");
    var hintRow = el("div", "mode");
    ["off", "light", "rich"].forEach(function (level) {
      var btn = el("button", "modebtn" + (level === "light" ? " on" : ""), level.charAt(0).toUpperCase() + level.slice(1));
      btn.type = "button";
      btn.id = "rv-hint-" + level;
      btn.addEventListener("click", function () {
        state.hintLevel = level;
        paint();
        if (handlers && handlers.onHintLevel) handlers.onHintLevel(level);
      });
      hintRow.appendChild(btn);
    });
    hintRow.appendChild(tipButton("Off hides hints. Light is the usual hint. Rich adds a little more context."));
    var copyRow = el("label", "row");
    var copyLab = el("span", "lab");
    copyLab.appendChild(el("span", "", "Copy real details"));
    copyLab.appendChild(tipButton("A copy from a reply puts the real text on this computer's clipboard."));
    copyRow.appendChild(copyLab);
    var copyInput = el("input");
    copyInput.type = "checkbox";
    copyInput.id = "rv-copy";
    copyInput.checked = true;
    copyRow.appendChild(copyInput);
    var hiddenBox = el("div", "hidden");
    var bookBox = el("details", "words");
    bookBox.appendChild(el("summary", "", "Identity book"));
    bookBox.appendChild(el("p", "hint", "One number for each real detail, on this computer only, for every chat and every site. Forget removes a row. Old chats will then show the tag."));
    var bookSearch = el("input", "term");
    bookSearch.type = "search";
    bookSearch.placeholder = "Search the book";
    bookSearch.setAttribute("aria-label", "Search the identity book");
    var bookList = el("div");
    var exportBtn = el("button", "link", "Export encrypted backup");
    exportBtn.type = "button";
    var importBtn = el("button", "link", "Import backup");
    importBtn.type = "button";
    var importFile = el("input");
    importFile.type = "file";
    importFile.accept = "application/json,.json";
    importFile.hidden = true;
    bookBox.appendChild(bookSearch);
    bookBox.appendChild(bookList);
    bookBox.appendChild(exportBtn);
    bookBox.appendChild(importBtn);
    bookBox.appendChild(importFile);
    var list = el("div", "sends");
    var recent = el("details", "recent");
    recent.open = true;
    var recentSummary = el("summary");
    var recentLab = el("span", "lab");
    recentLab.appendChild(document.createTextNode("Recent sends"));
    recentLab.appendChild(tipButton("The last five sends, newest first, each with one status."));
    recentSummary.appendChild(recentLab);
    recent.appendChild(recentSummary);
    recent.appendChild(list);
    var tools = el("div", "row");
    var clear = el("button", "link", "Clear recent sends");
    clear.type = "button";
    var flip = el("button", "link", "Show all real values");
    flip.type = "button";
    flip.id = "rv-flip";
    var flipLab = el("span", "lab");
    flipLab.appendChild(flip);
    flipLab.appendChild(tipButton("Flip every tag in the chat so you can read the real words, then flip them back."));
    tools.appendChild(flipLab);
    tools.appendChild(clear);
    card.appendChild(head);
    card.appendChild(sub);
    card.appendChild(helpBox);
    card.appendChild(protect);
    card.appendChild(swapRow);
    card.appendChild(swapStat);
    var filterRow = el("div", "mode");
    var chatFilter = el("button", "modebtn on", "This chat");
    chatFilter.type = "button";
    chatFilter.id = "rv-filter-chat";
    var allFilter = el("button", "modebtn", "All");
    allFilter.type = "button";
    allFilter.id = "rv-filter-all";
    filterRow.appendChild(chatFilter);
    filterRow.appendChild(allFilter);
    filterRow.appendChild(tipButton("This chat shows only details from the open chat. All shows the whole book."));
    card.appendChild(modeRow);
    card.appendChild(modeTip);
    card.appendChild(filterRow);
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
    words.appendChild(el("p", "hint", "Whole words you add are swapped too. They stay on this computer."));
    words.appendChild(company);
    words.appendChild(client);
    words.appendChild(project);
    words.appendChild(customBox);
    words.appendChild(saveWords);
    var settings = el("details", "words");
    var settingsSummary = el("summary");
    var settingsLab = el("span", "lab");
    settingsLab.appendChild(document.createTextNode("Settings"));
    settingsLab.appendChild(tipButton("Hint level, copy, custom words, and the identity book backup live here."));
    settingsSummary.appendChild(settingsLab);
    settings.appendChild(settingsSummary);
    settings.appendChild(hintRow);
    settings.appendChild(copyRow);
    settings.appendChild(words);
    settings.appendChild(exportBtn);
    settings.appendChild(importBtn);
    settings.appendChild(importFile);
    var missingNote = el("p", "warn");
    missingNote.id = "rv-missing";
    missingNote.hidden = true;
    card.appendChild(hiddenBox);
    card.appendChild(missingNote);
    card.appendChild(tools);
    card.appendChild(recent);
    card.appendChild(settings);
    var body = el("div", "body");
    while (card.firstChild) body.appendChild(card.firstChild);
    card.appendChild(body);
    ["n", "s", "e", "w", "nw", "ne", "sw", "se"].forEach(function (dir) {
      var handle = el("button", "edge " + dir);
      handle.type = "button";
      handle.setAttribute("aria-label", "Resize from the " + dir + " side");
      handle.addEventListener("pointerdown", function (ev) { startResize(ev, dir); });
      card.appendChild(handle);
    });
    shadow.appendChild(pillWrap);
    shadow.appendChild(tab);
    shadow.appendChild(card);
    (parent || document.documentElement).appendChild(host);

    var state = { open: false, showValues: false, enabled: true, swap: true, mode: "builtin", style: "smart", hintLevel: "light", copyReal: true, listScope: "chat", menuId: "", help: false, confirmSend: false, count: 0, sends: [], hidden: [], book: [], revealed: {}, bookBroken: false };
    var place = { x: null, y: null, docked: false };
    var box = { w: 420, h: 560, font: 14 };
    var modest = null;
    var dragging = false;
    var resizing = false;
    var boxReady = false;

    function applyBox() {
      var next = RoboVeilComposer.clampPanel(box, { width: window.innerWidth, height: window.innerHeight });
      box.w = next.w;
      box.h = next.h;
      box.font = next.font;
      card.style.width = box.w + "px";
      card.style.height = box.h + "px";
      card.style.maxHeight = box.h + "px";
      card.style.fontSize = box.font + "px";
      if (expand) expand.textContent = box.w >= 600 ? "Shrink" : "Expand";
      if (place.x != null) {
        var left = Math.max(8, Math.min(place.x, window.innerWidth - box.w - 8));
        var top = Math.max(8, Math.min(place.y + 48, window.innerHeight - 80));
        card.style.left = left + "px";
        card.style.top = top + "px";
      }
    }

    function saveBox() {
      if (handlers && handlers.onPanel) handlers.onPanel({ w: box.w, h: box.h, font: box.font });
    }

    function applyPlace() {
      tab.hidden = !place.docked;
      pill.classList.toggle("away", place.docked && !state.open);
      pillWrap.classList.toggle("away", place.docked && !state.open);
      if (place.x == null || place.y == null) {
        pillWrap.style.top = "16px";
        pillWrap.style.right = "16px";
        pillWrap.style.left = "auto";
        card.style.top = "64px";
        card.style.right = "16px";
        card.style.left = "auto";
      } else {
        pillWrap.style.left = place.x + "px";
        pillWrap.style.top = place.y + "px";
        pillWrap.style.right = "auto";
        card.style.left = Math.max(8, Math.min(place.x, window.innerWidth - box.w - 8)) + "px";
        card.style.top = Math.max(8, Math.min(place.y + 48, window.innerHeight - 80)) + "px";
        card.style.right = "auto";
      }
      applyBox();
      if (handlers && handlers.onLayout) handlers.onLayout();
    }

    function savePlace() {
      if (handlers && handlers.onPlace) handlers.onPlace({ x: place.x, y: place.y, docked: place.docked });
    }

    function paint() {
      var modeWord = state.locked ? "Locked" : (!state.enabled ? "Off" : (state.mode === "core" ? "Core" : "Built-in"));
      meta.textContent = modeWord + " \u00b7 " + state.count;
      pill.classList.toggle("ok", !!(state.sends[0] && state.sends[0].verified));
      pill.setAttribute("aria-label", "RoboVeil " + modeWord + ", " + state.count + " items this session");
      protectInput.checked = state.enabled;
      swapInput.checked = state.swap;
      sub.textContent = !state.enabled
        ? "Protection is off. Sends are not changed."
        : (state.mode === "core"
          ? "Local app is on. It catches more than built-in mode."
          : "Built-in mode catches common names, addresses, and keys. Stand-ins are consistent fakes so the chat stays useful.");
      smartBtn.className = "modebtn" + (state.style !== "standin" ? " on" : "");
      standBtn.className = "modebtn" + (state.style === "standin" ? " on" : "");
      ["off", "light", "rich"].forEach(function (level) {
        var btn = shadow.getElementById("rv-hint-" + level);
        if (btn) btn.className = "modebtn" + (state.hintLevel === level ? " on" : "");
      });
      copyInput.checked = state.copyReal !== false;
      hintRow.style.display = state.style === "standin" ? "none" : "flex";
      helpBox.hidden = !state.help;
      chatFilter.className = "modebtn" + (state.listScope !== "all" ? " on" : "");
      allFilter.className = "modebtn" + (state.listScope === "all" ? " on" : "");
      hiddenBox.textContent = "";
      var hiddenHead = el("div", "lab");
      hiddenHead.appendChild(el("h3", "", "Hidden in this chat"));
      hiddenHead.appendChild(tipButton("Details found in this chat. Switch to All to see the whole identity book."));
      hiddenBox.appendChild(hiddenHead);
      if (state.bookBroken) hiddenBox.appendChild(el("p", "empty", "The identity book could not be opened. Saved values were left on this computer."));
      else if (!state.hidden.length) hiddenBox.appendChild(el("p", "empty", "Nothing hidden yet."));
      var groups = {};
      var source = state.listScope === "all" ? (state.book || []) : (state.hidden || []);
      var query = (bookSearch.value || "").toLowerCase();
      source.filter(function (item) {
        var blob = ((item.placeholder || "") + " " + (item.hint || "") + " " + (item.standin || "") + " " + (item.entityType || "")).toLowerCase();
        return !query || blob.indexOf(query) >= 0;
      }).forEach(function (item) {
        var key = RoboVeilHints.groupLabel(item.entityType);
        if (!groups[key]) groups[key] = [];
        groups[key].push(item);
      });
      var order = ["People", "Phones", "Emails", "Addresses", "Dates of birth", "Cards", "IDs", "Bank details", "Secrets", "Custom words", "Other"];
      order.forEach(function (key) {
        if (!groups[key]) return;
        var group = el("div", "hgroup");
        var groupHead = el("div", "lab");
        groupHead.appendChild(el("h3", "", key + " \u00b7 " + groups[key].length));
        var groupTips = {
          People: "Each person keeps one tag, so later mentions of that name stay the same person.",
          Phones: "Phone numbers in this list stay on this computer.",
          Emails: "Email addresses are tagged here and are not sent as written.",
          Addresses: "A street, city, and ZIP stay together in one tag on this computer."
        };
        groupHead.appendChild(tipButton(groupTips[key] || "These details stay on this computer. The model only got the tag."));
        group.appendChild(groupHead);
        groups[key].forEach(function (item) {
          var row = el("div", "hrow");
          var seen = RoboVeilHints.shownToAi(item, state.style, state.hintLevel);
          var chip = el("span", "chip " + chipClass(item.entityType), seen);
          var id = (item.placeholder || "") + "\n" + (item.value || "");
          var eye = el("button", "tiny", state.revealed[id] ? (item.value || "") : "Show");
          eye.type = "button";
          eye.setAttribute("aria-label", "Show the real value");
          eye.addEventListener("click", function () {
            state.revealed[id] = !state.revealed[id];
            paint();
          });
          if (item.note && state.style === "standin") row.appendChild(el("span", "hint", item.note));
          row.appendChild(chip);
          var more = el("button", "tiny", "More");
          more.type = "button";
          more.addEventListener("click", function () {
            state.menuId = state.menuId === item.id ? "" : item.id;
            paint();
          });
          row.appendChild(more);
          if (state.menuId === item.id) {
            var show = el("button", "tiny", state.revealed[item.id] ? "Hide" : "Show");
            show.type = "button";
            show.addEventListener("click", function () {
              state.revealed[item.id] = !state.revealed[item.id];
              paint();
            });
            var forget = el("button", "tiny", "Forget");
            forget.type = "button";
            forget.title = "Old chats will then show the tag.";
            forget.addEventListener("click", function () {
              if (handlers && handlers.onForget) handlers.onForget(item.id);
            });
            row.appendChild(show);
            if (state.revealed[item.id]) row.appendChild(el("span", "", item.value || ""));
            row.appendChild(forget);
          }
          group.appendChild(row);
        });
        hiddenBox.appendChild(group);
      });
      list.textContent = "";
      if (!state.sends.length) {
        list.appendChild(el("p", "empty", "Nothing held back yet. Send a message and the swap shows up here."));
        return;
      }
      state.sends.slice(0, 5).forEach(function (send, index) {
        var block = el("div", "send");
        var stopped = !send.verified && send.blocked;
        var status = el("div", "status " + (send.verified ? "ok" : (stopped ? "bad" : "")));
        if (send.verified) status.appendChild(check());
        var label = send.verified ? "Verified" : (stopped ? "Stopped, nothing sent" : "Nothing held back");
        if (stopped && send.repeat > 1) label += " · " + send.repeat + " tries";
        status.title = send.reason || "";
        status.appendChild(document.createTextNode(label));
        if (stopped && send.reason) block.appendChild(el("p", "hint", send.reason));
        block.appendChild(status);
        var cols = el("div", "cols");
        var left = el("div", "col");
        var seenHead = el("div", "lab");
        seenHead.appendChild(el("h3", "", "What the AI sees"));
        seenHead.appendChild(tipButton("This is the text that was allowed to leave, with tags in place of real details."));
        left.appendChild(seenHead);
        left.appendChild(el("pre", "out", send.outgoing || (send.verified ? "" : "Not sent.")));
        var right = el("div", "col");
        var stayHead = el("div", "lab");
        stayHead.appendChild(el("h3", "", "What stays on your computer"));
        stayHead.appendChild(tipButton("The real words for this send stay in this browser until you choose to show them."));
        right.appendChild(stayHead);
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
          var anyway = el("button", "danger", state.confirmSend ? "Click again to send the original" : "Send without protection");
          anyway.type = "button";
          anyway.addEventListener("click", function () {
            if (!state.confirmSend) {
              state.confirmSend = true;
              paint();
              return;
            }
            state.confirmSend = false;
            handlers.onSendAnyway();
          });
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
      pillWrap.classList.remove("away");
    });
    tab.addEventListener("mouseleave", function () {
      if (place.docked && !state.open) {
        pill.classList.add("away");
        pillWrap.classList.add("away");
      }
    });
    smaller.addEventListener("click", function (ev) {
      ev.stopPropagation();
      box.font -= 1;
      applyBox();
      saveBox();
    });
    bigger.addEventListener("click", function (ev) {
      ev.stopPropagation();
      box.font += 1;
      applyBox();
      saveBox();
    });
    function startResize(ev, dir) {
      ev.preventDefault();
      ev.stopPropagation();
      resizing = true;
      var rect = card.getBoundingClientRect();
      var startX = ev.clientX;
      var startY = ev.clientY;
      var startL = rect.left;
      var startT = rect.top;
      var startW = rect.width;
      var startH = rect.height;
      function move(e) {
        var dx = e.clientX - startX;
        var dy = e.clientY - startY;
        var left = startL;
        var top = startT;
        var w = startW;
        var h = startH;
        if (dir.indexOf("e") >= 0) w = startW + dx;
        if (dir.indexOf("s") >= 0) h = startH + dy;
        if (dir.indexOf("w") >= 0) { w = startW - dx; left = startL + dx; }
        if (dir.indexOf("n") >= 0) { h = startH - dy; top = startT + dy; }
        var next = RoboVeilComposer.clampPanel({ w: w, h: h, font: box.font }, { width: window.innerWidth, height: window.innerHeight });
        if (dir.indexOf("w") >= 0) left = startL + (startW - next.w);
        if (dir.indexOf("n") >= 0) top = startT + (startH - next.h);
        left = Math.max(8, Math.min(left, window.innerWidth - next.w - 8));
        top = Math.max(8, Math.min(top, window.innerHeight - next.h - 8));
        box.w = next.w;
        box.h = next.h;
        place.x = Math.round(left);
        place.y = Math.round(top - 48);
        card.style.right = "auto";
        applyPlace();
      }
      function up() {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        resizing = false;
        saveBox();
        savePlace();
      }
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
    }
    expand.addEventListener("click", function (ev) {
      ev.stopPropagation();
      if (box.w < 600) {
        modest = { w: box.w, h: box.h };
        box.w = 640;
        box.h = Math.round(window.innerHeight * 0.82);
      } else {
        box.w = modest ? modest.w : 420;
        box.h = modest ? modest.h : 560;
        modest = null;
      }
      place.x = Math.max(8, window.innerWidth - box.w - 16);
      place.y = 16;
      card.style.right = "auto";
      applyPlace();
      saveBox();
      savePlace();
    });
    tab.addEventListener("click", function () {
      place.docked = false;
      setOpen(true);
      savePlace();
    });
    head.addEventListener("pointerdown", function (ev) {
      if (ev.target.closest && ev.target.closest("button, .tipwrap")) return;
      var rect = card.getBoundingClientRect();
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
        x = Math.max(8, Math.min(x, window.innerWidth - box.w - 8));
        y = Math.max(8, Math.min(y, window.innerHeight - box.h - 8));
        place.x = Math.round(x);
        place.y = Math.round(y - 48);
        place.docked = false;
        card.style.right = "auto";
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
    helpBtn.addEventListener("click", function (ev) {
      ev.stopPropagation();
      state.help = !state.help;
      paint();
    });
    smartBtn.addEventListener("click", function () {
      state.style = "smart";
      paint();
      if (handlers && handlers.onStyle) handlers.onStyle("smart");
    });
    standBtn.addEventListener("click", function () {
      state.style = "standin";
      paint();
      if (handlers && handlers.onStyle) handlers.onStyle("standin");
    });
    chatFilter.addEventListener("click", function () { state.listScope = "chat"; paint(); });
    allFilter.addEventListener("click", function () { state.listScope = "all"; paint(); });
    copyInput.addEventListener("change", function () {
      state.copyReal = copyInput.checked;
      if (handlers && handlers.onCopy) handlers.onCopy(state.copyReal);
    });
    exportBtn.addEventListener("click", function () {
      if (handlers && handlers.onExport) handlers.onExport();
    });
    importBtn.addEventListener("click", function () { importFile.click(); });
    importFile.addEventListener("change", function () {
      var file = importFile.files && importFile.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        if (handlers && handlers.onImport) handlers.onImport(String(reader.result || ""));
      };
      reader.readAsText(file);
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
      state.style = next.style === "standin" ? "standin" : "smart";
      state.hintLevel = next.hintLevel === "off" || next.hintLevel === "rich" ? next.hintLevel : "light";
      state.copyReal = next.copyReal !== false;
      state.hidden = next.hidden || state.hidden;
      state.book = next.book || state.book;
      state.locked = next.locked === true;
      state.bookBroken = next.bookBroken === true;
      if (next.place && !dragging) {
        var clamped = RoboVeilComposer.clampPlace(next.place, { width: window.innerWidth, height: window.innerHeight });
        place.x = clamped.x;
        place.y = clamped.y;
        place.docked = clamped.docked;
        applyPlace();
      }
      if (!boxReady && !resizing) {
        if (next.panelBox) {
          var sized = RoboVeilComposer.clampPanel(next.panelBox, { width: window.innerWidth, height: window.innerHeight });
          box.w = sized.w;
          box.h = sized.h;
          box.font = sized.font;
        }
        boxReady = true;
        applyBox();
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
      showValues: function () { state.showValues = true; paint(); },
      setSwapStat: function (stat) {
        stat = stat || {};
        swapStat.textContent = "Swap: " + (stat.found || 0) + " tags found, " + (stat.swapped || 0) + " swapped, " + (stat.missing || 0) + " missing values";
      },
      setMissing: function (list) {
        var names = list || [];
        missingNote.hidden = !names.length;
        missingNote.textContent = names.length
          ? "No saved value for " + names.join(", ") + ". It may have been sent from another tab."
          : "";
      }
    };
  }

  g.RoboVeilWidget = { mount: mount, chipClass: chipClass };
})(typeof globalThis !== "undefined" ? globalThis : this);
