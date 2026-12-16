/* names.js */
/* Compact first-name list for the built-in detector. Lowercase, comma separated. */
(function (g) {
  g.RoboVeilNames = [
    "aaron,adam,adrian,agnes,ahmed,aisha,alan,albert,alex,alexander,alexandra,alexis,alice,alicia,alina,aline,alison,allan,allen,allison,alyssa,amanda,amber,amelia,amir,amy,ana,andre,andrea,andres,andrew,angela,angelica,angie,anita,ann,anna,anne,annette,anthony,antoine,antonia,antonio,april,ariana,ariel,arjun,arthur,ashley,audrey,austin,ava,avery",
    "barbara,beatrice,ben,benjamin,bernard,bernadette,beth,betty,beverly,bianca,bill,billy,blair,blake,bob,bobby,bonnie,brandon,brenda,brian,brianna,bridget,brigitte,brittany,brooke,bruce,bryan,bryce",
    "caitlin,caleb,calvin,camille,candice,carl,carla,carlos,carmen,carol,caroline,carolyn,carrie,casey,cassandra,catherine,cathy,cecile,cecilia,celine,chad,chantal,charles,charlotte,cheryl,chloe,chris,christian,christophe,christine,christopher,cindy,claire,clara,claude,claudia,cody,colin,connie,corey,courtney,craig,crystal,cynthia",
    "daisy,dakota,dale,dana,daniel,danielle,danny,daphne,darlene,darren,dave,david,dawn,dean,debbie,deborah,debra,denise,dennis,derek,derrick,diana,diane,dianne,diego,dominic,dominique,don,donald,donna,doris,dorothy,douglas,drew,dylan",
    "eddie,edgar,edith,edmond,edouard,edward,edwin,eileen,elaine,elena,eli,elias,elijah,elisa,elise,eliza,elizabeth,ella,ellen,ellie,elliot,elliott,emily,emma,emmanuel,eric,erica,erik,erika,erin,ernest,esther,ethan,eugene,eva,evan,evelyn,everett",
    "faith,fatima,felix,fiona,florence,floyd,frances,francesca,francis,francisco,francois,frank,fred,frederick,freya",
    "gabriel,gabriella,gabrielle,gail,garrett,gary,gavin,george,georgette,georgia,gerald,geraldine,gertrude,gianna,gilbert,gillian,gina,giovanni,gladys,glen,gloria,grace,graham,grant,greg,gregory,greta,gretchen,guillermo,gwen,gwendolyn",
    "hailey,haley,hannah,harold,harper,harriet,harry,harvey,hayley,hazel,heather,heidi,helen,helene,henri,henry,herbert,hillary,holly,howard,hudson,hugh,hugo,hunter",
    "ian,ibrahim,imani,ines,ingrid,irene,iris,irving,isaac,isabel,isabella,isaiah,ivan,ivy",
    "jack,jackson,jacob,jacqueline,jacques,jade,jaime,jake,james,jamie,jan,jane,janelle,janet,janice,jared,jasmine,jason,javier,jay,jean,jeanette,jeanne,jeff,jeffrey,jenna,jennifer,jenny,jeremy,jerome,jerry,jesse,jessica,jessie,jill,jim,jimmy,joan,joann,joanna,joanne,jocelyn,jodie,joe,joel,johanna,john,johnny,jon,jonathan,jordan,jorge,jose,joseph,josephine,josh,joshua,josie,joy,joyce,juan,judith,judy,julia,julian,juliana,julie,julien,juliet,julius,june,justin",
    "kaitlyn,karen,karin,karl,kate,katherine,kathleen,kathryn,kathy,katie,katrin,kay,kayla,keith,kelly,kelsey,ken,kendall,kenneth,kenny,kevin,kim,kimberly,kirk,kristen,kristin,kristina,kyle",
    "lana,lance,lara,larry,laura,lauren,laurence,laurent,laurie,lawrence,lea,leah,lee,leigh,leila,lena,leo,leon,leona,leonard,leonardo,leslie,lester,leticia,lewis,liam,lillian,lilly,lily,lincoln,linda,lindsay,lindsey,lisa,liz,liza,lloyd,logan,lois,lola,lorenzo,lori,lorraine,louis,louise,lucas,lucia,lucie,lucy,luis,luke,luna,lydia,lynn",
    "madeleine,madeline,madison,mae,maggie,maia,malik,mallory,mandy,manuel,marc,marcel,marcia,marco,marcus,margaret,margot,maria,mariah,mariam,marian,marianne,marie,marilyn,marina,mario,marisa,marisol,marissa,mark,marlene,marlon,marta,martha,martin,martina,martine,marvin,mary,maryam,mason,mathew,mathieu,matilda,matthew,maureen,maurice,max,maxime,maxwell,maya,megan,meghan,melanie,melissa,melody,mercedes,meredith,mia,michael,micheal,michel,michele,michelle,miguel,mike,mila,mildred,miles,mira,mireille,miriam,mitchell,mohamed,mohammed,molly,mona,monica,monique,morgan,moses,muriel,mustafa,myra",
    "nadia,nancy,naomi,natalie,natasha,nathalie,nathan,nathaniel,neil,nelson,nicholas,nick,nicolas,nicole,nina,noah,noel,nolan,nora,norman,nova",
    "odette,olga,oliver,olivia,olivier,omar,oscar,owen",
    "pablo,paige,pam,pamela,pascal,pat,patrice,patricia,patrick,patsy,patty,paul,paula,pauline,pedro,peggy,penelope,perry,peter,philip,philippe,phillip,phoebe,phyllis,pierre,piper,polly,preston,priscilla",
    "quentin,quinn",
    "rachel,rafael,ralph,ramon,randall,randy,raphael,raquel,raymond,rebecca,regina,reginald,reid,renee,rex,rhonda,ricardo,richard,rick,ricky,riley,rita,rob,robert,roberta,roberto,robin,robyn,rodney,roger,roland,roman,ron,ronald,ronda,rosa,rose,rosemary,ross,rowan,roxanne,roy,ruby,russell,ruth,ryan",
    "sabrina,sadie,sally,salvador,sam,samantha,samuel,sandra,sandy,santiago,sara,sarah,savannah,scott,sean,sebastian,selena,serena,serge,sergio,seth,shane,shannon,sharon,shaun,shawn,sheila,shelby,shelley,sherri,sherry,shirley,sidney,sierra,silvia,simon,simone,sofia,sophia,sophie,spencer,stacy,stacey,stanley,stefan,stefanie,stella,stephane,stephanie,stephen,steve,steven,stuart,sue,susan,suzanne,sydney,sylvia,sylvie",
    "tabitha,tamara,tammy,tanya,tara,tatiana,taylor,ted,teresa,terrance,terrence,terry,theodore,theresa,therese,thomas,tiffany,tim,timothy,tina,todd,tom,tony,tracey,tracy,travis,trent,trevor,tricia,troy,tyler",
    "ursula",
    "valerie,vanessa,vera,veronica,vicki,vicky,victor,victoria,vincent,viola,violet,virginia,vivian",
    "wade,walter,wanda,warren,wayne,wendy,wesley,whitney,will,william,willie,willow,winifred,winston,wyatt",
    "xavier",
    "yasmin,yvette,yves,yvonne",
    "zachary,zara,zoe,zoey"
  ].join(",");
})(typeof globalThis !== "undefined" ? globalThis : this);

