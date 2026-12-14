function modeLabel(status) {
  if (!status || status.mode === "off") return { text: "Off", className: "pill off" };
  if (status.mode === "core") {
    var ner = status.nerBackend || "";
    var detail = ner.indexOf("spacy") >= 0 ? "spaCy plus rules" : "local rules";
    return { text: "Core (" + detail + ")", className: "pill core" };
  }
  return { text: "Built-in (no Python needed)", className: "pill fallback" };
}

function formatCounts(counts) {
  var keys = Object.keys(counts || {});
  if (!keys.length) return "no entities";
  keys.sort();
  return keys.map(function (key) { return key + ": " + counts[key]; }).join(", ");
}

function render(status) {
  var toggle = document.getElementById("enabled");
  var label = document.getElementById("enabled-label");
  var mode = document.getElementById("mode");
  var count = document.getElementById("count");
  var list = document.getElementById("entries");
  var verify = document.getElementById("verify");
  var on = !status || status.enabled !== false;
  if (status && status.mode === "off") on = false;
  toggle.checked = on;
  label.textContent = on ? "On" : "Off";
  var swap = document.getElementById("swap");
  if (swap) swap.checked = !status || status.swap !== false;
  var pill = modeLabel(status);
  mode.textContent = pill.text;
  mode.className = pill.className;
  count.textContent = String(status && typeof status.sessionCount === "number" ? status.sessionCount : 0);
  list.textContent = "";
  var receipt = status && status.receipt;
  var entries = receipt && receipt.entries ? receipt.entries : [];
  if (!entries.length) {
    var empty = document.createElement("li");
    empty.textContent = status && status.mode === "core"
      ? "No redaction entries yet this session."
      : "No receipt yet. Start the local bridge to write the hash-chained log. The session count above still updates in this browser.";
    list.appendChild(empty);
  } else {
    entries.forEach(function (entry) {
      var li = document.createElement("li");
      var when = document.createElement("div");
      when.className = "when";
      when.textContent = (entry.ts || "") + (entry.host ? "  " + entry.host : "");
      var what = document.createElement("div");
      what.className = "what";
      what.textContent = formatCounts(entry.counts);
      li.appendChild(when);
      li.appendChild(what);
      list.appendChild(li);
    });
  }
  if (receipt && receipt.verify_log_status) {
    verify.textContent = "Log check: " + receipt.verify_log_status;
  } else {
    verify.textContent = "";
  }
}

function load() {
  chrome.runtime.sendMessage({ type: "status" }, function (status) {
    if (chrome.runtime.lastError || !status) {
      render({ enabled: true, mode: "fallback", sessionCount: 0, receipt: null });
      return;
    }
    render(status);
  });
}

document.getElementById("enabled").addEventListener("change", function (ev) {
  chrome.runtime.sendMessage({ type: "setEnabled", enabled: ev.target.checked }, function () {
    load();
  });
});
var swapBox = document.getElementById("swap");
if (swapBox) {
  swapBox.addEventListener("change", function (ev) {
    chrome.runtime.sendMessage({ type: "setSwap", swap: ev.target.checked }, function () {
      load();
    });
  });
}

load();
