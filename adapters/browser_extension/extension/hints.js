/* Safe hints for Smart Tags. A hint may use only words already in the
   message, and it must not name the person, the street, or a work domain. */
(function (root, factory) {
  var api = factory();
  if (typeof document === "undefined" && typeof module !== "undefined" && module.exports) module.exports = api;
  root.RoboVeilHints = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  var REL = ["landlord", "tenant", "roommate", "neighbor", "partner", "girlfriend", "boyfriend", "cousin", "mom", "dad", "mother", "father", "brother", "sister", "wife", "husband", "son", "daughter", "uncle", "aunt", "grandma", "grandpa", "nephew", "niece", "boss", "manager", "coworker", "colleague", "friend", "client", "doctor", "professor", "teacher", "lawyer", "accountant", "pastor", "coach", "assistant", "ceo", "hr"];
  var FREE = { gmail: "Gmail", yahoo: "Yahoo", outlook: "Outlook", hotmail: "Hotmail", icloud: "iCloud", aol: "AOL", proton: "Proton", protonmail: "Proton" };
  var CODES = {
    "1": "US", "20": "Egypt", "27": "South Africa", "33": "France", "34": "Spain", "39": "Italy",
    "44": "UK", "49": "Germany", "52": "Mexico", "55": "Brazil", "61": "Australia", "63": "Philippines",
    "81": "Japan", "86": "China", "91": "India", "233": "Ghana", "234": "Nigeria", "237": "Cameroon",
    "254": "Kenya"
  };

  function calling(digits) {
    for (var len = 3; len >= 1; len--) {
      var code = digits.slice(0, len);
      if (CODES[code] && digits.length - len >= 4) return { code: code, name: CODES[code], national: digits.slice(len) };
    }
    return null;
  }

  function phoneInfo(value) {
    var raw = String(value || "");
    var digits = raw.replace(/\D/g, "");
    if (/^\s*00/.test(raw)) digits = digits.slice(2);
    var info = null;
    if (/^\s*\+/.test(raw) || /^\s*00/.test(raw)) info = calling(digits);
    else if (digits.length === 11 && digits.charAt(0) === "1") info = { code: "1", name: "US", national: digits.slice(1) };
    else if (digits.length === 10) info = { code: "1", name: "US", national: digits };
    if (!info) return null;
    var mobile = false;
    if (info.name === "Cameroon" && /^6/.test(info.national)) mobile = true;
    if (info.name === "UK" && /^7/.test(info.national)) mobile = true;
    if (info.name === "Nigeria" && /^[789]/.test(info.national)) mobile = true;
    return { name: info.name, mobile: mobile };
  }

  function relationship(text, value) {
    var at = String(text).toLowerCase().indexOf(String(value || "").toLowerCase());
    var windowText = at >= 0 ? String(text).slice(Math.max(0, at - 80), at) : String(text);
    var low = windowText.toLowerCase();
    var found = "";
    var foundAt = -1;
    REL.forEach(function (word) {
      var i = low.lastIndexOf(word);
      if (i >= foundAt) {
        foundAt = i;
        found = word;
      }
    });
    if (found && foundAt >= 0) return found;
    if (/\b(?:my name is|i am|i'm|this is)\b/.test(low) || /\bme\b/.test(low)) return "me";
    var full = String(text || "");
    var nameAt = full.toLowerCase().indexOf(String(value || "").toLowerCase());
    if (nameAt >= 0 && nameAt + String(value || "").length >= full.trim().length - 1) return "me";
    return "";
  }

  function nearbyPlace(text, value) {
    var source = String(text || "");
    var at = source.toLowerCase().indexOf(String(value || "").toLowerCase());
    if (at < 0) return "";
    var slice = source.slice(Math.max(0, at - 48), Math.min(source.length, at + String(value).length + 48));
    var match = slice.match(/\b(?:in|from|at|near)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)?)/);
    if (!match) return "";
    var place = match[1];
    if (place.toLowerCase() === String(value).toLowerCase()) return "";
    if (String(value).toLowerCase().indexOf(place.toLowerCase()) >= 0) return "";
    return place;
  }

  function emailHint(value) {
    var parts = String(value || "").split("@");
    if (parts.length < 2) return "";
    var domain = parts[1].toLowerCase();
    if (/^example\.(com|org|net)$/.test(domain)) return "personal";
    var host = domain.split(".")[0];
    if (FREE[host]) return "personal " + FREE[host];
    return "work";
  }

  function ageHint(value, now) {
    var m = String(value || "").match(/(\d{1,4})\D+(\d{1,2})\D+(\d{1,4})/);
    if (!m) return "";
    var a = parseInt(m[1], 10);
    var b = parseInt(m[2], 10);
    var c = parseInt(m[3], 10);
    var year;
    var month;
    var day;
    if (m[1].length === 4) { year = a; month = b; day = c; }
    else if (String(m[3]).length === 4) { month = a; day = b; year = c; }
    else return "";
    var when = now ? new Date(now) : new Date();
    var years = when.getUTCFullYear() - year;
    var cm = when.getUTCMonth() + 1;
    var cd = when.getUTCDate();
    if (cm < month || (cm === month && cd < day)) years -= 1;
    if (years < 0 || years > 120) return "";
    return "age " + years;
  }

  function addressHint(value) {
    var matches = String(value || "").match(/[A-Z][A-Za-z.'-]+,\s*[A-Z]{2}\b/g);
    if (!matches || !matches.length) return "";
    return matches[matches.length - 1].replace(/\s+/g, " ");
  }

  function cardHint(value) {
    var digits = String(value || "").replace(/\D/g, "");
    var brands = { "3": "Amex", "4": "Visa", "5": "Mastercard", "6": "Discover" };
    return brands[digits.charAt(0)] || "";
  }

  function secretHint(provider) {
    var text = String(provider || "").trim();
    if (!text) return "";
    if (/key$/i.test(text)) return text;
    return text + " key";
  }

  function clean(hint, allowAge) {
    var text = String(hint || "").replace(/\s+/g, " ").trim();
    if (!text) return "";
    if (allowAge && /^age \d{1,3}$/.test(text)) return text;
    return text.replace(/\d/g, "").replace(/\s+,/g, ",").replace(/,\s*,/g, ",").replace(/\s+/g, " ").replace(/^,|,$/g, "").trim();
  }

  function derive(input) {
    input = input || {};
    var type = input.entityType || input.type || "";
    var value = String(input.value || "");
    var text = String(input.text || "");
    var level = input.level || "light";
    if (level === "off") return "";
    var hint = "";
    if (type === "PERSON") {
      var bits = [];
      var rel = relationship(text, value);
      var place = nearbyPlace(text, value);
      if (rel) bits.push(rel);
      if (place) bits.push(place);
      hint = (level === "rich" ? bits : bits.slice(0, 2)).join(", ");
    } else if (type === "PHONE_NUMBER") {
      var info = phoneInfo(value);
      if (info) hint = info.mobile ? info.name + " mobile" : info.name;
    } else if (type === "EMAIL_ADDRESS") {
      hint = emailHint(value);
    } else if (type === "DATE_OF_BIRTH") {
      hint = ageHint(value, input.now);
    } else if (type === "US_ADDRESS" || type === "LOCATION") {
      hint = addressHint(value);
    } else if (type === "CREDIT_CARD") {
      hint = cardHint(value);
    } else if (type === "SECRET") {
      hint = secretHint(input.provider);
    }
    return clean(hint, type === "DATE_OF_BIRTH");
  }

  function formatTag(token, hint, level) {
    var base = String(token || "");
    if (!base) return "";
    if (level === "off" || !hint) return base;
    var inner = base.charAt(0) === "[" ? base.slice(1, -1) : base;
    return "[" + inner + ": " + hint + "]";
  }

  function groupLabel(type) {
    var names = {
      PERSON: "People",
      PHONE_NUMBER: "Phones",
      EMAIL_ADDRESS: "Emails",
      US_ADDRESS: "Addresses",
      LOCATION: "Addresses",
      CREDIT_CARD: "Cards",
      CVV: "Cards",
      EXPIRY: "Cards",
      SECRET: "Secrets",
      US_SSN: "IDs",
      ITIN: "IDs",
      PASSPORT: "IDs",
      DRIVERS_LICENSE: "IDs",
      MEDICAL_ID: "IDs",
      EMPLOYEE_ID: "IDs",
      DATE_OF_BIRTH: "Dates of birth",
      ACCOUNT_NUMBER: "Bank details",
      ROUTING: "Bank details",
      IBAN: "Bank details",
      CUSTOM: "Custom words"
    };
    return names[type] || "Other";
  }

  function aliasKnownNames(text, book, level) {
    var people = [];
    Object.keys((book && book.byReal) || {}).forEach(function (id) {
      var row = book.byReal[id];
      if (!row || row.type !== "PERSON" || !row.value || !row.token) return;
      people.push({ parts: String(row.value).trim().split(/\s+/), token: row.token, hint: row.hint || "" });
    });
    if (!people.length) return String(text || "");
    return String(text || "").replace(/\b([A-Z][a-z'’-]{2,30})\b/g, function (word, _w, offset, source) {
      var open = source.lastIndexOf("[", offset);
      var close = source.lastIndexOf("]", offset);
      if (open > close) return word;
      var hits = {};
      people.forEach(function (person) {
        for (var i = 0; i < person.parts.length; i++) {
          if (person.parts[i].toLowerCase() === word.toLowerCase()) hits[person.token] = person;
        }
      });
      var keys = Object.keys(hits);
      if (keys.length !== 1) return word;
      return formatTag(hits[keys[0]].token, hits[keys[0]].hint, level || "light");
    });
  }

  function shownToAi(item, style, level) {
    item = item || {};
    if (style === "standin" && item.entityType !== "SECRET" && item.standin) return item.standin;
    return formatTag(item.placeholder || item.token || "", item.hint, level || "light");
  }

  return { derive: derive, formatTag: formatTag, clean: clean, groupLabel: groupLabel, shownToAi: shownToAi, aliasKnownNames: aliasKnownNames };
});