/* api.js */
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
      var base = defaults && typeof defaults === "object" ? defaults : {};
      if (!area) {
        resolve(Object.assign({}, base));
        return;
      }
      var settled = false;
      function finish(value) {
        if (settled) return;
        settled = true;
        var stored = value && typeof value === "object" ? value : {};
        resolve(Object.assign({}, base, stored));
      }
      try {
        // null reads every key. Passing the defaults object would ask Chrome
        // for only those keys, and the identity book would come back empty.
        var pending = area.get(null, finish);
        if (pending && typeof pending.then === "function") pending.then(finish, function () { finish(Object.assign({}, base)); });
      } catch (err) {
        finish(Object.assign({}, base));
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

/* redact.js */
/* Placeholder assignment, fallback detection, and request-body rewrite.

The core path (local bridge) decides where the personal details are.
This file turns those spans into [NAME_1] style tokens and keeps the
map in the object the caller passes in. The fallback regex runs only
when the bridge is not reachable. It is not a second copy of PIIEngine.
*/
(function (root, factory) {
  var api;
  try {
    api = factory();
  } catch (err) {
    try { document.documentElement.dataset.redactError = String(err && err.message || err); } catch (e) {}
    return;
  }
  try {
    if (typeof document === "undefined" && typeof module !== "undefined" && module.exports) module.exports = api;
  } catch (err2) { /* content scripts keep the global */ }
  root.RoboVeilRedact = api;
  try { document.documentElement.dataset.redactOk = "1"; } catch (e2) {}
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  var LABELS = {
    PERSON: "Person",
    EMAIL_ADDRESS: "Email",
    PHONE_NUMBER: "Phone",
    US_ADDRESS: "Address",
    LOCATION: "Place",
    ORGANIZATION: "Org",
    US_SSN: "SSN",
    ITIN: "ITIN",
    CREDIT_CARD: "Card",
    CVV: "CVV",
    ACCOUNT_NUMBER: "Bank",
    ROUTING: "ROUTING",
    IBAN: "IBAN",
    DATE_OF_BIRTH: "DOB",
    EXPIRY: "Expiry",
    HEALTH: "Health",
    SECRET: "Secret",
    PASSPORT: "Passport",
    DRIVERS_LICENSE: "License",
    MEDICAL_ID: "Medical",
    IP_ADDRESS: "IP",
    EMPLOYEE_ID: "Employee",
    EIN: "EIN",
    SALARY: "Salary",
    REFERENCE: "Ref",
    PRIVATE_URL: "URL",
    CONNECTION: "Connection",
    MEETING: "Meeting",
    VIN: "VIN",
    PLATE: "PLATE",
    GPS: "GPS",
    CUSTOM: "Custom"
  };

  var PRIORITY = {
    SECRET: 8,
    CREDIT_CARD: 7,
    US_SSN: 7,
    ITIN: 7,
    IBAN: 6,
    ROUTING: 6,
    CVV: 6,
    EMAIL_ADDRESS: 5,
    PHONE_NUMBER: 5,
    MEDICAL_ID: 5,
    US_ADDRESS: 4,
    PERSON: 3,
    ACCOUNT_NUMBER: 3,
    PRIVATE_URL: 3,
    CONNECTION: 3,
    CUSTOM: 2
  };

  var HIGH_RISK = {
    SECRET: 1, US_SSN: 1, ITIN: 1, CREDIT_CARD: 1, CVV: 1, ROUTING: 1, IBAN: 1, ACCOUNT_NUMBER: 1
  };

  var TOKEN_RE = /\[[A-Z][A-Z0-9]*_\d+\]/g;
  var NAME_BAD = {
    going: 1, gonna: 1, here: 1, from: 1, the: 1, and: 1, email: 1,
    phone: 1, call: 1, number: 1, at: 1, live: 1, in: 1, on: 1, to: 1,
    a: 1, an: 1, my: 1, home: 1
  };

  function emptyMemory() {
    return { byValue: {}, counters: {}, map: {}, types: {} };
  }

  function luhnOk(digits) {
    if (!/^\d{13,19}$/.test(digits)) return false;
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

  function trimEdge(text, start, end) {
    var edge = /["'`()\[\]{},.;]/;
    while (end > start && edge.test(String(text || "").charAt(end - 1))) end -= 1;
    return end;
  }

  function pushMatch(spans, start, end, entityType, provider) {
    if (end <= start) return;
    var span = {
      start: start,
      end: end,
      entity_type: entityType,
      label: LABELS[entityType] || "ID"
    };
    if (provider) span.provider = provider;
    if (HIGH_RISK[entityType]) span.highRisk = true;
    spans.push(span);
  }

  function collectRegex(text, re, entityType, spans, useGroup) {
    re.lastIndex = 0;
    var match;
    while ((match = re.exec(text))) {
      if (!useGroup) {
        pushMatch(spans, match.index, match.index + match[0].length, entityType);
        continue;
      }
      if (!match[1]) continue;
      var local = match[0].lastIndexOf(match[1]);
      var start = match.index + local;
      pushMatch(spans, start, start + match[1].length, entityType);
      if (match[0].length === 0) re.lastIndex += 1;
    }
  }

  function cardSpans(text, spans) {
    var re = /\d(?:[ -]?\d){12,18}/g;
    var match;
    while ((match = re.exec(text))) {
      var raw = match[0];
      var digits = raw.replace(/\D/g, "");
      if (!luhnOk(digits)) continue;
      var start = match.index + raw.search(/\d/);
      var last = 0;
      for (var i = 0; i < raw.length; i++) {
        if (raw.charCodeAt(i) >= 48 && raw.charCodeAt(i) <= 57) last = i;
      }
      pushMatch(spans, start, match.index + last + 1, "CREDIT_CARD");
    }
  }

  function addSecret(text, spans, re, provider, group) {
    re.lastIndex = 0;
    var match;
    while ((match = re.exec(text))) {
      var piece = group ? match[group] : match[0];
      if (!piece) continue;
      var local = match[0].lastIndexOf(piece);
      var start = match.index + (local < 0 ? 0 : local);
      pushMatch(spans, start, start + piece.length, "SECRET", provider);
      if (match[0].length === 0) re.lastIndex += 1;
    }
  }

  function cueSecret(text, spans, cueRe, valueRe, provider) {
    cueRe.lastIndex = 0;
    var cue;
    while ((cue = cueRe.exec(text))) {
      var windowText = text.slice(cue.index, Math.min(text.length, cue.index + 180));
      valueRe.lastIndex = 0;
      var found = valueRe.exec(windowText);
      if (!found) continue;
      var piece = found[1] || found[0];
      var local = windowText.lastIndexOf(piece);
      var start = cue.index + (local < 0 ? found.index : local);
      pushMatch(spans, start, start + piece.length, "SECRET", provider);
    }
  }

  function entropyOk(value) {
    if (!value || value.length < 20) return false;
    var kinds = { d: 0, l: 0, u: 0, s: 0 };
    var seen = Object.create(null);
    for (var i = 0; i < value.length; i++) {
      var c = value.charCodeAt(i);
      seen[value.charAt(i)] = 1;
      if (c >= 48 && c <= 57) kinds.d = 1;
      else if (c >= 97 && c <= 122) kinds.l = 1;
      else if (c >= 65 && c <= 90) kinds.u = 1;
      else kinds.s = 1;
    }
    var uniq = Object.keys(seen).length;
    return uniq >= 8 && (kinds.d + kinds.l + kinds.u + kinds.s) >= 2;
  }

  function secretSpans(text, spans) {
    var pem = "-----BEGIN " + "PRIVATE KEY-----";
    var pemEnd = "-----END " + "PRIVATE KEY-----";
    var rsa = "-----BEGIN " + "RSA PRIVATE KEY-----";
    var rsaEnd = "-----END " + "RSA PRIVATE KEY-----";
    var ssh = "-----BEGIN " + "OPENSSH PRIVATE KEY-----";
    var sshEnd = "-----END " + "OPENSSH PRIVATE KEY-----";
    var pgp = "-----BEGIN " + "PGP PRIVATE KEY BLOCK-----";
    var pgpEnd = "-----END " + "PGP PRIVATE KEY BLOCK-----";
    [[pem, pemEnd, "PEM private key"], [rsa, rsaEnd, "PEM private key"], [ssh, sshEnd, "OpenSSH private key"], [pgp, pgpEnd, "PGP private key"]].forEach(function (pair) {
      var from = 0;
      while (from < text.length) {
        var a = text.indexOf(pair[0], from);
        if (a < 0) break;
        var b = text.indexOf(pair[1], a + pair[0].length);
        var end = b < 0 ? Math.min(text.length, a + pair[0].length + 80) : b + pair[1].length;
        pushMatch(spans, a, end, "SECRET", pair[2]);
        from = end;
      }
    });

    addSecret(text, spans, /\bsk-(?:proj-)?[A-Za-z0-9_-]{16,}\b/g, "OpenAI key");
    addSecret(text, spans, /\bsk-ant-[A-Za-z0-9_-]{12,}\b/g, "Anthropic key");
    addSecret(text, spans, /\bxai-[A-Za-z0-9_-]{12,}\b/g, "xAI key");
    addSecret(text, spans, /\bgsk_[A-Za-z0-9]{12,}\b/g, "Groq key");
    addSecret(text, spans, /\bhf_[A-Za-z0-9]{12,}\b/g, "Hugging Face key");
    addSecret(text, spans, /\br8_[A-Za-z0-9]{12,}\b/g, "Replicate key");
    addSecret(text, spans, /\bAIza[0-9A-Za-z_-]{20,}\b/g, "Google API key");
    addSecret(text, spans, /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/g, "AWS access key");
    addSecret(text, spans, /\bgithub_pat_[A-Za-z0-9_]{12,}\b/g, "GitHub token");
    addSecret(text, spans, /\bgh(?:p|o|u|s|r)_[A-Za-z0-9]{12,}\b/g, "GitHub token");
    addSecret(text, spans, /\bglpat-[A-Za-z0-9_-]{12,}\b/g, "GitLab token");
    addSecret(text, spans, /\b(?:sk|rk)_live_[A-Za-z0-9]{8,}\b/g, "Stripe key");
    addSecret(text, spans, /\bsk_test_[A-Za-z0-9]{8,}\b/g, "Stripe test key");
    addSecret(text, spans, /\bwhsec_[A-Za-z0-9]{8,}\b/g, "Stripe webhook secret");
    addSecret(text, spans, /\bSG\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\b/g, "SendGrid key");
    addSecret(text, spans, /\bkey-[A-Za-z0-9]{16,}\b/g, "Mailgun key");
    addSecret(text, spans, /\bxox[bpa]-[A-Za-z0-9-]{10,}\b/g, "Slack token");
    addSecret(text, spans, /hooks\.slack\.com\/services\/[A-Za-z0-9/_-]{8,}/g, "Slack webhook");
    addSecret(text, spans, /discord(?:app)?\.com\/api\/webhooks\/[0-9]{6,}\/[A-Za-z0-9_-]{8,}/g, "Discord webhook");
    addSecret(text, spans, /\b\d{8,12}:[A-Za-z0-9_-]{30,}\b/g, "Telegram bot token");
    addSecret(text, spans, /\bnpm_[A-Za-z0-9]{12,}\b/g, "npm token");
    addSecret(text, spans, /\bpypi-[A-Za-z0-9_-]{12,}\b/g, "PyPI token");
    addSecret(text, spans, /\bshp(?:at|ss)_[A-Za-z0-9]{10,}\b/g, "Shopify token");
    addSecret(text, spans, /\bdop_v1_[A-Za-z0-9]{12,}\b/g, "DigitalOcean token");
    addSecret(text, spans, /\b(?:secret_|ntn_)[A-Za-z0-9]{12,}\b/g, "Notion token");
    addSecret(text, spans, /\blin_api_[A-Za-z0-9]{12,}\b/g, "Linear token");
    addSecret(text, spans, /\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\b/g, "JSON web token");
    addSecret(text, spans, /DefaultEndpointsProtocol=https;AccountName=[^;]+;AccountKey=[A-Za-z0-9+/=]{10,}/g, "Azure storage connection");

    cueSecret(text, spans, /aws[_-]?secret|secret[_-]?access[_-]?key/gi, /([A-Za-z0-9/+]{40})/, "AWS secret");
    cueSecret(text, spans, /twilio|auth[_-]?token/gi, /\b([a-f0-9]{32})\b/, "Twilio auth token");
    cueSecret(text, spans, /supabase|firebase/gi, /([A-Za-z0-9_-]{20,})/, "Supabase or Firebase key");
    cueSecret(text, spans, /heroku|cloudflare|datadog/gi, /([A-Za-z0-9_-]{16,})/, "Hosted service key");
    cueSecret(text, spans, /client_email/gi, /([A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/, "GCP service account email");

    addSecret(text, spans, /\bBearer\s+[A-Za-z0-9._~+/-]{12,}/gi, "Bearer token");
    addSecret(text, spans, /\bBasic\s+[A-Za-z0-9+/=]{12,}/g, "Basic auth");
    addSecret(text, spans, /\b[a-z][a-z0-9+.-]*:\/\/[^/\s:@]{1,40}:[^/\s@]{4,}@/gi, "Password in URL");

    var assign = /["']?(?:api[_-]?key|secret|token|password|apiKey)["']?\s*[:=]\s*["']?([^\s"'`,;]{6,})/gi;
    assign.lastIndex = 0;
    var am;
    while ((am = assign.exec(text))) {
      if (!am[1] || /^(true|false|null|none|changeme)$/i.test(am[1])) continue;
      var local = am[0].lastIndexOf(am[1]);
      pushMatch(spans, am.index + local, am.index + local + am[1].length, "SECRET", "Secret assignment");
    }

    var entropyCue = /(?:key|token|secret|password)\s*[:=]\s*["']?([A-Za-z0-9+/=_-]{20,})/gi;
    entropyCue.lastIndex = 0;
    var em;
    while ((em = entropyCue.exec(text))) {
      if (!entropyOk(em[1])) continue;
      var at = em[0].lastIndexOf(em[1]);
      pushMatch(spans, em.index + at, em.index + at + em[1].length, "SECRET", "High entropy secret");
    }
  }

  var NAME_STOP = {
    monday: 1, tuesday: 1, wednesday: 1, thursday: 1, friday: 1, saturday: 1, sunday: 1,
    january: 1, february: 1, march: 1, april: 1, may: 1, june: 1, july: 1, august: 1,
    september: 1, october: 1, november: 1, december: 1,
    chatgpt: 1, gemini: 1, claude: 1, openai: 1, google: 1, microsoft: 1, apple: 1,
    university: 1, college: 1, professor: 1, syracuse: 1, hall: 1, street: 1, avenue: 1,
    the: 1, and: 1, new: 1, york: 1, north: 1, south: 1, east: 1, west: 1,
    mr: 1, mrs: 1, ms: 1, dr: 1, dear: 1, hi: 1, hello: 1
  };
  var STOP_PHRASE = { "syracuse university": 1, "new york": 1, chatgpt: 1 };

  var FIRST = null;
  function firstNameSet() {
    if (FIRST) return FIRST;
    FIRST = Object.create(null);
    var raw = (typeof globalThis !== "undefined" && globalThis.RoboVeilNames) || "";
    raw.split(",").forEach(function (name) { if (name) FIRST[name] = 1; });
    return FIRST;
  }

  function cueNameOk(words) {
    if (!words.length || words.length > 3) return false;
    for (var i = 0; i < words.length; i++) {
      var low = words[i].toLowerCase().replace(/\.$/, "");
      if (!/^[a-zA-Z][a-zA-Z'’.-]{1,30}$/.test(words[i])) return false;
      if (NAME_STOP[low] || NAME_BAD[low]) return false;
    }
    return true;
  }

  function nameTokensOk(words) {
    if (!words.length || words.length > 3) return false;
    var phrase = words.join(" ").toLowerCase();
    if (STOP_PHRASE[phrase]) return false;
    var real = 0;
    for (var i = 0; i < words.length; i++) {
      var low = words[i].toLowerCase().replace(/\.$/, "");
      if (NAME_STOP[low] || NAME_BAD[low]) continue;
      if (!/^[A-Z][A-Za-z'’.-]{1,30}$/.test(words[i])) return false;
      real += 1;
    }
    return real > 0;
  }

  function nameSpans(text, spans) {
    var cue = /\b(?:my\s+name\s+is|name\s+is|i\s*am|i['’]?m|this\s+is|call\s+me|signed|regards|thanks|thank\s+you|best|from\s*:|to\s*:|dear|hi|hello)\s+([A-Za-z][A-Za-z'’\-]*(?:\s+[A-Za-z][A-Za-z'’\-]*){0,2})/gi;
    var match;
    while ((match = cue.exec(text))) {
      var captured = match[1];
      var words = captured.split(/\s+/).filter(Boolean);
      if (!cueNameOk(words) && !nameTokensOk(words)) continue;
      var local = match[0].lastIndexOf(captured);
      pushMatch(spans, match.index + local, match.index + local + captured.length, "PERSON");
    }
    var set = firstNameSet();
    var pair = /\b([A-Z][a-z'’-]{1,20})\s+([A-Z][A-Za-z'’-]{1,30})\b/g;
    while ((match = pair.exec(text))) {
      if (!set[match[1].toLowerCase()]) continue;
      if (!nameTokensOk([match[1], match[2]])) continue;
      pushMatch(spans, match.index, match.index + match[0].length, "PERSON");
    }
    var caps = /\b([A-Z]{2,20})\s+([A-Z]{2,30})\b/g;
    while ((match = caps.exec(text))) {
      if (!set[match[1].toLowerCase()] || NAME_STOP[match[2].toLowerCase()]) continue;
      pushMatch(spans, match.index, match.index + match[0].length, "PERSON");
    }
    var mid = /\b([A-Z][a-z'’-]{1,20})\s+[A-Z]\.?\s+([A-Z][a-z'’-]{1,30})\b/g;
    while ((match = mid.exec(text))) {
      if (!set[match[1].toLowerCase()] || NAME_STOP[match[2].toLowerCase()]) continue;
      pushMatch(spans, match.index, match.index + match[0].length, "PERSON");
    }
    var flipped = /\b([A-Z][a-z'’-]{1,30}),\s+([A-Z][a-z'’-]{1,20})\b/g;
    while ((match = flipped.exec(text))) {
      if (!set[match[2].toLowerCase()] || NAME_STOP[match[1].toLowerCase()]) continue;
      pushMatch(spans, match.index, match.index + match[0].length, "PERSON");
    }
    var role = /\b(?:my\s+)?(?:manager|colleague|boss|doctor|friend|wife|husband|landlord|tenant|roommate|neighbor|partner|girlfriend|boyfriend|assistant|lawyer|accountant|pastor|coach|cousin|client|teacher|professor|mom|dad|mother|father|brother|sister|son|daughter|uncle|aunt)\s+is\s+([A-Za-z][A-Za-z'’\-]+(?:\s*,\s*|\s+)[A-Za-z][A-Za-z'’\-]+)/gi;
    while ((match = role.exec(text))) {
      var roleName = match[1];
      var roleWords = roleName.split(/[\s,]+/).filter(Boolean);
      if (!cueNameOk(roleWords)) continue;
      var roleAt = match[0].lastIndexOf(roleName);
      pushMatch(spans, match.index + roleAt, match.index + roleAt + roleName.length, "PERSON");
    }
    var beside = /([A-Z][a-z'’-]{2,20})\s+([A-Z][a-z'’-]{2,30})(?=[^\n]{0,60}(?:@|\+\d))/g
    while ((match = beside.exec(text))) {
      if (!nameTokensOk([match[1], match[2]])) continue;
      pushMatch(spans, match.index, match.index + match[0].length, "PERSON");
    }
    var lines = text.split("\n");
    var flags = lines.map(function (line) {
      return /@/.test(line) || /,\s*[A-Z]{2}\s+\d{5}/.test(line) || /(?:\+?\d[\d\s().-]{7,}\d)/.test(line);
    });
    var offset = 0;
    for (var i = 0; i < lines.length; i++) {
      var near = false;
      for (var d = -3; d <= 3; d++) if (flags[i + d]) near = true;
      var trimmed = lines[i].trim();
      if (near && trimmed && !/@/.test(trimmed) && !/,\s*[A-Z]{2}\s+\d{5}/.test(trimmed)) {
        var words = trimmed.split(/\s+/);
        if (nameTokensOk(words)) {
          var at = text.indexOf(trimmed, offset);
          if (at >= 0) pushMatch(spans, at, at + trimmed.length, "PERSON");
        }
      }
      offset += lines[i].length + 1;
    }
  }

  function addressSpans(text, spans) {
    var suffix = "terrace|ter|street|st|avenue|ave|road|rd|boulevard|blvd|lane|ln|drive|dr|way|court|ct|place|pl|highway|hwy|parkway|pkwy|circle|cir";
    var streetRe = new RegExp("\\b\\d{1,6}\\s+(?:[A-Za-z0-9][A-Za-z0-9'.-]*\\s+){0,5}(?:" + suffix + ")\\b(?:\\s*,?\\s*(?:apt|apartment|suite|ste|unit|#)\\s*[A-Za-z0-9-]+)?", "gi");
    var postalRe = /\b[A-Z][A-Za-z.'-]+(?:\s+[A-Z][A-Za-z.'-]+)?,\s*[A-Z]{2}\s+\d{5}(?:-\d{4})?\b/g;
    var streets = [];
    var postals = [];
    var match;
    while ((match = streetRe.exec(text))) streets.push({ start: match.index, end: match.index + match[0].length });
    while ((match = postalRe.exec(text))) postals.push({ start: match.index, end: match.index + match[0].length, used: false });
    streets.forEach(function (street) {
      var postal = null;
      for (var i = 0; i < postals.length; i++) {
        if (postals[i].used) continue;
        if (postals[i].start < street.end || postals[i].start > street.end + 3) continue;
        if (!/^[\s,]*$/.test(text.slice(street.end, postals[i].start))) continue;
        postal = postals[i];
      }
      if (postal) {
        postal.used = true;
        pushMatch(spans, street.start, postal.end, "US_ADDRESS");
      } else pushMatch(spans, street.start, street.end, "US_ADDRESS");
    });
    postals.forEach(function (postal) {
      if (!postal.used) pushMatch(spans, postal.start, postal.end, "US_ADDRESS");
    });
  }

  function ssnOk(digits) {
    if (!/^\d{9}$/.test(digits)) return false;
    var area = digits.slice(0, 3);
    var group = digits.slice(3, 5);
    var serial = digits.slice(5);
    if (area === "000" || area === "666" || area.charAt(0) === "9") return false;
    if (group === "00" || serial === "0000") return false;
    return true;
  }

  function ssnSpans(text, spans) {
    var dashed = /\b(\d{3})[ .\-](\d{2})[ .\-](\d{4})\b/g;
    var match;
    while ((match = dashed.exec(text))) {
      if (ssnOk(match[1] + match[2] + match[3])) pushMatch(spans, match.index, match.index + match[0].length, "US_SSN");
    }
    var cue = /(?:ssn|social\s+security(?:\s+number)?)\s*(?:is|:|#)?\s*(\d{9})\b/gi;
    while ((match = cue.exec(text))) {
      if (!ssnOk(match[1])) continue;
      var local = match[0].lastIndexOf(match[1]);
      pushMatch(spans, match.index + local, match.index + local + match[1].length, "US_SSN");
    }
    var itin = /\b9\d{2}[ -]?(?:5\d|6[0-5]|7\d|8[0-8]|9[0-2]|9[4-9])[ -]?\d{4}\b/g;
    while ((match = itin.exec(text))) {
      var digits = match[0].replace(/\D/g, "");
      if (digits.length === 9) pushMatch(spans, match.index, match.index + match[0].length, "ITIN");
    }
  }

  var CALLING = "1,7,20,27,30,31,32,33,34,39,41,43,44,45,46,47,48,49,51,52,53,54,55,56,57,58,60,61,62,63,64,65,66,81,82,84,86,90,91,92,94,212,213,216,221,225,233,234,237,251,254,255,256,260,263,351,353,358".split(",");
  var CALLING_SET = null;
  function callingSet() {
    if (CALLING_SET) return CALLING_SET;
    CALLING_SET = Object.create(null);
    CALLING.forEach(function (code) { CALLING_SET[code] = 1; });
    return CALLING_SET;
  }

  function validCalling(digits) {
    var set = callingSet();
    for (var len = Math.min(3, digits.length - 6); len >= 1; len--) {
      if (set[digits.slice(0, len)] && digits.length >= 8 && digits.length <= 15) return true;
    }
    return false;
  }

  function foldScan(text) {
    return String(text || "")
      .replace(/[\u00a0\u1680\u2000-\u200a\u202f\u205f\u3000]/g, " ")
      .replace(/\uFF0B/g, "+")
      .replace(/[\u2010\u2011\u2012\u2013\u2014\u2212]/g, "-");
  }

  function phoneSpans(text, spans) {
    var src = foldScan(text);
    var re = /(^|[^\d])((?:\+|00)[\s.\-]*\d(?:[\s.\-()]*\d){6,16}(?:\s*(?:ext\.?|x)\s*\d{1,6})?)/g;
    var match;
    while ((match = re.exec(src))) {
      var raw = match[2];
      var at = match.index + match[1].length;
      var body = raw.replace(/\s*(?:ext\.?|x)\s*\d{1,6}$/i, "");
      var digits = body.replace(/\D/g, "");
      if (body.slice(0, 2) === "00") digits = digits.slice(2);
      if (!validCalling(digits)) continue;
      pushMatch(spans, at, at + raw.length, "PHONE_NUMBER");
    }
    var nanp = /(?:\+?1[\s.\-]*)?\(?[2-9]\d{2}\)?[\s.\-][2-9]\d{2}[\s.\-]\d{4}(?:\s*(?:ext\.?|x)\s*\d{1,6})?/g;
    while ((match = nanp.exec(src))) {
      pushMatch(spans, match.index, match.index + match[0].length, "PHONE_NUMBER");
    }
    var intl = /\b011[\s.\-]*[1-9](?:[\s.\-]*\d){7,14}\b/g;
    while ((match = intl.exec(src))) {
      pushMatch(spans, match.index, match.index + match[0].length, "PHONE_NUMBER");
    }
    var bare = /\b(?:call|phone|text|reach|dial|mobile)\b[^.\n]{0,24}?(\d{10})\b/gi;
    while ((match = bare.exec(src))) {
      var piece = match[1];
      var at = match.index + match[0].lastIndexOf(piece);
      pushMatch(spans, at, at + piece.length, "PHONE_NUMBER");
    }
  }

  function expirySpans(text, spans) {
    var src = foldScan(text);
    var re = /\b(?:exp(?:iry|iration)?|expires|valid\s+thru|good\s+thru)\b\s*[:.]?\s*(\d{1,2}\s*[\/\-]\s*\d{2,4})/gi;
    var match;
    while ((match = re.exec(src))) {
      var piece = match[1];
      var at = match.index + match[0].lastIndexOf(piece);
      pushMatch(spans, at, at + piece.length, "EXPIRY");
    }
  }

  function abaOk(digits) {
    if (!/^\d{9}$/.test(digits)) return false;
    var n = digits.split("").map(function (c) { return c.charCodeAt(0) - 48; });
    var sum = 3 * (n[0] + n[3] + n[6]) + 7 * (n[1] + n[4] + n[7]) + (n[2] + n[5] + n[8]);
    return sum % 10 === 0;
  }

  function ibanOk(raw) {
    var compact = raw.replace(/\s+/g, "").toUpperCase();
    if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(compact)) return false;
    var moved = compact.slice(4) + compact.slice(0, 4);
    var acc = 0;
    for (var i = 0; i < moved.length; i++) {
      var c = moved.charCodeAt(i);
      var chunk = c >= 65 ? String(c - 55) : moved.charAt(i);
      for (var j = 0; j < chunk.length; j++) acc = (acc * 10 + (chunk.charCodeAt(j) - 48)) % 97;
    }
    return acc === 1;
  }

  function idSpans(text, spans) {
    var match;
    var cue = function (labelRe, valueRe, type, check) {
      labelRe.lastIndex = 0;
      var hit;
      while ((hit = labelRe.exec(text))) {
        var slice = text.slice(hit.index, Math.min(text.length, hit.index + 80));
        valueRe.lastIndex = 0;
        var found = valueRe.exec(slice);
        if (!found) continue;
        var piece = found[1] || found[0];
        if (check && !check(piece.replace(/\s+/g, ""))) continue;
        var at = slice.lastIndexOf(piece);
        pushMatch(spans, hit.index + at, hit.index + at + piece.length, type);
      }
    };
    cue(/routing|aba/gi, /(\d{9})/, "ROUTING", abaOk);
    cue(/passport/gi, /\b([A-Z0-9]{6,9})\b/, "PASSPORT");
    cue(/driver'?s?\s+licen[sc]e|dl\s*#/gi, /\b([A-Z0-9]{6,12})\b/, "DRIVERS_LICENSE");
    cue(/\b(?:dob|date\s+of\s+birth|born)\b/gi, /(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4}|\d{4}-\d{2}-\d{2})/, "DATE_OF_BIRTH");
    cue(/\b(?:mrn|medical\s+record|member\s+id|insurance)\b/gi, /\b([A-Z0-9]{6,14})\b/, "MEDICAL_ID");
    cue(/\b(?:employee|badge)\s*(?:id|#)?/gi, /\b([A-Z0-9]{4,12})\b/, "EMPLOYEE_ID");
    cue(/\b(?:ein|tax\s+id)\b/gi, /\b(\d{2}-?\d{7})\b/, "EIN");
    cue(/\b(?:salary|wage|pay|offer|bonus|compensation)\b/gi, /(\$?\d{2,3}(?:,\d{3})+(?:\.\d{2})?|\$\d{4,7})/, "SALARY");
    cue(/\b(?:invoice|p\.?o\.?|purchase\s+order|contract|case|ticket)\s*(?:#|number|no\.?)?/gi, /\b([A-Z0-9][A-Z0-9-]{3,14})\b/, "REFERENCE");
    cue(/\b(?:vin|vehicle)\b/gi, /\b([A-HJ-NPR-Z0-9]{17})\b/, "VIN");
    cue(/\b(?:license\s+plate|plate)\b/gi, /\b([A-Z0-9]{2,8})\b/, "PLATE");
    cue(/\b(?:account|customer)\s*(?:#|number|no\.?)?/gi, /\b([A-Z0-9]{6,16})\b/, "ACCOUNT_NUMBER");
    var iban = /\b([A-Z]{2}\d{2}(?:\s*[A-Z0-9]{2,4}){3,8})\b/g;
    while ((match = iban.exec(text))) {
      if (ibanOk(match[0])) pushMatch(spans, match.index, match.index + match[0].length, "IBAN");
    }
    var ip = /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g;
    while ((match = ip.exec(text))) pushMatch(spans, match.index, match.index + match[0].length, "IP_ADDRESS");
    var gps = /\b-?\d{1,3}\.\d{3,},\s*-?\d{1,3}\.\d{3,}\b/g;
    while ((match = gps.exec(text))) pushMatch(spans, match.index, match.index + match[0].length, "GPS");
    var url = /\b(?:https?:\/\/)?(?:localhost|\d{1,3}(?:\.\d{1,3}){3}|(?:[a-z0-9-]+\.)+(?:local|internal|corp))(?::\d+)?(?:\/[^\s"'`<>()\[\]{},]*)?/gi;
    while ((match = url.exec(text))) {
      var host = match[0];
      if (/^(?:10\.|192\.168\.|172\.(?:1[6-9]|2\d|3[01])\.)/.test(host) || /localhost|\.local|\.internal|\.corp/i.test(host)) {
        pushMatch(spans, match.index, match.index + match[0].length, "PRIVATE_URL");
      }
    }
    addSecret(text, spans, /\b(?:postgres|mongodb|mysql):\/\/[^\s"'`<>()\[\]{},]+/gi, "Database URL");
    cue(/cvv|cvc|security\s+code/gi, /\b(\d{3,4})\b/, "CVV");
    var meet = /https?:\/\/(?:[\w.-]+\.)?(?:zoom\.us|teams\.microsoft\.com|meet\.google\.com)\/[^\s"'`<>()\[\]{},]+/gi;
    while ((match = meet.exec(text))) pushMatch(spans, match.index, match.index + match[0].length, "MEETING");
  }

  var CUSTOM_STOP = { the: 1, and: 1, for: 1, you: 1, your: 1, this: 1, that: 1, with: 1, from: 1, have: 1, are: 1 };

  function customSpans(text, spans, words) {
    (words || []).forEach(function (word) {
      var clean = String(word || "").trim();
      if (clean.length < 3 || CUSTOM_STOP[clean.toLowerCase()]) return;
      var escaped = clean.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      var re = new RegExp("\\b" + escaped + "\\b", "gi");
      var match;
      while ((match = re.exec(text))) pushMatch(spans, match.index, match.index + match[0].length, "CUSTOM");
    });
  }

  function healthSpans(text, spans) {
    var named = false;
    for (var i = 0; i < spans.length; i++) if (spans[i].entity_type === "PERSON") named = true;
    if (!named) return;
    var re = /\b(?:diagnos(?:is|ed)|prescription|prescribed)\b[^.\n]{0,48}/gi;
    var match;
    while ((match = re.exec(text))) pushMatch(spans, match.index, match.index + match[0].trim().length, "HEALTH");
  }

  function spokenSpans(text, spans) {
    var words = { zero: "0", oh: "0", o: "0", one: "1", two: "2", three: "3", four: "4", five: "5", six: "6", seven: "7", eight: "8", nine: "9" };
    var mult = { double: 2, triple: 3 };
    var sep = { ",": 1, "-": 1, ".": 1, dash: 1, hyphen: 1, uh: 1, um: 1, er: 1, ah: 1, erm: 1, hmm: 1 };
    var re = /[A-Za-z]+(?:'[A-Za-z]+)?|\d+|[^\sA-Za-z\d]/g;
    var toks = [];
    var match;
    while ((match = re.exec(text))) toks.push([match.index, match.index + match[0].length, match[0]]);
    var cur = null;
    var pending = 1;
    function close() {
      if (!cur) return;
      var n = cur.digits.length;
      var spokenEnough = cur.spoken > 0 || (cur.singles >= 7 && cur.singles === n);
      if (n >= 3 && (spokenEnough || cur.multiplied)) {
        var type = spokenType(cur);
        if (type) pushMatch(spans, cur.start, cur.end, type);
      }
      cur = null;
    }
    function spokenType(run) {
      var n = run.digits.length;
      var before = text.slice(Math.max(0, run.start - 70), run.start).toLowerCase();
      if (n === 9 && /ssn|social/.test(before) && ssnOk(run.digits)) return "US_SSN";
      if (n === 10 || (n === 11 && run.digits.charAt(0) === "1")) return "PHONE_NUMBER";
      if (n === 7 && /call|phone|text|reach|dial|mobile|number/.test(before)) return "PHONE_NUMBER";
      if (n >= 13 && n <= 19 && luhnOk(run.digits)) return "CREDIT_CARD";
      if (n >= 7) return "ACCOUNT_NUMBER";
      if (run.multiplied && n >= 3) return "ACCOUNT_NUMBER";
      return "";
    }
    for (var i = 0; i < toks.length; i++) {
      var start = toks[i][0];
      var end = toks[i][1];
      var token = toks[i][2];
      var low = token.toLowerCase();
      if (mult[low]) {
        pending = mult[low];
        if (!cur) cur = { start: start, end: end, digits: "", spoken: 0, singles: 0, multiplied: true };
        else { cur.multiplied = true; cur.end = end; }
        continue;
      }
      var wordDigit = !!words[low] && !(low === "o" && !cur);
      if (wordDigit || /^\d+$/.test(token)) {
        var digit = wordDigit ? words[low] : token;
        if (!cur) cur = { start: start, end: end, digits: "", spoken: 0, singles: 0, multiplied: pending > 1 };
        if (digit.length === 1) cur.digits += new Array(pending + 1).join(digit);
        else cur.digits += digit;
        cur.end = end;
        if (wordDigit) cur.spoken += 1;
        else if (token.length === 1) cur.singles += 1;
        if (pending > 1) cur.multiplied = true;
        pending = 1;
        continue;
      }
      if (cur && low === "hundred" && cur.digits && cur.spoken && cur.digits.length <= 2) {
        cur.digits += "00";
        cur.end = end;
        continue;
      }
      if (cur && sep[low]) continue;
      pending = 1;
      close();
    }
    close();
    var mail = /\b([a-z0-9][a-z0-9._%+-]{1,40})\s+at\s+([a-z0-9][a-z0-9-]{1,40})\s+dot\s+([a-z]{2,12})\b/gi;
    var skip = { the: 1, this: 1, that: 1, office: 1, home: 1, work: 1, school: 1, meet: 1, look: 1 };
    while ((match = mail.exec(text))) {
      if (skip[match[1].toLowerCase()] || skip[match[2].toLowerCase()]) continue;
      pushMatch(spans, match.index, match.index + match[0].length, "EMAIL_ADDRESS");
    }
    var street = /\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\s+(?:[a-z]+\s+){0,3}(?:street|avenue|road|drive|lane|terrace|boulevard)\b/gi;
    while ((match = street.exec(text))) {
      if (/\bway\s+(?:street|avenue)\b/i.test(match[0])) continue;
      pushMatch(spans, match.index, match.index + match[0].length, "US_ADDRESS");
    }
  }

  function fallbackSpans(text, words) {
    text = text || "";
    var spans = [];
    collectRegex(text, /\b[A-Za-z0-9._%+\-]+@[A-Za-z0-9.\-]+\.[A-Za-z]{2,}\b/g, "EMAIL_ADDRESS", spans, false);
    ssnSpans(text, spans);
    phoneSpans(text, spans);
    spokenSpans(text, spans);
    expirySpans(text, spans);
    idSpans(text, spans);
    cardSpans(text, spans);
    nameSpans(text, spans);
    addressSpans(text, spans);
    healthSpans(text, spans);
    secretSpans(text, spans);
    customSpans(text, spans, words);
    spans.forEach(function (sp) {
      if (sp.entity_type === "SECRET" || sp.entity_type === "PRIVATE_URL" || sp.entity_type === "MEETING" || sp.entity_type === "CONNECTION") {
        sp.end = trimEdge(text, sp.start, sp.end);
      }
    });
    return mergeSpans(spans);
  }

  function mergeSpans(spans) {
    var sorted = spans.slice().sort(function (a, b) {
      if (a.start !== b.start) return a.start - b.start;
      var len = (b.end - b.start) - (a.end - a.start);
      if (len !== 0) return len;
      return (PRIORITY[b.entity_type] || 0) - (PRIORITY[a.entity_type] || 0);
    });
    var kept = [];
    for (var i = 0; i < sorted.length; i++) {
      var sp = sorted[i];
      var overlapped = false;
      for (var k = 0; k < kept.length; k++) {
        var prev = kept[k];
        if (sp.start < prev.end && prev.start < sp.end) {
          if ((PRIORITY[sp.entity_type] || 0) > (PRIORITY[prev.entity_type] || 0)) {
            kept[k] = sp;
          }
          overlapped = true;
          break;
        }
      }
      if (!overlapped) kept.push(sp);
    }
    kept.sort(function (a, b) { return a.start - b.start; });
    return kept;
  }

  function remember(memory, label, value, entityType, provider) {
    var key = label + "\n" + value;
    if (!memory.types) memory.types = {};
    if (!memory.providers) memory.providers = {};
    if (memory.byValue[key]) {
      var existing = memory.byValue[key];
      if (entityType) memory.types[existing] = entityType;
      if (provider) memory.providers[existing] = provider;
      return existing;
    }
    memory.counters[label] = (memory.counters[label] || 0) + 1;
    var token = "[" + label + "_" + memory.counters[label] + "]";
    memory.byValue[key] = token;
    memory.map[token] = value;
    memory.types[token] = entityType || "ID";
    if (provider) memory.providers[token] = provider;
    return token;
  }

  function applySpans(text, spans, memory) {
    text = text || "";
    var ordered = mergeSpans(spans || []).slice().sort(function (a, b) { return b.start - a.start; });
    var redacted = text;
    var counts = {};
    var added = 0;
    for (var i = 0; i < ordered.length; i++) {
      var sp = ordered[i];
      if (sp.start < 0 || sp.end > text.length || sp.start >= sp.end) continue;
      var value = text.slice(sp.start, sp.end);
      var label = sp.label || LABELS[sp.entity_type] || "ID";
      var token = remember(memory, label, value, sp.entity_type || "ID", sp.provider);
      redacted = redacted.slice(0, sp.start) + token + redacted.slice(sp.end);
      var type = sp.entity_type || "ID";
      counts[type] = (counts[type] || 0) + 1;
      added += 1;
    }
    return { ok: true, redacted: redacted, counts: counts, added: added, map: memory.map };
  }

  function stabilize(original, result, memory) {
    if (!result || typeof result.redacted !== "string" || !Array.isArray(result.items)) {
      return { ok: false };
    }
    var redacted = result.redacted;
    var counts = {};
    var added = 0;
    for (var i = 0; i < result.items.length; i++) {
      var item = result.items[i];
      if (!item || typeof item.temp !== "string" || !item.temp) return { ok: false };
      if (!Number.isInteger(item.start) || !Number.isInteger(item.end)) return { ok: false };
      if (item.start < 0 || item.end > original.length || item.start >= item.end) return { ok: false };
      if (redacted.indexOf(item.temp) < 0) return { ok: false };
      var value = original.slice(item.start, item.end);
      var label = item.label || LABELS[item.entity_type] || "ID";
      var token = remember(memory, label, value, item.entity_type || "ID", item.provider);
      redacted = redacted.split(item.temp).join(token);
      var type = item.entity_type || "ID";
      counts[type] = (counts[type] || 0) + 1;
      added += 1;
    }
    if (redacted.indexOf("\uE000") >= 0 || redacted.indexOf("\uE002") >= 0) return { ok: false };
    return { ok: true, redacted: redacted, counts: counts, added: added, map: memory.map };
  }

  var KNOWN = { ssn: "SSN", dob: "DOB", cvv: "CVV", iban: "IBAN", ip: "IP", ein: "EIN", vin: "VIN", id: "ID", itin: "ITIN", url: "URL" };

  function titleType(label) {
    var raw = String(label || "ID");
    var low = raw.toLowerCase();
    if (KNOWN[low]) return KNOWN[low];
    return low.charAt(0).toUpperCase() + low.slice(1);
  }

  function tokenKeys(label, num) {
    var type = titleType(label);
    var raw = String(label || "");
    return ["[" + type + "_" + num + "]", "[" + raw + "_" + num + "]", "[" + raw.toUpperCase() + "_" + num + "]"];
  }

  function canonicalToken(label, num) {
    return "[" + titleType(label) + "_" + num + "]";
  }

  function lookupToken(map, label, num) {
    var keys = tokenKeys(label, num);
    for (var i = 0; i < keys.length; i++) {
      if (map && Object.prototype.hasOwnProperty.call(map, keys[i])) return keys[i];
    }
    return "";
  }

  var PLACE = /(\*{0,2})\[([A-Za-z][A-Za-z0-9]*)_(\d+)(?::[^\]]*)?\]('s)?(\*{0,2})|\b([A-Za-z][A-Za-z0-9]*)_(\d+)(?::\s*[^\[\]\n.]{0,40})?('s)?/g;

  function placeholderHits(text) {
    var hits = [];
    if (!text) return hits;
    var re = /(\*{0,2})\[([A-Za-z][A-Za-z0-9]*)_(\d+)(?::[^\]]*)?\]('s)?(\*{0,2})|\b([A-Za-z][A-Za-z0-9]*)_(\d+)(?::\s*[^\[\]\n.]{0,40})?('s)?/g;
    var match;
    while ((match = re.exec(text))) {
      var label = match[2] || match[6];
      var num = match[3] || match[7];
      hits.push({
        start: match.index,
        end: match.index + match[0].length,
        token: canonicalToken(label, num),
        label: label,
        num: num,
        raw: match[0]
      });
      if (match[0].length === 0) re.lastIndex += 1;
    }
    return hits;
  }

  function maskValues(text, map) {
    var next = String(text || "");
    var pairs = [];
    Object.keys(map || {}).forEach(function (key) {
      if (!key || key.charAt(0) !== "[") return;
      var value = String(map[key] || "");
      if (value.length < 4) return;
      pairs.push({ key: key, value: value });
    });
    pairs.sort(function (a, b) { return b.value.length - a.value.length; });
    pairs.forEach(function (pair) {
      if (next.indexOf(pair.value) < 0) return;
      if (/[A-Za-z]/.test(pair.value) && !/\d/.test(pair.value)) {
        var escaped = pair.value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        next = next.replace(new RegExp("\\b" + escaped + "\\b", "g"), pair.key);
      } else {
        next = next.split(pair.value).join(pair.key);
      }
    });
    return next;
  }

  function missingTokens(text, map) {
    var seen = {};
    var out = [];
    placeholderHits(text).forEach(function (hit) {
      if (lookupToken(map, hit.label, hit.num)) return;
      if (seen[hit.token]) return;
      seen[hit.token] = 1;
      out.push(hit.token);
    });
    return out;
  }

  function unmask(text, map) {
    if (!text) return "";
    if (!map) return text;
    return String(text).replace(PLACE, function (raw, pre, label, num, possessive, post, bareLabel, bareNum, barePoss) {
      var key = lookupToken(map, label || bareLabel, num || bareNum);
      if (!key) return raw;
      var value = map[key];
      var owned = possessive || barePoss;
      if (bareLabel) return value + (owned ? "'s" : "");
      return (pre || "") + value + (owned ? "'s" : "") + (post || "");
    });
  }

  function matchCase(sample, value) {
    var next = String(value || "");
    var src = String(sample || "");
    if (!src) return next;
    if (src === src.toUpperCase()) return next.toUpperCase();
    if (src === src.toLowerCase()) return next.toLowerCase();
    if (src.charAt(0) === src.charAt(0).toUpperCase()) {
      return next.charAt(0).toUpperCase() + next.slice(1);
    }
    return next;
  }

  function revealText(text, map) {
    var next = unmask(text, map);
    if (!map) return next;
    var keys = Object.keys(map).filter(function (key) {
      return key && key.charAt(0) !== "[" && key.length >= 2;
    }).sort(function (a, b) { return b.length - a.length; });
    keys.forEach(function (key) {
      var escaped = key.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      var re = new RegExp("\\b" + escaped + "\\b", "gi");
      next = next.replace(re, function (found) {
        return matchCase(found, map[key]);
      });
    });
    return next;
  }

  function revealHtml(html, map, unresolved) {
    var source = String(html || "");
    if (!source) return "";
    return source.replace(/>([^<]+)</g, function (all, text) {
      return ">" + rewritePiece(text, map, unresolved) + "<";
    });
  }

  function rewritePiece(text, map, unresolved) {
    placeholderHits(text).forEach(function (hit) {
      if (!lookupToken(map, hit.label, hit.num)) unresolved.push(hit.raw);
    });
    return revealText(text, map || {});
  }

  function rewriteClipboard(plain, html, map) {
    var unresolved = [];
    var plainOut = rewritePiece(plain || "", map, unresolved);
    var htmlOut = html ? revealHtml(html, map, unresolved) : "";
    if (!htmlOut) htmlOut = plainOut;
    var seen = {};
    var unique = [];
    unresolved.forEach(function (token) {
      if (!seen[token]) {
        seen[token] = 1;
        unique.push(token);
      }
    });
    return { plain: plainOut, html: htmlOut, unresolved: unique };
  }

  function worthScanning(value) {
    if (typeof value !== "string") return false;
    if (value.length < 3 || value.length > 50000) return false;
    return /[@\d]/.test(value) || /\s/.test(value);
  }

  function collectStrings(value, acc, depth) {
    if (depth > 8 || value == null) return;
    if (typeof value === "string") {
      var trimmed = value.trim();
      if (trimmed.length > 1 && (trimmed.charAt(0) === "{" || trimmed.charAt(0) === "[")) {
        try {
          var inner = JSON.parse(value);
          var before = acc.length;
          collectStrings(inner, acc, depth + 1);
          if (acc.length > before) return;
        } catch (err) {
          /* leaf string */
        }
      }
      if (worthScanning(value)) acc.push(value);
      return;
    }
    if (Array.isArray(value)) {
      for (var i = 0; i < value.length; i++) collectStrings(value[i], acc, depth + 1);
      return;
    }
    if (typeof value === "object") {
      var keys = Object.keys(value);
      for (var k = 0; k < keys.length; k++) collectStrings(value[keys[k]], acc, depth + 1);
    }
  }

  function replacePairs(raw, pairs) {
    var out = raw;
    pairs.sort(function (a, b) { return b[0].length - a[0].length; });
    for (var i = 0; i < pairs.length; i++) {
      var original = pairs[i][0];
      var redacted = pairs[i][1];
      if (!original || original === redacted) continue;
      var quotedOld = JSON.stringify(original);
      var quotedNew = JSON.stringify(redacted);
      if (out.indexOf(quotedOld) >= 0) {
        out = out.split(quotedOld).join(quotedNew);
      }
      if (original.length >= 4 && out.indexOf(original) >= 0) {
        out = out.split(original).join(redacted);
      }
    }
    return out;
  }

  async function redactStructuredString(value, redactTexts) {
    var trimmed = value.trim();
    if ((trimmed.charAt(0) === "{" && trimmed.charAt(trimmed.length - 1) === "}") ||
        (trimmed.charAt(0) === "[" && trimmed.charAt(trimmed.length - 1) === "]")) {
      try {
        var parsed = JSON.parse(value);
        var originals = [];
        collectStrings(parsed, originals, 0);
        if (!originals.length) return value;
        var redacted = await redactTexts(originals);
        if (!Array.isArray(redacted) || redacted.length !== originals.length) {
          throw new Error("redact count mismatch");
        }
        var pairs = [];
        for (var i = 0; i < originals.length; i++) {
          if (originals[i] !== redacted[i]) pairs.push([originals[i], redacted[i]]);
        }
        if (!pairs.length) return value;
        return replacePairs(value, pairs);
      } catch (err) {
        if (err && err.message === "redact count mismatch") throw err;
      }
    }
    if (!worthScanning(value)) return value;
    var one = await redactTexts([value]);
    if (!Array.isArray(one) || one.length !== 1) throw new Error("redact count mismatch");
    return one[0];
  }

  async function rewriteForm(body, redactTexts) {
    var parts = body.split("&");
    var out = [];
    var changed = false;
    var recognized = false;
    for (var i = 0; i < parts.length; i++) {
      var part = parts[i];
      var eq = part.indexOf("=");
      if (eq < 0) {
        out.push(part);
        continue;
      }
      recognized = true;
      var key = part.slice(0, eq + 1);
      var rawVal = part.slice(eq + 1);
      var decoded;
      try {
        decoded = decodeURIComponent(rawVal.replace(/\+/g, " "));
      } catch (err) {
        out.push(part);
        continue;
      }
      var next = await redactStructuredString(decoded, redactTexts);
      if (next !== decoded) {
        changed = true;
        out.push(key + encodeURIComponent(next));
      } else {
        out.push(part);
      }
    }
    return { body: out.join("&"), changed: changed, recognized: recognized };
  }

  async function rewritePayload(body, redactTexts) {
    if (typeof body !== "string" || body.length === 0) {
      return { body: body, changed: false, recognized: false };
    }
    if (body.length > 1500000) {
      return { body: body, changed: false, recognized: false };
    }
    var trimmed = body.trim();
    if (trimmed.charAt(0) === "{" || trimmed.charAt(0) === "[") {
      try {
        JSON.parse(trimmed);
        var next = await redactStructuredString(body, redactTexts);
        return { body: next, changed: next !== body, recognized: true };
      } catch (err) {
        if (err && err.message === "redact count mismatch") throw err;
      }
    }
    if (body.indexOf("=") >= 0 && (body.indexOf("&") >= 0 || /^[^=&\s]+=/.test(body))) {
      return rewriteForm(body, redactTexts);
    }
    if (worthScanning(body)) {
      var plain = await redactTexts([body]);
      if (!Array.isArray(plain) || plain.length !== 1) throw new Error("redact count mismatch");
      return { body: plain[0], changed: plain[0] !== body, recognized: true };
    }
    return { body: body, changed: false, recognized: false };
  }

  return {
    LABELS: LABELS,
    TOKEN_RE: TOKEN_RE,
    emptyMemory: emptyMemory,
    luhnOk: luhnOk,
    fallbackSpans: fallbackSpans,
    applySpans: applySpans,
    stabilize: stabilize,
    unmask: unmask,
    revealText: revealText,
    rewriteClipboard: rewriteClipboard,
    matchCase: matchCase,
    placeholderHits: placeholderHits,
    lookupToken: lookupToken,
    missingTokens: missingTokens,
    maskValues: maskValues,
    rewritePayload: rewritePayload
  };
});

/* hints.js */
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

/* standin.js */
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

/* book.js */
/* Identity book. One stand-in and one placeholder number per real value.
   The saved form is AES-GCM ciphertext. Real values are not written in the clear. */
(function (root, factory) {
  var api = factory();
  if (typeof document === "undefined" && typeof module !== "undefined" && module.exports) module.exports = api;
  root.RoboVeilBook = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  var ITERATIONS = 100000;

  function emptyBook() {
    var seed = 2166136261;
    try {
      var buf = new Uint8Array(4);
      crypto.getRandomValues(buf);
      seed = (buf[0] << 24) + (buf[1] << 16) + (buf[2] << 8) + buf[3];
    } catch (err) { seed = 2166136261; }
    var offset = (seed % 700) - 350;
    if (offset === 0) offset = 17;
    return { version: 1, seed: seed >>> 0, offset: offset, byReal: {}, byOut: {}, parts: {}, counters: {} };
  }

  function b64(bytes) {
    var arr = new Uint8Array(bytes);
    var bin = "";
    for (var i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i]);
    return btoa(bin);
  }

  function fromB64(text) {
    var bin = atob(text);
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function encode(text) {
    return new TextEncoder().encode(text);
  }

  async function createKey() {
    var key = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, true, ["encrypt", "decrypt"]);
    var raw = await crypto.subtle.exportKey("raw", key);
    return b64(raw);
  }

  async function importKey(keyB64) {
    return crypto.subtle.importKey("raw", fromB64(keyB64), { name: "AES-GCM" }, false, ["encrypt", "decrypt"]);
  }

  async function encrypt(book, keyB64) {
    var key = await importKey(keyB64);
    var iv = crypto.getRandomValues(new Uint8Array(12));
    var cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, key, encode(JSON.stringify(book)));
    return { iv: b64(iv), data: b64(cipher) };
  }

  async function decrypt(payload, keyB64) {
    var key = await importKey(keyB64);
    var plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(payload.iv) }, key, fromB64(payload.data));
    var book = JSON.parse(new TextDecoder().decode(plain));
    book.byReal = book.byReal || {};
    book.byOut = book.byOut || {};
    book.parts = book.parts || {};
    book.counters = book.counters || {};
    return book;
  }

  async function derive(passphrase, salt) {
    var base = await crypto.subtle.importKey("raw", encode(passphrase), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey(
      { name: "PBKDF2", salt: salt, iterations: ITERATIONS, hash: "SHA-256" },
      base,
      { name: "AES-GCM", length: 256 },
      false,
      ["encrypt", "decrypt"]
    );
  }

  async function wrapKey(keyB64, passphrase) {
    var salt = crypto.getRandomValues(new Uint8Array(16));
    var iv = crypto.getRandomValues(new Uint8Array(12));
    var kek = await derive(passphrase, salt);
    var wrapped = await crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, kek, encode(keyB64));
    return { salt: b64(salt), iv: b64(iv), data: b64(wrapped) };
  }

  async function unwrapKey(wrap, passphrase) {
    var kek = await derive(passphrase, fromB64(wrap.salt));
    var plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv: fromB64(wrap.iv) }, kek, fromB64(wrap.data));
    return new TextDecoder().decode(plain);
  }

  function rebuildParts(book) {
    book.parts = {};
    book.byOut = {};
    Object.keys(book.byReal).forEach(function (id) {
      var row = book.byReal[id];
      if (row.outgoing) book.byOut[String(row.outgoing).toLowerCase()] = { value: row.value, token: row.token || "", type: row.type };
      if (row.type === "PERSON" && row.outgoing && row.outgoing.charAt(0) !== "[") {
        var realParts = String(row.value).trim().split(/\s+/);
        var fakeParts = String(row.outgoing).trim().split(/\s+/);
        for (var i = 0; i < realParts.length && i < fakeParts.length; i++) {
          var part = fakeParts[i].toLowerCase();
          if (!book.parts[part]) book.parts[part] = realParts[i];
        }
      }
    });
  }

  function forget(book, id) {
    if (!book.byReal[id]) return false;
    delete book.byReal[id];
    rebuildParts(book);
    return true;
  }

  function rows(book) {
    return Object.keys(book.byReal || {}).map(function (id) {
      var row = book.byReal[id];
      return {
        id: id,
        entityType: row.type || "ID",
        value: row.value,
        outgoing: row.outgoing,
        placeholder: row.token || "",
        hint: row.hint || "",
        standin: row.outgoing && String(row.outgoing).charAt(0) !== "[" ? row.outgoing : "",
        note: row.note || ""
      };
    });
  }

  function migrate(book, session) {
    var changed = false;
    session = session || {};
    var chats = session.chats || {};
    Object.keys(chats).forEach(function (chatId) {
      var chat = chats[chatId] || {};
      Object.keys(chat.byReal || {}).forEach(function (id) {
        if (!book.byReal[id]) {
          book.byReal[id] = chat.byReal[id];
          changed = true;
        }
      });
    });
    var map = session.map || {};
    var types = session.types || {};
    Object.keys(map).forEach(function (token) {
      var value = map[token];
      var type = types[token] || "ID";
      var id = type + "\n" + value;
      if (!book.byReal[id]) {
        book.byReal[id] = { outgoing: token, token: token, type: type, value: value, note: "" };
        changed = true;
      } else if (!book.byReal[id].token) {
        book.byReal[id].token = token;
        changed = true;
      }
    });
    if (changed) rebuildParts(book);
    return changed;
  }

  function exportFile(payload) {
    return JSON.stringify({ format: "roboveil-identity-book", version: 1, iv: payload.iv, data: payload.data });
  }

  function parseFile(text) {
    var body = JSON.parse(text);
    if (!body || body.format !== "roboveil-identity-book" || !body.iv || !body.data) throw new Error("backup");
    return { iv: body.iv, data: body.data };
  }

  function merge(book, incoming) {
    Object.keys(incoming.byReal || {}).forEach(function (id) {
      if (!book.byReal[id]) book.byReal[id] = incoming.byReal[id];
    });
    Object.keys(incoming.counters || {}).forEach(function (label) {
      book.counters[label] = Math.max(book.counters[label] || 0, incoming.counters[label] || 0);
    });
    rebuildParts(book);
  }

  return {
    emptyBook: emptyBook,
    createKey: createKey,
    encrypt: encrypt,
    decrypt: decrypt,
    wrapKey: wrapKey,
    unwrapKey: unwrapKey,
    forget: forget,
    rows: rows,
    migrate: migrate,
    exportFile: exportFile,
    parseFile: parseFile,
    merge: merge,
    rebuildParts: rebuildParts
  };
});

/* composer.js */
/* Composer helpers for chat sites.

ChatGPT's box is #prompt-textarea, a contenteditable ProseMirror node.
Gemini and Claude use contenteditable boxes too. Setting textContent does
not update that editor state. insertText on the current selection does,
because the site listens for beforeinput.

The pure functions at the bottom decide whether a send is safe. They do
not touch the DOM, so the node tests can run them.
*/
(function (root, factory) {
  var api = factory();
  try {
    if (typeof document === "undefined" && typeof module !== "undefined" && module.exports) module.exports = api;
  } catch (err) { /* content scripts keep the global */ }
  root.RoboVeilComposer = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  var SELECTORS = [
    "#prompt-textarea",
    "[data-testid='prompt-textarea']",
    "textarea#prompt-textarea",
    "div.ProseMirror[contenteditable='true']",
    "rich-textarea [contenteditable='true']",
    "[contenteditable='true'][role='textbox']",
    "textarea",
    "div[contenteditable='true']"
  ];

  function norm(text) {
    return String(text || "").replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  }

  function isComposer(el) {
    if (!el || !el.tagName) return false;
    if (el.getAttribute && el.getAttribute("data-roboveil-keep") != null) return false;
    var tag = el.tagName;
    if (tag === "TEXTAREA") return true;
    if (tag === "INPUT") {
      var type = (el.getAttribute("type") || "text").toLowerCase();
      return type === "text" || type === "search" || type === "";
    }
    if (el.getAttribute && el.getAttribute("contenteditable") === "true") return true;
    if (el.id === "prompt-textarea") return true;
    return false;
  }

  function isMailHost(host) {
    host = host || "";
    return /mail\.google\.com$|outlook\.(?:live|office|office365)\.com$/i.test(host);
  }

  function isAiComposer(el) {
    if (!isComposer(el)) return false;
    var host = (typeof location !== "undefined" && location.hostname) || "";
    if (!isMailHost(host)) return true;
    return !!(el.closest && el.closest("[aria-label*='Help me write'], [aria-label*='Gemini'], [aria-label*='Copilot'], [aria-label*='Draft with Copilot'], [data-testid*='copilot'], [data-copilot]"));
  }

  function isAiSendButton(el) {
    if (!el || !el.closest) return false;
    var button = el.closest("button, [role='button'], input[type='submit']");
    if (!button) return false;
    if (button.id === "roboveil-send-anyway" || button.id === "roboveil-keep-blocked" || button.classList.contains("rv-shield")) return false;
    var host = (typeof location !== "undefined" && location.hostname) || "";
    var label = ((button.getAttribute("aria-label") || "") + " " + (button.innerText || button.value || "")).replace(/\s+/g, " ").trim().toLowerCase();
    if (isMailHost(host)) {
      if (label === "send" || label === "send email") return false;
      return /create|generate|draft|insert|replace|gemini|copilot|help me write/.test(label);
    }
    return isSendButton(el);
  }

  function isSendButton(el) {
    if (!el || !el.closest) return false;
    var button = el.closest("button, [role='button'], input[type='submit']");
    if (!button) return false;
    if (button.id === "roboveil-send-anyway" || button.id === "roboveil-keep-blocked") return false;
    var testid = button.getAttribute("data-testid") || "";
    if (testid === "send-button" || testid === "composer-submit-button" || testid.indexOf("send") >= 0) return true;
    if (button.id === "composer-submit-button") return true;
    var label = (button.getAttribute("aria-label") || "").toLowerCase();
    if (label.indexOf("send") >= 0) return true;
    var text = (button.innerText || button.value || "").replace(/\s+/g, " ").trim().toLowerCase();
    return text === "send" || text === "send message";
  }

  function findComposer(doc, target) {
    if (target && target.closest) {
      var own = target.closest("textarea, input, [contenteditable='true'], #prompt-textarea");
      if (isComposer(own) && isSendButton(target) === false) {
        if (own === target || (own.contains && own.contains(target))) return own;
      }
      var form = target.closest("form");
      if (form) {
        var inForm = form.querySelector("#prompt-textarea, textarea, [contenteditable='true']");
        if (isComposer(inForm)) return inForm;
      }
      var scope = target.parentElement;
      for (var depth = 0; depth < 6 && scope; depth++) {
        var near = scope.querySelector("#prompt-textarea, textarea, [contenteditable='true']");
        if (isComposer(near)) return near;
        scope = scope.parentElement;
      }
    }
    var active = doc && doc.activeElement;
    if (isComposer(active)) return active;
    if (!doc || !doc.querySelectorAll) return null;
    for (var i = 0; i < SELECTORS.length; i++) {
      var nodes = doc.querySelectorAll(SELECTORS[i]);
      for (var n = 0; n < nodes.length; n++) {
        if (!isComposer(nodes[n])) continue;
        if (nodes[n].getClientRects && nodes[n].getClientRects().length === 0) continue;
        return nodes[n];
      }
    }
    return null;
  }

  function readComposer(el) {
    if (!el) return "";
    if (el.tagName === "TEXTAREA" || el.tagName === "INPUT") return el.value || "";
    if (typeof el.innerText === "string" && el.innerText) return el.innerText;
    return el.textContent || "";
  }

  function selectComposer(el, doc, view) {
    var sel = view.getSelection && view.getSelection();
    if (!sel || !doc.createRange) return;
    var range = doc.createRange();
    range.selectNodeContents(el);
    sel.removeAllRanges();
    sel.addRange(range);
  }

  function editorInput(el, view, inputType, data) {
    var ev;
    try {
      ev = new view.InputEvent("beforeinput", {
        bubbles: true,
        cancelable: true,
        inputType: inputType,
        data: data == null ? null : data
      });
    } catch (err) {
      return false;
    }
    return el.dispatchEvent(ev) === false;
  }

  function writeComposer(el, text) {
    if (!el) return false;
    var doc = el.ownerDocument;
    var view = (doc && doc.defaultView) || globalThis;
    if (el.tagName === "TEXTAREA" || el.tagName === "INPUT") {
      var proto = el.tagName === "TEXTAREA" ? view.HTMLTextAreaElement : view.HTMLInputElement;
      var desc = proto && Object.getOwnPropertyDescriptor(proto.prototype, "value");
      var previous = el.value;
      if (desc && desc.set) desc.set.call(el, text);
      else el.value = text;
      if (el._valueTracker) el._valueTracker.setValue(previous);
      el.dispatchEvent(new view.Event("input", { bubbles: true }));
      return norm(readComposer(el)) === norm(text);
    }
    try { el.focus(); } catch (err2) { /* ignore */ }
    selectComposer(el, doc, view);
    if (!editorInput(el, view, "deleteContentBackward", null)) {
      try { doc.execCommand("delete", false, null); } catch (err3) { /* ignore */ }
    }
    selectComposer(el, doc, view);
    if (!editorInput(el, view, "insertText", text)) {
      try { doc.execCommand("insertText", false, text); } catch (err4) { /* ignore */ }
    }
    if (norm(readComposer(el)) !== norm(text)) {
      selectComposer(el, doc, view);
      if (!editorInput(el, view, "insertFromPaste", text)) {
        try { doc.execCommand("insertText", false, text); } catch (err5) { /* ignore */ }
      }
    }
    return norm(readComposer(el)) === norm(text);
  }

  function shieldHostOk(el) {
    var node = el;
    while (node && node.nodeType === 1) {
      var id = node.id || "";
      if (id === "roboveil-root" || id === "roboveil-card" || id === "roboveil-badge" || id === "send" || id === "screen" || id === "morph" || id === "moment") return false;
      var cls = typeof node.className === "string" ? node.className : "";
      if (/(?:^|\s)(?:rv-chip|rv-shield|send)(?:\s|$)/.test(cls)) return false;
      if (node.getAttribute && node.getAttribute("data-roboveil-keep") != null) return false;
      node = node.parentElement;
    }
    return !!(el && el.nodeType === 1);
  }

  function shieldPosition(rect, blockers, size) {
    rect = rect || {};
    size = size || 32;
    var pad = 6;
    var spots = [
      { top: rect.bottom - size - pad, left: rect.right - size - pad },
      { top: rect.bottom - size - pad, left: rect.left + pad }
    ];
    function inside(spot) {
      return spot.top >= rect.top && spot.left >= rect.left && spot.top + size <= rect.bottom && spot.left + size <= rect.right;
    }
    function hits(spot, block) {
      var right = spot.left + size;
      var bottom = spot.top + size;
      return spot.left < block.right && block.left < right && spot.top < block.bottom && block.top < bottom;
    }
    for (var i = 0; i < spots.length; i++) {
      if (!inside(spots[i])) continue;
      var blocked = false;
      var list = blockers || [];
      for (var k = 0; k < list.length; k++) {
        if (list[k] && hits(spots[i], list[k])) blocked = true;
      }
      if (!blocked) return { top: Math.round(spots[i].top), left: Math.round(spots[i].left) };
    }
    return null;
  }

  function containsRaw(text, pairs) {
    var hay = norm(text);
    var list = pairs || [];
    for (var i = 0; i < list.length; i++) {
      var value = list[i] && list[i].value;
      var folded = norm(value);
      if (folded && folded.length >= 2 && hay.indexOf(folded) >= 0) return true;
    }
    return false;
  }

  function keptFingerprint(record) {
    var items = ((record && record.items) || []).map(function (item) {
      return (item.placeholder || "") + "\n" + (item.value || "");
    }).sort();
    return items.join("\n") + "\n" + (record && record.blocked ? "blocked" : "ok");
  }

  function itemKey(record) {
    return ((record && record.items) || []).map(function (item) { return item.placeholder || ""; }).filter(Boolean).sort().join("|");
  }

  function collapseKept(sends, record) {
    var list = (sends || []).slice();
    var key = itemKey(record);
    if (record && record.verified && key) {
      list = list.filter(function (row) { return !(row.blocked && itemKey(row) === key); });
    }
    if (record && record.blocked && key && list.some(function (row) { return row.verified && itemKey(row) === key; })) {
      return list.slice(0, 5);
    }
    if (list[0] && list[0].blocked && record && record.blocked && keptFingerprint(list[0]) === keptFingerprint(record)) {
      var first = Object.assign({}, list[0]);
      first.repeat = (first.repeat || 1) + 1;
      list[0] = first;
      return list;
    }
    var next = Object.assign({ repeat: 1 }, record || {});
    list.unshift(next);
    return list.slice(0, 5);
  }

  function scrubBody(body, pairs) {
    var next = String(body || "");
    var list = (pairs || []).slice().sort(function (a, b) {
      return String((b && b.value) || "").length - String((a && a.value) || "").length;
    });
    for (var i = 0; i < list.length; i++) {
      var value = list[i] && list[i].value;
      var token = list[i] && list[i].token;
      if (!value || value.length < 2 || !token || value === token) continue;
      if (next.indexOf(value) >= 0) next = next.split(value).join(token);
      try {
        var escaped = JSON.stringify(value).slice(1, -1);
        if (escaped && escaped !== value && next.indexOf(escaped) >= 0) next = next.split(escaped).join(token);
      } catch (err) { /* ignore */ }
    }
    return next;
  }

  function foldText(text) {
    return norm(String(text || "")
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201c\u201d]/g, "\"")
      .replace(/[`*#>]/g, ""));
  }

  function tagIds(text) {
    var out = [];
    var re = /([A-Za-z][A-Za-z0-9]*)_(\d+)/g;
    var match;
    while ((match = re.exec(String(text || "")))) out.push((match[1] + "_" + match[2]).toLowerCase());
    return out;
  }

  function tagsSettled(readback, redacted) {
    var want = tagIds(redacted);
    var hay = foldText(readback).toLowerCase();
    if (!want.length) return foldText(readback) === foldText(redacted);
    for (var i = 0; i < want.length; i++) {
      if (hay.indexOf(want[i]) < 0) return false;
    }
    return true;
  }

  function decideComposerSend(input) {
    input = input || {};
    if (!input.enabled) return { action: "allow", reason: "off", verified: false, count: 0 };
    if (!input.ok) return { action: "block", reason: "redaction did not finish", verified: false, count: 0 };
    if (!norm(input.original)) return { action: "allow", reason: "empty", verified: true, count: 0 };
    var pairs = input.pairs || [];
    var count = typeof input.count === "number" ? input.count : pairs.length;
    if (!pairs.length && norm(input.redacted) === norm(input.original)) {
      return { action: "allow", reason: "nothing to redact", verified: true, count: 0 };
    }
    if (!pairs.length) return { action: "block", reason: "redaction changed the text but returned no placeholders", verified: false, count: count };
    if (typeof input.readback !== "string") {
      return { action: "block", reason: "the text box could not be read back", verified: false, count: count };
    }
    if (containsRaw(input.readback, pairs)) {
      return { action: "block", reason: "the text box still has the original details", verified: false, count: count };
    }
    if (!tagsSettled(input.readback, input.redacted)) {
      return { action: "block", reason: "the text box did not take the placeholders", verified: false, count: count };
    }
    return { action: "allow", reason: "verified", verified: true, count: count, where: "composer" };
  }

  function decideNetwork(input) {
    input = input || {};
    if (input.networkBypass) return { action: "allow", reason: "send anyway" };
    var method = String(input.method || "GET").toUpperCase();
    if (method === "GET" || method === "HEAD" || method === "OPTIONS") return { action: "allow", reason: "no body" };
    var pairs = input.pairs || [];
    var age = typeof input.ageMs === "number" ? input.ageMs : 99999;
    var pending = Boolean(input.pending) || pairs.length > 0;
    if (!input.readable) {
      if (input.composerVerified && age >= 0 && age < 8000) {
        return { action: "allow", reason: "composer verified", where: "composer" };
      }
      if (pending) return { action: "block", reason: "request body was not readable" };
      return { action: "allow", reason: "no pending redaction" };
    }
    var scrubbed = scrubBody(input.body, pairs);
    if (containsRaw(scrubbed, pairs)) {
      return { action: "block", reason: "request still contains the original details", body: scrubbed };
    }
    return {
      action: "allow",
      reason: scrubbed === String(input.body || "") ? "request clean" : "request rewritten",
      body: scrubbed,
      changed: scrubbed !== String(input.body || ""),
      where: "request"
    };
  }

  function buildKeptRecord(input) {
    input = input || {};
    var items = (input.items || []).map(function (item) {
      return {
        placeholder: item.placeholder,
        entityType: item.entityType || "ID",
        value: item.value
      };
    });
    var outgoing = String(input.outgoing || "");
    var valuesPresent = false;
    var placeholdersOk = items.length > 0;
    var folded = foldText(outgoing).toLowerCase();
    for (var i = 0; i < items.length; i++) {
      if (items[i].value && items[i].value.length >= 2 && outgoing.indexOf(items[i].value) >= 0) valuesPresent = true;
      var id = tagIds(items[i].placeholder);
      if (!id.length || folded.indexOf(id[0]) < 0) placeholdersOk = false;
    }
    if (!items.length) {
      return { id: input.id || "", verified: false, blocked: false, outgoing: String(input.outgoing || ""), items: [] };
    }
    var verified = !input.blocked && placeholdersOk && !valuesPresent && input.confirmed !== false;
    return {
      id: input.id || "",
      verified: verified,
      blocked: !verified,
      outgoing: verified ? outgoing : "",
      items: items,
      reason: input.reason || ""
    };
  }

  function clampPlace(place, view) {
    place = place || {};
    var width = view && view.width ? view.width : 0;
    var height = view && view.height ? view.height : 0;
    var docked = place.docked === true;
    if (typeof place.x !== "number" || typeof place.y !== "number" || width < 64 || height < 64) {
      return { x: null, y: null, docked: docked };
    }
    var x = place.x;
    var y = place.y;
    var maxX = Math.max(0, width - 48);
    var maxY = Math.max(0, height - 24);
    if (x < 0 || y < 0 || x > maxX || y > maxY) {
      x = Math.max(8, Math.min(x, Math.max(8, width - 200)));
      y = Math.max(8, Math.min(y, Math.max(8, height - 48)));
    }
    return {
      x: Math.round(Math.max(0, Math.min(x, maxX))),
      y: Math.round(Math.max(0, Math.min(y, maxY))),
      docked: docked
    };
  }

  function clampPanel(box, view) {
    box = box || {};
    var width = view && view.width ? view.width : 1280;
    var height = view && view.height ? view.height : 800;
    var maxW = Math.max(280, Math.min(760, width - 16));
    var maxH = Math.max(280, Math.min(height - 24, 980));
    var w = typeof box.w === "number" ? box.w : 420;
    var h = typeof box.h === "number" ? box.h : 560;
    var font = typeof box.font === "number" ? box.font : 14;
    return {
      w: Math.round(Math.max(280, Math.min(maxW, w))),
      h: Math.round(Math.max(280, Math.min(maxH, h))),
      font: Math.round(Math.max(12, Math.min(20, font)))
    };
  }

  function bridgeEventFromSend(record, host, mode) {
    var counts = {};
    ((record && record.items) || []).forEach(function (item) {
      var key = item.entityType || "ID";
      if (!/^[A-Z][A-Z0-9_]{0,31}$/.test(key)) return;
      counts[key] = (counts[key] || 0) + 1;
    });
    return { counts: counts, host: host || "", mode: "core" };
  }

  return {
    norm: norm,
    isComposer: isComposer,
    isMailHost: isMailHost,
    isAiComposer: isAiComposer,
    isAiSendButton: isAiSendButton,
    isSendButton: isSendButton,
    findComposer: findComposer,
    readComposer: readComposer,
    writeComposer: writeComposer,
    containsRaw: containsRaw,
    shieldHostOk: shieldHostOk,
    shieldPosition: shieldPosition,
    tagsSettled: tagsSettled,
    clampPlace: clampPlace,
    clampPanel: clampPanel,
    collapseKept: collapseKept,
    scrubBody: scrubBody,
    decideComposerSend: decideComposerSend,
    decideNetwork: decideNetwork,
    buildKeptRecord: buildKeptRecord,
    bridgeEventFromSend: bridgeEventFromSend
  };
});

/* widget.js */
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

/* content.js */
/* Isolated world: widget, demo showcase, and the bridge the page hook calls.
   Real values stay in this world and in session storage. They are not posted
   back to the page except as the redacted string. */

(function () {
  var path = location.pathname || "";
  var DEMO = document.documentElement.dataset.roboveilDemo === "1"
    || /\/demo\/?$/.test(path)
    || /(?:^|\/)test_page\.html$/.test(path)
    || /(?:^|\/)chatgpt_thread\.html$/.test(path);
  var HARNESS = document.documentElement.dataset.roboveilComposer === "1";
  var CHAT = /^(?:[\w-]+\.)*(?:chatgpt\.com|chat\.openai\.com|claude\.ai|gemini\.google\.com)$/i.test(location.hostname);
  var MAIL = RoboVeilComposer.isMailHost(location.hostname);
  if (!DEMO && !CHAT && !HARNESS && !MAIL) return;

  var swap = true;
  var copyReal = true;
  var shieldOn = true;
  var lastMap = {};
  var lastJob = null;
  var lastOriginal = "";
  var widget = null;
  var TOKEN = /\[[A-Z][A-Z0-9]*_\d+\]/;

  var rvLogged = false;
  function rvLog(err) {
    if (rvLogged) return;
    rvLogged = true;
    try { console.error("[RoboVeil]", err && err.message ? err.message : err); } catch (e) {}
  }

  function onReady(fn) {
    function go() {
      if (!document.body) {
        var wait = new MutationObserver(function () {
          if (!document.body) return;
          wait.disconnect();
          go();
        });
        if (document.documentElement) wait.observe(document.documentElement, { childList: true });
        return;
      }
      try { fn(); } catch (err) { rvLog(err); }
    }
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", go);
    else go();
  }

  function pairsFrom(items) {
    return (items || []).map(function (item) {
      return { value: item.value, token: item.placeholder };
    });
  }

  function chatKey() {
    return location.hostname + location.pathname;
  }

  function refresh() {
    RoboVeilApi.sendMessage({ type: "status", chat: chatKey() }).then(function (status) {
      if (!status) return;
      swap = status.swap !== false;
      copyReal = status.copyReal !== false;
      lastMap = {};
      if (status.positions && status.positions[location.host]) status.place = status.positions[location.host];
      shieldOn = status.enabled !== false;
      if (status.screenMap) lastMap = status.screenMap;
      if (widget) widget.render(status);
      scheduleShields(shieldOn);
      redrawScreen();
    });
    RoboVeilApi.sendMessage({ type: "getMap", chat: chatKey() }).then(function (res) {
      if (res && res.map) {
        lastMap = res.map;
        redrawScreen();
      }
    });
  }

  function record(job, confirmed, reason) {
    var record = {
      confirmed: confirmed,
      blocked: !confirmed,
      outgoing: confirmed ? job.redacted : "",
      items: job.items || [],
      reason: reason || ""
    };
    return RoboVeilApi.sendMessage({ type: "recordKept", record: record }).then(refresh);
  }

  var prepared = null;
  var masked = [];
  var prepSeq = 0;
  var applying = false;
  var warmTimer = 0;

  function warm(text) {
    var seq = ++prepSeq;
    RoboVeilApi.sendMessage({ type: "redact", texts: [text || ""], host: location.host, chat: chatKey() }).then(function (res) {
      if (seq !== prepSeq || !res || !res.ok) return;
      var result = (res.results && res.results[0]) || { redacted: text || "", items: [], added: 0 };
      var same = prepared && RoboVeilComposer.norm(text) === RoboVeilComposer.norm(prepared.redacted);
      var source = same ? prepared.source : (text || "");
      prepared = {
        text: text || "",
        source: source,
        redacted: result.redacted,
        items: same ? prepared.items : (result.items || []),
        added: result.added || (result.items || []).length,
        enabled: res.enabled !== false
      };
      lastJob = { original: prepared.text, redacted: prepared.redacted, items: prepared.items };
      if (res.screenMap || res.map) lastMap = res.screenMap || res.map;
      (prepared.items || []).forEach(function (item) {
        var value = item.value || "";
        var tag = item.outgoing || item.placeholder || "";
        if (value.length < 4 || !tag) return;
        if (!masked.some(function (row) { return row.value === value; })) masked.push({ value: value, tag: tag });
      });
      document.documentElement.setAttribute("data-rv-prepared", "1");
      var el = RoboVeilComposer.findComposer(document, document.activeElement);
      if (!el || RoboVeilComposer.norm(RoboVeilComposer.readComposer(el)) !== RoboVeilComposer.norm(prepared.text)) return;
      if (!(prepared.added || (prepared.items || []).length) || prepared.enabled === false) return;
      el.setAttribute("data-rv-out", prepared.redacted);
      document.dispatchEvent(new CustomEvent("roboveil-apply"));
    });
  }

  document.addEventListener("input", function (ev) {
    if (applying) return;
    var composer = RoboVeilComposer.findComposer(document, ev.target);
    if (!composer || !RoboVeilComposer.isAiComposer(composer)) return;
    var text = RoboVeilComposer.readComposer(composer);
    if (prepared && RoboVeilComposer.norm(text) === RoboVeilComposer.norm(prepared.redacted)) return;
    document.documentElement.setAttribute("data-rv-prepared", "0");
    clearTimeout(warmTimer);
    warmTimer = setTimeout(function () { warm(text); }, 80);
  }, true);

  document.addEventListener("roboveil-prepare", function () {
    var el = document.querySelector("[data-rv-ask='1']");
    if (!el) return;
    var text = RoboVeilComposer.readComposer(el);
    if (prepared && RoboVeilComposer.norm(prepared.redacted) === RoboVeilComposer.norm(text)) {
      el.setAttribute("data-rv-decision", "allow");
      return;
    }
    if (!prepared || RoboVeilComposer.norm(prepared.text) !== RoboVeilComposer.norm(text)) {
      el.setAttribute("data-rv-decision", "block");
      return;
    }
    if (prepared.enabled === false || !(prepared.added || (prepared.items || []).length)) {
      el.setAttribute("data-rv-decision", "allow");
      return;
    }
    el.setAttribute("data-rv-out", prepared.redacted);
    el.setAttribute("data-rv-decision", "allow");
  });

  document.addEventListener("roboveil-sent", function () {
    if (!prepared || !(prepared.items || []).length) return;
    (prepared.items || []).forEach(function (item) {
      var value = item.value || "";
      var tag = item.outgoing || item.placeholder || "";
      if (value.length < 4 || !tag) return;
      if (!masked.some(function (row) { return row.value === value; })) masked.push({ value: value, tag: tag });
    });
    record(prepared, true, "verified");
  });

  window.addEventListener("message", function (ev) {
    if (ev.source !== window || !ev.data || ev.data.source !== "roboveil-page") return;
    var data = ev.data;
    function reply(payload) {
      var msg = { source: "roboveil-content", id: data.id, ok: true };
      Object.keys(payload || {}).forEach(function (key) { msg[key] = payload[key]; });
      window.postMessage(msg, "*");
    }
    if (data.kind === "protect") {
      RoboVeilApi.sendMessage({ type: "redact", texts: [data.text || ""], host: location.host, chat: chatKey() }).then(function (res) {
        if (!res || !res.ok) {
          window.postMessage({ source: "roboveil-content", id: data.id, ok: false, error: "redact failed" }, "*");
          return;
        }
        var result = (res.results && res.results[0]) || { redacted: data.text || "", items: [], added: 0 };
        lastJob = { original: data.text || "", redacted: result.redacted, items: result.items || [] };
        lastMap = res.screenMap || res.map || lastMap;
        reply({
          enabled: res.enabled !== false,
          redacted: result.redacted,
          count: result.added || (result.items || []).length
        });
        if (widget) widget.render(res);
      });
      return;
    }
    if (data.kind === "confirm") {
      var job = lastJob || { original: "", redacted: data.redacted || "", items: [] };
      var decision = RoboVeilComposer.decideComposerSend({
        enabled: true,
        ok: true,
        original: job.original,
        redacted: data.redacted || job.redacted,
        readback: data.readback,
        pairs: pairsFrom(job.items),
        count: (job.items || []).length
      });
      var allow = decision.action === "allow" && decision.verified !== false;
      if ((job.items || []).length) record(job, allow && decision.verified, decision.reason);
      else if (!allow) record(job, false, decision.reason);
      reply({ allow: allow });
      return;
    }
    if (data.kind === "scrub") {
      var pairs = pairsFrom(lastJob && lastJob.items);
      var next = RoboVeilComposer.scrubBody(data.body || "", pairs);
      reply({ body: next, block: RoboVeilComposer.containsRaw(next, pairs) });
      return;
    }
    if (data.kind === "note") {
      if (lastJob) record(lastJob, false);
      reply({});
      return;
    }
    if (data.kind === "copy-rewrite") {
      if (!copyReal) {
        reply({ ok: true, wrote: false });
        return;
      }
      var rewritten = RoboVeilRedact.rewriteClipboard(data.text || "", data.html || "", lastMap);
      putClipboard(rewritten.plain);
      if (rewritten.unresolved.length) showToast("Some details in the copy could not be restored. They are still marked.");
      reply({ ok: true, wrote: true });
    }
  });

  function chipColor(token) {
    var label = String(token || "").replace(/[\[\]]/g, "").split("_")[0];
    if (label === "Person" || label === "NAME") return ["#1e3a8a", "#dbeafe"];
    if (label === "Email" || label === "EMAIL") return ["#5b21b6", "#ede9fe"];
    if (label === "Phone" || label === "PHONE") return ["#92400e", "#fef3c7"];
    if (label === "Address" || label === "ADDRESS" || label === "Place") return ["#065f46", "#d1fae5"];
    if (label === "Secret" || label === "SSN" || label === "Card" || label === "CVV" || label === "SECRET") return ["#ffffff", "#9f1239"];
    return ["#9f1239", "#ffe4e6"];
  }

  function skipNode(node) {
    var parent = node.parentElement;
    if (!parent) return true;
    if (parent.closest("[data-roboveil-keep], textarea, input, #prompt-textarea, #mobile-composer-prompt, #prompt, #roboveil-root, button.rv-chip, .rv-overlay")) return true;
    var editable = parent.closest("[contenteditable='true']");
    if (!editable) return false;
    if (editable.id === "prompt-textarea" || editable.id === "mobile-composer-prompt" || editable.id === "prompt") return true;
    if (editable.getAttribute("data-testid") === "prompt-textarea") return true;
    return false;
  }

  function escapeRe(text) {
    return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  var missing = [];
  var shownChips = Object.create(null);

  function chipId(hit) {
    return hit.token || hit.chip || "";
  }

  function chipReal(hit) {
    var value = String(hit.real || "");
    if (!value || value.charAt(0) !== "[") return value;
    var id = chipId(hit);
    var keys = Object.keys(lastMap || {});
    for (var i = 0; i < keys.length; i++) {
      var other = String(lastMap[keys[i]] || "");
      if (!other || other.charAt(0) === "[") continue;
      if (keys[i] === id || (id && keys[i].indexOf(id) === 0)) return other;
    }
    return value;
  }

  function makeChip(hit) {
    var btn = document.createElement("button");
    var id = chipId(hit);
    btn.type = "button";
    btn.className = "rv-chip";
    btn._rvId = id;
    btn._rvToken = hit.chip;
    btn._rvValue = chipReal(hit);
    btn._rvShown = !!(id && shownChips[id]);
    btn.textContent = btn._rvShown ? btn._rvValue : btn._rvToken;
    var colors = chipColor(hit.token || hit.chip);
    btn.style.cssText = "display:inline-flex;align-items:center;margin:0 2px;padding:1px 8px;border:0;border-radius:999px;font:700 14px/1.3 Segoe UI,Helvetica,sans-serif;cursor:pointer;vertical-align:baseline;color:" + colors[0] + ";background:" + colors[1] + ";transition:transform .2s ease, filter .2s ease;";
    btn.addEventListener("click", function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      btn._rvShown = !btn._rvShown;
      if (btn._rvId) {
        if (btn._rvShown) shownChips[btn._rvId] = 1;
        else delete shownChips[btn._rvId];
      }
      btn.textContent = btn._rvShown ? btn._rvValue : btn._rvToken;
    });
    return btn;
  }

  function collectHits(text) {
    var found = [];
    function overlaps(start, end) {
      return found.some(function (hit) { return start < hit.end && hit.start < end; });
    }
    RoboVeilRedact.placeholderHits(text).forEach(function (hit) {
      var key = RoboVeilRedact.lookupToken(lastMap, hit.label, hit.num);
      if (!key) {
        if (missing.indexOf(hit.token) < 0) missing.push(hit.token);
        return;
      }
      found.push({ start: hit.start, end: hit.end, chip: hit.raw || hit.token, real: lastMap[key], token: hit.token });
    });
    var keys = Object.keys(lastMap).filter(function (key) {
      return key && key.charAt(0) !== "[" && String(lastMap[key] || "").length >= 2;
    }).sort(function (a, b) { return b.length - a.length; });
    keys.forEach(function (key) {
      var re = new RegExp("\\b" + escapeRe(key) + "\\b", "gi");
      var match;
      while ((match = re.exec(text))) {
        if (overlaps(match.index, match.index + match[0].length)) continue;
        found.push({
          start: match.index,
          end: match.index + match[0].length,
          chip: match[0],
          real: RoboVeilRedact.matchCase(match[0], lastMap[key])
        });
      }
    });
    if (!swap) {
      var reals = keys.map(function (key) {
        return { outgoing: key, real: String(lastMap[key]) };
      }).sort(function (a, b) { return b.real.length - a.real.length; });
      reals.forEach(function (pair) {
        var re = new RegExp("\\b" + escapeRe(pair.real) + "\\b", "gi");
        var match;
        while ((match = re.exec(text))) {
          if (overlaps(match.index, match.index + match[0].length)) continue;
          found.push({
            start: match.index,
            end: match.index + match[0].length,
            chip: RoboVeilRedact.matchCase(match[0], pair.outgoing),
            real: match[0]
          });
        }
      });
    }
    found.sort(function (a, b) { return a.start - b.start; });
    return found;
  }

  function paintNode(textNode) {
    if (!textNode || textNode.nodeType !== 3 || skipNode(textNode)) return;
    var known = collectHits(textNode.nodeValue);
    if (!known.length) return;
    var text = textNode.nodeValue;
    var frag = document.createDocumentFragment();
    var cursor = 0;
    known.forEach(function (hit) {
      if (hit.start > cursor) frag.appendChild(document.createTextNode(text.slice(cursor, hit.start)));
      if (swap) {
        frag.appendChild(document.createTextNode(chipReal(hit)));
      } else {
        frag.appendChild(makeChip(hit));
      }
      cursor = hit.end;
    });
    if (cursor < text.length) frag.appendChild(document.createTextNode(text.slice(cursor)));
    if (textNode.parentNode) textNode.parentNode.replaceChild(frag, textNode);
  }

  function maskEcho() {
    if (!document.body || swap) return;
    var source = prepared && prepared.source;
    if (!prepared || !source || source === prepared.redacted) {
      source = "";
    }
    var want = source ? RoboVeilComposer.norm(source) : "";
    var best = null;
    document.querySelectorAll("p, li, div, span").forEach(function (el) {
      if (!el.closest || el.closest("textarea, input, #prompt-textarea, #roboveil-root, [data-roboveil-keep], [contenteditable='true']")) return;
      if (!want || RoboVeilComposer.norm(el.innerText || "") !== want) return;
      best = el;
    });
    if (best && !(best.querySelector && best.querySelector("button.rv-chip"))) best.textContent = prepared.redacted;
    masked.forEach(function (item) {
      var value = item.value || "";
      var tag = item.tag || "";
      if (value.length < 4 || !tag) return;
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      var found = [];
      var node;
      while ((node = walker.nextNode())) {
        if (!node.nodeValue || node.nodeValue.indexOf(value) < 0) continue;
        var el = node.parentElement;
        if (!el || !el.closest || el.closest("textarea, input, #prompt-textarea, #mobile-composer-prompt, #prompt, #roboveil-root, button.rv-chip, [data-roboveil-keep], [contenteditable='true']")) continue;
        found.push(node);
      }
      found.forEach(function (node) {
        node.nodeValue = node.nodeValue.split(value).join(tag);
      });
    });
  }

  function fillElement(el, text, hits) {
    var frag = document.createDocumentFragment();
    var cursor = 0;
    hits.forEach(function (hit) {
      if (hit.start < cursor) return;
      if (hit.start > cursor) frag.appendChild(document.createTextNode(text.slice(cursor, hit.start)));
      if (swap) {
        frag.appendChild(document.createTextNode(chipReal(hit)));
      } else {
        frag.appendChild(makeChip(hit));
      }
      cursor = hit.end;
    });
    if (cursor < text.length) frag.appendChild(document.createTextNode(text.slice(cursor)));
    el.textContent = "";
    el.appendChild(frag);
  }

  function wholeTags(text) {
    return String(text || "").match(/\[[A-Za-z][A-Za-z0-9]*_\d+(?::[^\]]*)?\]|\b[A-Za-z][A-Za-z0-9]*_\d+\b(?::\s*[^\[\]\n.]{1,40})?/g) || [];
  }

  function decorateRoot(root) {
    if (!root || !lastMap) return;
    var leaves = [root].concat(Array.prototype.slice.call(root.querySelectorAll("p, li, span, div, strong, em, td, h1, h2, h3, h4")));
    var targets = [];
    leaves.forEach(function (el) {
      if (!el || el.closest("[data-roboveil-keep], #prompt, #prompt-textarea, #mobile-composer-prompt, #roboveil-root, button.rv-chip, .rv-overlay")) return;
      if (!swap && el.querySelector && el.querySelector("button.rv-chip")) {
        var pendingText = RoboVeilRedact.maskValues(el.textContent || "", lastMap);
        var pendingTags = wholeTags(pendingText);
        if (el.querySelectorAll("button.rv-chip").length >= pendingTags.length) return;
      }
      var text = swap ? (el.textContent || "") : RoboVeilRedact.maskValues(el.textContent || "", lastMap);
      var tags = wholeTags(text);
      if (!tags.length) return;
      var kids = el.querySelectorAll ? el.querySelectorAll("p, li, span, div, strong, em, td") : [];
      for (var i = 0; i < kids.length; i++) {
        var childText = swap ? (kids[i].textContent || "") : RoboVeilRedact.maskValues(kids[i].textContent || "", lastMap);
        if (tags.some(function (tag) { return childText.indexOf(tag) >= 0; })) return;
      }
      targets.push(el);
    });
    targets.forEach(function (el) {
      var text = swap ? (el.textContent || "") : RoboVeilRedact.maskValues(el.textContent || "", lastMap);
      var hits = collectHits(text);
      if (!hits.length) return;
      fillElement(el, text, hits);
    });
  }

  function collectDeep(sel, root, out) {
    if (!root || !root.querySelectorAll) return;
    root.querySelectorAll(sel).forEach(function (node) { out.push(node); });
    root.querySelectorAll("*").forEach(function (node) {
      if (node.shadowRoot) collectDeep(sel, node.shadowRoot, out);
    });
  }

  function messageRoots() {
    var sel = "[data-message-author-role], [data-testid='conversation-turn'], [data-testid*='conversation-turn'], .markdown, #screen, [data-message-id]";
    var nodes = [];
    collectDeep(sel, document, nodes);
    var roots = nodes.filter(function (node) {
      return !nodes.some(function (other) { return other !== node && other.contains(node); });
    });
    if (!roots.length) {
      var main = document.querySelector("main") || document.querySelector("[role='main']") || document.body;
      if (main) roots.push(main);
    }
    return roots;
  }

  function showToast(text) {
    var old = document.getElementById("roboveil-toast");
    if (old) old.remove();
    var toast = document.createElement("div");
    toast.id = "roboveil-toast";
    toast.setAttribute("data-roboveil-keep", "1");
    toast.textContent = text;
    toast.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483647;max-width:420px;padding:10px 14px;border-radius:12px;background:#9f1239;color:#fff;font:600 14px/1.4 Segoe UI,Helvetica,sans-serif;box-shadow:0 10px 24px rgba(0,0,0,.2);";
    document.documentElement.appendChild(toast);
    setTimeout(function () { if (toast.parentNode) toast.remove(); }, 4200);
  }

  function putClipboard(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("data-roboveil-keep", "1");
    area.style.cssText = "position:fixed;left:-9999px;top:0;";
    document.body.appendChild(area);
    area.focus();
    area.select();
    try { document.execCommand("copy"); } catch (err) { /* the button click still tried */ }
    area.remove();
  }

  function selectionInMessage(sel) {
    if (!sel || sel.isCollapsed || !sel.rangeCount) return false;
    var node = sel.anchorNode;
    var el = node && node.nodeType === 1 ? node : node && node.parentElement;
    if (!el || !el.closest) return false;
    if (el.closest("#prompt, #prompt-textarea, #paste-box, #roboveil-root, #roboveil-toast")) return false;
    return !!el.closest("[data-message-author-role], #screen, #reply-wire, .markdown");
  }

  function attachCopyButtons() {
    document.querySelectorAll("[data-message-author-role='assistant']").forEach(function (node) {
      if (node.querySelector(":scope > .rv-copy")) return;
      if (node.closest("#prompt, #prompt-textarea, #roboveil-root")) return;
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "rv-copy";
      btn.textContent = "Copy with real details";
      btn.style.cssText = "display:inline-block;margin:8px 0 0;border:0;border-radius:999px;padding:4px 10px;background:#0c1424;color:#fff;font:700 12px/1.2 Segoe UI,Helvetica,sans-serif;cursor:pointer;";
      btn.addEventListener("click", function (ev) {
        ev.preventDefault();
        ev.stopPropagation();
        var plain = (node.innerText || "").replace("Copy with real details", "").trim();
        var rewritten = RoboVeilRedact.rewriteClipboard(plain, "", copyReal ? lastMap : null);
        putClipboard(copyReal ? rewritten.plain : plain);
        if (copyReal && rewritten.unresolved.length) showToast("Some details in the copy could not be restored. They are still marked.");
      });
      node.appendChild(btn);
    });
  }

  var lastStat = { found: 0, swapped: 0, missing: 0 };

  function redrawScreen() {
    if (!lastMap) return;
    missing = [];
    var roots = messageRoots();
    var plain = roots.map(function (node) { return node.innerText || ""; }).join("\n");
    var counted = RoboVeilRedact.maskValues(plain, lastMap);
    var hits = RoboVeilRedact.placeholderHits(counted);
    var seen = {};
    var found = 0;
    var swapped = 0;
    hits.forEach(function (hit) {
      if (seen[hit.token]) return;
      seen[hit.token] = 1;
      found += 1;
      if (RoboVeilRedact.lookupToken(lastMap, hit.label, hit.num)) swapped += 1;
    });
    roots.forEach(decorateRoot);
    lastStat = { found: Math.max(found, swapped + missing.length), swapped: swapped, missing: missing.length };
    attachCopyButtons();
    if (widget && widget.setSwapStat) widget.setSwapStat(lastStat);
    if (widget && widget.setMissing) widget.setMissing(missing);
  }

  document.addEventListener("copy", function (ev) {
    if (!copyReal) return;
    if (!selectionInMessage(window.getSelection())) return;
    var plain = window.getSelection().toString();
    if (!plain) return;
    var rewritten = RoboVeilRedact.rewriteClipboard(plain, "", lastMap);
    ev.preventDefault();
    if (ev.clipboardData) {
      ev.clipboardData.setData("text/plain", rewritten.plain);
      ev.clipboardData.setData("text/html", rewritten.html);
    }
    if (rewritten.unresolved.length) showToast("Some details in the copy could not be restored. They are still marked.");
  }, true);

  function flipAll(show) {
    document.querySelectorAll("button.rv-chip").forEach(function (btn) {
      var next = show == null ? !btn._rvShown : Boolean(show);
      btn._rvShown = next;
      if (btn._rvId) {
        if (next) shownChips[btn._rvId] = 1;
        else delete shownChips[btn._rvId];
      }
      btn.textContent = next ? btn._rvValue : btn._rvToken;
    });
  }

  if (CHAT || HARNESS || MAIL || DEMO) {
    var painting = false;
    var pending = false;
    var swapTimer = 0;
    var seenShadows = typeof WeakSet === "function" ? new WeakSet() : null;
    function watchShadows(root) {
      if (!root || !root.querySelectorAll || !observer) return;
      root.querySelectorAll("*").forEach(function (node) {
        var sr = node.shadowRoot;
        if (!sr || (seenShadows && seenShadows.has(sr))) return;
        if (seenShadows) seenShadows.add(sr);
        observer.observe(sr, { subtree: true, childList: true, characterData: true });
        watchShadows(sr);
      });
    }
    function runSwap() {
      if (painting) {
        pending = true;
        return;
      }
      painting = true;
      pending = false;
      try {
        watchShadows(document);
        if (!swap) maskEcho();
        redrawScreen();
      } finally {
        painting = false;
        if (pending) {
          pending = false;
          setTimeout(runSwap, 30);
        }
      }
    }
    function scheduleSwap() {
      clearTimeout(swapTimer);
      swapTimer = setTimeout(runSwap, 40);
    }
    var observer = new MutationObserver(function () { scheduleSwap(); });
    onReady(function () {
      var root = document.documentElement || document.body;
      if (root) observer.observe(root, { subtree: true, childList: true, characterData: true });
      watchShadows(document);
      scheduleSwap();
    });
    window.addEventListener("popstate", function () { refresh(); scheduleSwap(); });
    var pushState = history.pushState;
    if (pushState) {
      history.pushState = function () {
        var out = pushState.apply(this, arguments);
        refresh();
        scheduleSwap();
        return out;
      };
    }
  }

  function chipClass(type) {
    return RoboVeilWidget.chipClass(type);
  }

  function splitParts(original, items) {
    var marks = [];
    (items || []).forEach(function (item) {
      if (!item.value) return;
      var at = original.indexOf(item.value);
      if (at >= 0) marks.push({ start: at, end: at + item.value.length, item: item });
    });
    marks.sort(function (a, b) { return a.start - b.start; });
    var parts = [];
    var cursor = 0;
    marks.forEach(function (mark) {
      if (mark.start < cursor) return;
      if (mark.start > cursor) parts.push({ text: original.slice(cursor, mark.start) });
      parts.push({ item: mark.item });
      cursor = mark.end;
    });
    if (cursor < original.length) parts.push({ text: original.slice(cursor) });
    return parts;
  }

  function animateMorph(original, items) {
    var host = document.getElementById("morph");
    var moment = document.getElementById("moment");
    if (!host) return;
    host.textContent = "";
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    splitParts(original, items).forEach(function (part, index) {
      if (!part.item) {
        host.appendChild(document.createTextNode(part.text));
        return;
      }
      var chip = document.createElement("span");
      chip.className = "ent " + chipClass(part.item.entityType);
      var real = document.createElement("span");
      real.className = "face real";
      real.textContent = part.item.value;
      var hold = document.createElement("span");
      hold.className = "face hold";
      hold.textContent = part.item.outgoing || part.item.placeholder;
      chip.appendChild(real);
      chip.appendChild(hold);
      host.appendChild(chip);
      var go = function () { chip.classList.add("go"); };
      if (reduce) go();
      else setTimeout(go, 80 * index);
    });
      if (moment) {
      moment.hidden = false;
      var stamp = function () { moment.classList.add("show"); };
      if (reduce) stamp();
      else setTimeout(stamp, 80 * Math.max(items.length, 1) + 220);
    }
  }

  function showDemo(original) {
    var outbound = document.getElementById("outbound");
    var wire = document.getElementById("reply-wire");
    var screen = document.getElementById("screen");
    RoboVeilApi.sendMessage({ type: "redact", texts: [original], host: location.host, chat: chatKey() }).then(function (res) {
      if (!res || !res.ok) {
        if (outbound) outbound.textContent = "Redaction did not finish. Nothing was marked as sent.";
        return;
      }
      var result = (res.results && res.results[0]) || { redacted: original, items: [] };
      var redacted = result.redacted;
      var items = result.items || [];
      var reply = "I can help with that. You wrote: " + redacted;
      var screenMap = res.screenMap || res.map || {};
      if (outbound) outbound.textContent = redacted;
      if (wire) wire.textContent = reply;
      if (screen) {
        screen.textContent = "";
        var you = document.createElement("div");
        you.className = "bubble you";
        you.setAttribute("data-message-author-role", "user");
        you.textContent = swap ? original : redacted;
        var bot = document.createElement("div");
        bot.className = "bubble bot";
        bot.setAttribute("data-message-author-role", "assistant");
        bot.textContent = swap ? RoboVeilRedact.revealText(reply, screenMap) : reply;
        screen.appendChild(you);
        screen.appendChild(bot);
      }
      lastMap = screenMap;
      lastOriginal = original;
      lastJob = { original: original, redacted: redacted, items: items };
      var momentLabel = document.querySelector("#moment span");
      if (momentLabel) momentLabel.textContent = "Verified in " + (res.ms == null ? "" : res.ms + " ms. ") + "Your data stayed here.";
      animateMorph(original, items);
      document.dispatchEvent(new CustomEvent("roboveil-portrait"));
      var decision = RoboVeilComposer.decideComposerSend({
        enabled: true,
        ok: true,
        original: original,
        redacted: redacted,
        readback: redacted,
        pairs: pairsFrom(items),
        count: items.length
      });
      record(lastJob, decision.verified);
      if (widget) widget.render(res);
      redrawScreen();
    });
  }

  var shieldNodes = [];
  function drawShield(btn, on) {
    btn.style.background = on ? "#0c1424" : "#e5e7eb";
    btn.style.color = on ? "#ffffff" : "#4b5563";
    btn.setAttribute("aria-label", on ? "RoboVeil on" : "RoboVeil off");
    btn.setAttribute("aria-pressed", on ? "true" : "false");
  }
  function ownBlockers() {
    var rects = [];
    var host = document.getElementById("roboveil-root");
    var root = host && host.shadowRoot;
    if (!root) return rects;
    [root.getElementById("roboveil-badge"), root.getElementById("roboveil-card"), root.querySelector(".tab")].forEach(function (node) {
      if (!node || node.hidden) return;
      if (node.classList && node.classList.contains("away")) return;
      var box = node.getBoundingClientRect();
      if (box.width < 2 || box.height < 2) return;
      rects.push({ top: box.top, left: box.left, right: box.right, bottom: box.bottom });
    });
    return rects;
  }
  function reserveCorner(el) {
    if (el.dataset.rvShieldPad === "1") return;
    el.dataset.rvShieldPad = "1";
    var view = (el.ownerDocument && el.ownerDocument.defaultView) || window;
    var bottom = parseFloat(view.getComputedStyle(el).paddingBottom) || 0;
    if (bottom < 40) el.style.paddingBottom = "40px";
  }
  function placeShields(on) {
    var found = [];
    var selectors = [
      "#prompt",
      "#prompt-textarea",
      "div.ProseMirror[contenteditable='true']",
      "[aria-label*='Help me write'] textarea",
      "[aria-label*='Help me write'] [contenteditable='true']",
      "[aria-label*='Gemini'] [contenteditable='true']",
      "[aria-label*='Copilot'] textarea",
      "[aria-label*='Copilot'] [contenteditable='true']",
      "[aria-label*='Draft with Copilot'] [contenteditable='true']",
      "[data-testid*='copilot'] [contenteditable='true']"
    ];
    selectors.forEach(function (sel) {
      document.querySelectorAll(sel).forEach(function (node) {
        if (!RoboVeilComposer.shieldHostOk(node)) return;
        if (RoboVeilComposer.isComposer(node)) found.push(node);
      });
    });
    shieldNodes.forEach(function (entry) { if (found.indexOf(entry.el) < 0) entry.btn.remove(); });
    shieldNodes = shieldNodes.filter(function (entry) { return found.indexOf(entry.el) >= 0; });
    found.forEach(function (el) {
      var entry = null;
      for (var i = 0; i < shieldNodes.length; i++) if (shieldNodes[i].el === el) entry = shieldNodes[i];
      if (!entry) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "rv-shield";
        btn.style.cssText = "position:fixed;z-index:2147483646;width:32px;height:32px;border:0;border-radius:10px;padding:4px;cursor:pointer;box-shadow:0 6px 16px rgba(12,20,36,.28);";
        var mark = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        mark.setAttribute("viewBox", "0 0 32 32");
        mark.setAttribute("width", "22");
        mark.setAttribute("height", "22");
        mark.setAttribute("aria-hidden", "true");
        var markPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
        markPath.setAttribute("d", "M16 4l9 3.4v6.4c0 5.6-3.7 9.6-9 11.2-5.3-1.6-9-5.6-9-11.2V7.4L16 4z");
        markPath.setAttribute("fill", "none");
        markPath.setAttribute("stroke", "currentColor");
        markPath.setAttribute("stroke-width", "2");
        mark.appendChild(markPath);
        btn.appendChild(mark);
        btn.addEventListener("click", function (ev) {
          ev.preventDefault();
          ev.stopPropagation();
          if (widget && widget.open) widget.open();
        });
        document.documentElement.appendChild(btn);
        entry = { el: el, btn: btn };
        shieldNodes.push(entry);
      }
      drawShield(entry.btn, on);
      reserveCorner(el);
      var rect = el.getBoundingClientRect();
      if (rect.width < 48 || rect.height < 48) {
        entry.btn.style.display = "none";
        return;
      }
      var pos = RoboVeilComposer.shieldPosition(
        { top: rect.top, left: rect.left, right: rect.right, bottom: rect.bottom },
        ownBlockers(),
        32
      );
      if (!pos) {
        entry.btn.style.display = "none";
        return;
      }
      entry.btn.style.display = "block";
      entry.btn.style.top = pos.top + "px";
      entry.btn.style.left = pos.left + "px";
    });
  }
  var shieldTick = false;
  function scheduleShields(on) {
    if (shieldTick) return;
    shieldTick = true;
    requestAnimationFrame(function () {
      shieldTick = false;
      placeShields(on);
    });
  }

  onReady(function () {
    try {
    widget = RoboVeilWidget.mount(document.body, {
      onEnabled: function (value) {
        RoboVeilApi.sendMessage({ type: "setEnabled", enabled: value }).then(refresh);
      },
      onSwap: function (value) {
        swap = value;
        if (value) shownChips = Object.create(null);
        RoboVeilApi.sendMessage({ type: "setSwap", swap: value }).then(function () {
          if (DEMO && lastOriginal) showDemo(lastOriginal);
          else redrawScreen();
          refresh();
        });
      },
      onClear: function () {
        RoboVeilApi.sendMessage({ type: "clearKept" }).then(refresh);
      },
      onFlipAll: function () {
        flipAll(true);
      },
      onStyle: function (value) {
        RoboVeilApi.sendMessage({ type: "setStyle", style: value }).then(function () {
          if (DEMO && lastOriginal) showDemo(lastOriginal);
          refresh();
        });
      },
      onHintLevel: function (level) {
        RoboVeilApi.sendMessage({ type: "setHintLevel", hintLevel: level }).then(function () {
          if (DEMO && lastOriginal) showDemo(lastOriginal);
          refresh();
        });
      },
      onCopy: function (value) {
        copyReal = value !== false;
        RoboVeilApi.sendMessage({ type: "setCopy", copyReal: copyReal });
      },
      onForget: function (id) {
        RoboVeilApi.sendMessage({ type: "forgetBook", id: id }).then(refresh);
      },
      onHint: function (id, hint) {
        RoboVeilApi.sendMessage({ type: "setHint", id: id, hint: hint }).then(refresh);
      },
      onExport: function () {
        RoboVeilApi.sendMessage({ type: "exportBook" }).then(function (res) {
          if (!res || !res.file) return;
          var blob = new Blob([res.file], { type: "application/json" });
          var url = URL.createObjectURL(blob);
          var link = document.createElement("a");
          link.href = url;
          link.download = "roboveil-identity-book.json";
          link.click();
          URL.revokeObjectURL(url);
        });
      },
      onImport: function (text) {
        RoboVeilApi.sendMessage({ type: "importBook", file: text }).then(refresh);
      },
      onRemember: function (value) {
        RoboVeilApi.sendMessage({ type: "setRemember", rememberMaps: value }).then(refresh);
      },
      onCustom: function (payload) {
        RoboVeilApi.sendMessage({
          type: "setCustom",
          customWords: payload.customWords || [],
          workTerms: payload.workTerms || {}
        }).then(refresh);
      },
      onSendAnyway: function () {
        window.postMessage({ source: "roboveil-content", kind: "send-anyway" }, "*");
      },
      onPlace: function (spot) {
        RoboVeilApi.sendMessage({ type: "setPlace", host: location.host, place: spot });
      },
      onPanel: function (panel) {
        RoboVeilApi.sendMessage({ type: "setPanel", panel: panel });
      },
      onLayout: function () {
        scheduleShields(shieldOn);
      }
    });
    var runtime = RoboVeilApi.api();
    if (runtime && runtime.runtime && runtime.runtime.onMessage) {
      runtime.runtime.onMessage.addListener(function (message) {
        if (message && message.type === "togglePanel" && widget) widget.toggle();
      });
    }
    refresh();
    scheduleShields(true);
    window.addEventListener("scroll", function () { scheduleShields(true); }, true);
    window.addEventListener("resize", function () { scheduleShields(true); });
    var finderRoot = document.querySelector("main") || document.body;
    if (finderRoot && (MAIL || CHAT || DEMO)) {
      var finder = new MutationObserver(function () { scheduleShields(true); });
      finder.observe(finderRoot, { childList: true, subtree: true });
    }
    if (!DEMO) return;
    document.documentElement.dataset.roboveil = "on";
    var button = document.getElementById("send");
    var box = document.getElementById("prompt");
    if (!button || button.dataset.roboveilBound === "1") return;
    button.dataset.roboveilBound = "1";
    button.addEventListener("click", function (ev) {
      ev.preventDefault();
      ev.stopPropagation();
      if (box) showDemo(box.value);
    }, true);
    if (box) {
      box.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" && !ev.shiftKey) {
          ev.preventDefault();
          showDemo(box.value);
        }
      });
    }
    } catch (err) {
      rvLog(err);
      if (!document.getElementById("roboveil-badge") && document.body) {
        var fallback = document.createElement("button");
        fallback.id = "roboveil-badge";
        fallback.type = "button";
        fallback.textContent = "RoboVeil Locked";
        fallback.setAttribute("style", "position:fixed;top:16px;right:16px;z-index:2147483646;border:0;border-radius:999px;padding:8px 12px;background:#0c1424;color:#fff;font:700 14px Segoe UI,Helvetica,sans-serif;");
        document.body.appendChild(fallback);
      }
    }
  });
})();

