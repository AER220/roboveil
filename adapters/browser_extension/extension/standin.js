/* Consistent stand-ins for one chat. Secrets stay as placeholders.
   The same real value always gets the same stand-in, and a stand-in
   is never equal to the real value. */
(function (root, factory) {
  var api = factory();
  if (typeof document === "undefined" && typeof module !== "undefined" && module.exports) module.exports = api;
  root.RoboVeilStandin = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  var MALE = ["owen", "marcus", "julian", "caleb", "nathan", "adrian", "victor", "simon", "felix", "jonah"];
  var FEMALE = ["clara", "nora", "helen", "irene", "rosa", "leah", "maya", "ruth", "elise", "nina"];
  var NEUTRAL = ["alex", "rowan", "sage", "quinn", "remy", "shay", "eden", "kai", "marlow", "avery"];
  var MALE_REAL = { samuel: 1, james: 1, john: 1, robert: 1, michael: 1, david: 1, joseph: 1, daniel: 1, andrew: 1, edouard: 1, jaime: 1, peter: 1, paul: 1, edward: 1 };
  var FEMALE_REAL = { jane: 1, mary: 1, patricia: 1, jennifer: 1, linda: 1, elizabeth: 1, susan: 1, jessica: 1, sarah: 1, emily: 1, anna: 1, sophia: 1 };
  var LAST = ["Morgan", "Ellis", "Parker", "Reed", "Brooks", "Hayes", "Bennett", "Cooper", "Ward", "Powell"];
  var STREETS = ["Maple Street", "Cedar Avenue", "Oak Lane", "Pine Road", "Lake Drive"];
  var CITIES = ["Springfield", "Riverton", "Fairview", "Franklin", "Madison", "Georgetown"];
  var CARDS = ["4242424242424242", "4000056655665556", "5555555555554444", "2223003122003222"];
  var CODES = "1,7,20,27,30,31,32,33,34,39,41,43,44,45,46,47,48,49,51,52,53,54,55,56,57,58,60,61,62,63,64,65,66,81,82,84,86,90,91,92,94,212,213,216,221,225,233,234,237,251,254,255,256,260,263,351,353,358".split(",");

  function hash(text) {
    var n = 2166136261;
    var s = String(text || "");
    for (var i = 0; i < s.length; i++) {
      n ^= s.charCodeAt(i);
      n = Math.imul(n, 16777619);
    }
    return n >>> 0;
  }

  function pick(list, seed, avoid) {
    var skip = String(avoid || "").toLowerCase();
    for (var i = 0; i < list.length; i++) {
      var item = list[(seed + i) % list.length];
      if (String(item).toLowerCase() !== skip) return item;
    }
    return list[0] + "x";
  }

  function title(word) {
    var s = String(word || "");
    return s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
  }

  function genderOf(first) {
    var low = String(first || "").toLowerCase();
    if (MALE_REAL[low] || MALE.indexOf(low) >= 0) return "m";
    if (FEMALE_REAL[low] || FEMALE.indexOf(low) >= 0) return "f";
    return "";
  }

  function emptyChat(key) {
    var seed = hash(key || "chat");
    var offset = (seed % 700) - 350;
    if (offset === 0) offset = 17;
    return { byReal: {}, byOut: {}, parts: {}, offset: offset, seed: seed };
  }

  function restyleDigits(original, digits) {
    var i = 0;
    return String(original).replace(/\d/g, function () {
      var d = digits.charAt(i) || "0";
      i += 1;
      return d;
    });
  }

  function countryLen(digits) {
    for (var len = 3; len >= 1; len--) {
      if (CODES.indexOf(digits.slice(0, len)) >= 0 && digits.length - len >= 4) return len;
    }
    return Math.min(1, digits.length);
  }

  function makeName(value, chat) {
    var words = String(value).trim().split(/\s+/).filter(Boolean).slice(0, 3);
    if (!words.length) return "";
    var pool = genderOf(words[0]) === "f" ? FEMALE : (genderOf(words[0]) === "m" ? MALE : NEUTRAL);
    var out = [];
    for (var i = 0; i < words.length; i++) {
      var list = i === 0 ? pool : LAST;
      var choice = pick(list, hash(value + "\n" + i + "\n" + chat.seed), words[i]);
      out.push(title(choice));
    }
    var joined = out.join(" ");
    if (joined.toLowerCase() === String(value).trim().toLowerCase()) joined = out[0] + " Lee";
    return joined;
  }

  function isUsPhone(value, digits) {
    if (/^\s*\+1(?:\D|$)/.test(value) || /^\s*001(?:\D|$)/.test(value)) return true;
    if (!/^\s*(\+|00)/.test(value) && (digits.length === 10 || (digits.length === 11 && digits.charAt(0) === "1"))) return true;
    return false;
  }

  function makePhone(value, chat) {
    var digits = String(value).replace(/\D/g, "");
    if (digits.length < 8) return "";
    if (isUsPhone(value, digits)) {
      var areas = ["202", "212", "312", "415", "617", "206", "305", "404", "503", "702"];
      var area = areas[hash(value + "\n" + chat.seed) % areas.length];
      var line = 100 + (hash(value + "\nline\n" + chat.seed) % 100);
      var line4 = "0" + String(line);
      return "(" + area + ") 555-" + line4;
    }
    var body = digits;
    var prefix = 0;
    if (/^\s*00/.test(value)) {
      prefix = 2;
      body = digits.slice(2);
    }
    var keep = prefix;
    if (/^\s*\+/.test(value) || /^\s*00/.test(value)) keep += countryLen(body);
    else keep = Math.min(3, digits.length);
    var next = digits.split("");
    var seed = hash(value + "\n" + chat.seed);
    for (var i = keep; i < next.length; i++) {
      seed = (Math.imul(seed, 33) + i) >>> 0;
      next[i] = String(seed % 10);
    }
    if (next.join("") === digits && next.length) {
      next[next.length - 1] = String((parseInt(next[next.length - 1], 10) + 1) % 10);
    }
    return restyleDigits(value, next.join(""));
  }

  function makeEmail(value, chat) {
    var domains = ["example.com", "example.org", "example.net"];
    var n = (hash(value + "\n" + chat.seed) % 9000) + 1000;
    var domain = domains[hash(value + "\n" + chat.seed + "\nd") % domains.length];
    var email = "member" + n + "@" + domain;
    if (email.toLowerCase() === String(value).toLowerCase()) email = "member" + (n + 1) + "@" + domain;
    return email;
  }

  function makeAddress(value, chat) {
    var num = (hash(value + chat.seed) % 80) + 11;
    var street = pick(STREETS, hash(value + "s"), "");
    var city = pick(CITIES, hash(value + "c"), "");
    var low = String(value).toLowerCase();
    if (low.indexOf(city.toLowerCase()) >= 0) city = pick(CITIES, hash(value + "c2"), city);
    if (low.indexOf(street.toLowerCase()) >= 0) street = pick(STREETS, hash(value + "s2"), street);
    return num + " " + street + ", " + city;
  }

  function makeDate(value, chat) {
    var m = String(value).match(/(\d{1,4})(\D+)(\d{1,2})(\D+)(\d{1,4})/);
    if (!m) return "";
    var a = parseInt(m[1], 10);
    var b = parseInt(m[3], 10);
    var c = parseInt(m[5], 10);
    var year;
    var month;
    var day;
    var order;
    if (m[1].length === 4) {
      year = a; month = b; day = c; order = "Y";
    } else if (m[5].length === 4) {
      month = a; day = b; year = c; order = "M";
    } else return "";
    if (month < 1 || month > 12 || day < 1 || day > 31) return "";
    var dt = new Date(Date.UTC(year, month - 1, day));
    dt.setUTCDate(dt.getUTCDate() + chat.offset);
    var ny = dt.getUTCFullYear();
    var nm = dt.getUTCMonth() + 1;
    var nd = dt.getUTCDate();
    function p(n) { return n < 10 ? "0" + n : String(n); }
    var formatted = order === "Y" ? (ny + "-" + p(nm) + "-" + p(nd)) : (p(nm) + "/" + p(nd) + "/" + ny);
    if (formatted === String(value).trim()) {
      dt.setUTCDate(dt.getUTCDate() + 3);
      ny = dt.getUTCFullYear();
      nm = dt.getUTCMonth() + 1;
      nd = dt.getUTCDate();
      formatted = order === "Y" ? (ny + "-" + p(nm) + "-" + p(nd)) : (p(nm) + "/" + p(nd) + "/" + ny);
    }
    return formatted;
  }

  function luhnOk(digits) {
    var sum = 0;
    var alt = false;
    for (var i = digits.length - 1; i >= 0; i--) {
      var n = digits.charCodeAt(i) - 48;
      if (alt) {
        n *= 2;
        if (n > 9) n -= 9;
      }
      sum += n;
      alt = !alt;
    }
    return sum % 10 === 0;
  }

  function makeCard(value, chat) {
    var digits = String(value).replace(/\D/g, "");
    var choices = CARDS.filter(function (card) { return card.length === digits.length && card !== digits; });
    if (!choices.length) choices = CARDS.filter(function (card) { return card !== digits; });
    var chosen = choices[hash(value + chat.seed) % choices.length];
    if (!luhnOk(chosen)) return "";
    if (chosen.length === digits.length) return restyleDigits(value, chosen);
    return chosen.replace(/(.{4})/g, "$1 ").trim();
  }

  function makeSsn(value, chat) {
    var seed = hash(value + "\n" + chat.seed);
    var area = 900 + (seed % 100);
    if (area < 900) area = 900;
    var group = (seed % 89) + 10;
    var serial = (seed % 9000) + 1000;
    function p(n, w) { var s = String(n); while (s.length < w) s = "0" + s; return s; }
    var nine = p(area, 3) + p(group, 2) + p(serial, 4);
    var digits = String(value).replace(/\D/g, "");
    if (nine === digits) nine = "901" + nine.slice(3);
    return restyleDigits(value, nine);
  }

  function makeExpiry(value, chat) {
    var m = String(value).match(/(\d{1,2})\s*([\/\-])\s*(\d{2,4})/);
    if (!m) return "";
    var month = parseInt(m[1], 10);
    var bump = (Math.abs(chat.offset) % 11) + 1;
    month += bump;
    while (month > 12) month -= 12;
    var year = m[3];
    var formatted = (month < 10 ? "0" + month : String(month)) + m[2] + year;
    if (formatted === String(value).replace(/\s/g, "")) formatted = (month === 12 ? "01" : "0" + ((month % 12) + 1)).slice(-2) + m[2] + year;
    return formatted;
  }

  function makeCvv(value, chat) {
    var n = (hash(value + chat.seed) % 900) + 100;
    var text = String(n);
    if (String(value).replace(/\D/g, "").length === 4) text = String(1000 + (n % 9000));
    if (text === String(value).replace(/\D/g, "")) text = String((parseInt(text, 10) + 1) % 10000);
    return restyleDigits(value, text);
  }

  function make(type, value, chat) {
    if (type === "PERSON") return makeName(value, chat);
    if (type === "EMAIL_ADDRESS") return makeEmail(value, chat);
    if (type === "PHONE_NUMBER") return makePhone(value, chat);
    if (type === "US_ADDRESS" || type === "LOCATION") return makeAddress(value, chat);
    if (type === "DATE_OF_BIRTH") return makeDate(value, chat);
    if (type === "CREDIT_CARD") return makeCard(value, chat);
    if (type === "US_SSN" || type === "ITIN") return makeSsn(value, chat);
    if (type === "EXPIRY") return makeExpiry(value, chat);
    if (type === "CVV") return makeCvv(value, chat);
    return "";
  }

  function wordParts(text) {
    return String(text || "").toLowerCase().match(/[a-z0-9]{2,}/g) || [];
  }

  function blockWords(chat, value, type) {
    var words = Object.create(null);
    function add(text) {
      wordParts(text).forEach(function (part) { words[part] = 1; });
    }
    if (type === "EMAIL_ADDRESS") add(String(value).split("@")[0]);
    else if (type === "PHONE_NUMBER") {
      var digits = String(value).replace(/\D/g, "");
      var keep = /^\s*00/.test(value) ? 2 : 0;
      if (/^\s*\+|^\s*00/.test(value)) keep += countryLen(digits.slice(keep));
      else if (isUsPhone(value, digits)) keep = digits.length === 11 ? 1 : 0;
      add(digits.slice(keep));
    } else add(value);
    Object.keys(chat.byReal || {}).forEach(function (key) {
      add(chat.byReal[key].value);
      add(chat.byReal[key].outgoing);
    });
    Object.keys(chat.parts || {}).forEach(function (part) { words[part] = 1; });
    return words;
  }

  function collides(candidate, value, words, contextText) {
    if (!candidate) return true;
    var low = String(candidate).toLowerCase();
    if (low === String(value || "").trim().toLowerCase()) return true;
    var skip = { example: 1, com: 1, org: 1, net: 1 };
    var parts = wordParts(candidate);
    for (var i = 0; i < parts.length; i++) {
      if (skip[parts[i]]) continue;
      if (words[parts[i]]) return true;
    }
    var ctx = String(contextText || "");
    if (!ctx) return false;
    if (ctx.toLowerCase().indexOf(low) >= 0) return true;
    for (var j = 0; j < parts.length; j++) {
      if (parts[j].length < 4) continue;
      var re = new RegExp("\\b" + parts[j].replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i");
      if (re.test(ctx)) return true;
    }
    return false;
  }

  function phoneNote(outgoing) {
    return /555[\s.\-]*01\d{2}\b/.test(outgoing) ? "" : "Stand-in";
  }

  function standinFor(item, chat, contextText) {
    item = item || {};
    var value = String(item.value || "");
    var type = item.entityType || "";
    if (!value || type === "SECRET") return "";
    var key = type + "\n" + value;
    if (chat.byReal[key] && chat.byReal[key].outgoing && chat.byReal[key].outgoing.charAt(0) !== "[") {
      if (item.placeholder) chat.byReal[key].token = item.placeholder;
      return chat.byReal[key].outgoing;
    }
    var words = blockWords(chat, value, type);
    var saved = chat.seed;
    var outgoing = "";
    for (var attempt = 0; attempt < 16; attempt++) {
      chat.seed = (saved + attempt * 997) >>> 0;
      var candidate = make(type, value, chat);
      if (!collides(candidate, value, words, contextText)) {
        outgoing = candidate;
        break;
      }
    }
    chat.seed = saved;
    if (!outgoing) return "";
    var note = type === "PHONE_NUMBER" ? phoneNote(outgoing) : "";
    chat.byReal[key] = { outgoing: outgoing, token: item.placeholder || "", type: type, value: value, note: note };
    chat.byOut[outgoing.toLowerCase()] = { value: value, token: item.placeholder || "", type: type };
    if (type === "PERSON") {
      var realParts = value.trim().split(/\s+/);
      var fakeParts = outgoing.split(/\s+/);
      for (var i = 0; i < realParts.length && i < fakeParts.length; i++) {
        var part = fakeParts[i].toLowerCase();
        if (!chat.parts[part]) chat.parts[part] = realParts[i];
      }
    }
    return outgoing;
  }

  function screenMap(chat, tokenMap) {
    var map = {};
    Object.keys(tokenMap || {}).forEach(function (token) { map[token] = tokenMap[token]; });
    if (!chat) return map;
    Object.keys(chat.byReal).forEach(function (key) {
      var row = chat.byReal[key];
      if (row.token) map[row.token] = row.value;
      if (row.outgoing) map[row.outgoing] = row.value;
    });
    Object.keys(chat.parts).forEach(function (part) {
      if (!map[part]) map[part] = chat.parts[part];
    });
    return map;
  }

  return {
    emptyChat: emptyChat,
    genderOf: genderOf,
    standinFor: standinFor,
    screenMap: screenMap,
    luhnOk: luhnOk
  };
});
