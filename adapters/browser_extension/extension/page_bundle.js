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

/* page_hook.js */
/* Page world. Stops Enter and the send button, then lets the site continue
   only after the text box holds placeholders. Raw values are not stored here. */
(function () {
  if (typeof RoboVeilComposer === "undefined") return;
  try {
  var CHAT = /^(?:[\w-]+\.)*(?:chatgpt\.com|chat\.openai\.com|claude\.ai|gemini\.google\.com)$/i;
  var HARNESS = document.documentElement.dataset.roboveilComposer === "1";
  var MAIL = RoboVeilComposer.isMailHost(location.hostname);
  var DEMO = document.documentElement.dataset.roboveilDemo === "1" || /\/demo\/?$/.test(location.pathname);
  var CHAT_ON = CHAT.test(location.hostname) || MAIL || HARNESS;
  if (!CHAT_ON && !DEMO) return;

  var passComposer = null;
  var networkBypass = false;
  var lastAttempt = null;
  var pending = null;

  function ask(kind, extra) {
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
        if (!ev.data.ok) reject(new Error(ev.data.error || "failed"));
        else resolve(ev.data);
      }
      window.addEventListener("message", onMsg);
      var msg = { source: "roboveil-page", id: id, kind: kind };
      if (extra) Object.keys(extra).forEach(function (key) { msg[key] = extra[key]; });
      window.postMessage(msg, "*");
    });
  }

  function installClipboard() {
    if (!navigator.clipboard || navigator.clipboard.__rv) return;
    var clip = navigator.clipboard;
    var writeText = clip.writeText && clip.writeText.bind(clip);
    var write = clip.write && clip.write.bind(clip);
    function rewritten(text, html) {
      return ask("copy-rewrite", { text: String(text || ""), html: String(html || "") }).then(function (res) {
        if (res && res.wrote) return;
        if (writeText) return writeText(text);
      });
    }
    if (writeText) {
      clip.writeText = function (text) { return rewritten(text, ""); };
    }
    if (write) {
      clip.write = function (items) {
        var first = items && items[0];
        if (!first || !first.getType) return write(items);
        return first.getType("text/plain").then(function (blob) { return blob.text(); }).then(function (text) {
          return rewritten(text, "");
        }).catch(function () { return write(items); });
      };
    }
    clip.__rv = true;
  }
  installClipboard();
  if (!CHAT_ON) return;

  function replay(snapshot) {
    passComposer = snapshot.composer || snapshot.button || document.body;
    try {
      if (snapshot.type === "keydown" && snapshot.composer) {
        snapshot.composer.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", code: "Enter", bubbles: true, cancelable: true }));
      } else if (snapshot.button) {
        snapshot.button.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window }));
      }
    } finally {
      passComposer = null;
    }
  }

  function handleSend(ev, composer) {
    if (!composer) {
      ev.preventDefault();
      ev.stopPropagation();
      ask("note", { blocked: true }).catch(function () {});
      return;
    }
    var original = RoboVeilComposer.readComposer(composer);
    if (!RoboVeilComposer.norm(original)) return;
    ev.preventDefault();
    ev.stopPropagation();
    ev.stopImmediatePropagation();
    var button = ev.target && ev.target.closest ? ev.target.closest("button, [role='button']") : null;
    lastAttempt = { type: ev.type, composer: composer, button: button };
    pending = { phase: "editing", at: Date.now() };
    ask("protect", { text: original }).then(function (res) {
      if (!res.enabled) {
        pending = null;
        replay(lastAttempt);
        return;
      }
      if (!res.count) {
        pending = null;
        replay(lastAttempt);
        return;
      }
      var redacted = res.redacted || "";
      var started = Date.now();
      function settle() {
        RoboVeilComposer.writeComposer(composer, redacted);
        var readback = RoboVeilComposer.readComposer(composer);
        var stuck = !RoboVeilComposer.tagsSettled(readback, redacted);
        if (!stuck || Date.now() - started > 800) {
          return ask("confirm", { readback: readback, redacted: redacted });
        }
        return new Promise(function (resolve) { setTimeout(resolve, 40); }).then(settle);
      }
      return settle();
    }).then(function (decision) {
      if (!decision) return;
      if (!decision.allow) {
        pending = { phase: "blocked", at: Date.now() };
        return;
      }
      pending = { phase: "verified", at: Date.now(), composerVerified: true };
      replay(lastAttempt);
    }).catch(function () {
      pending = { phase: "blocked", at: Date.now() };
      ask("note", { blocked: true }).catch(function () {});
    });
  }

  function prepared(ev, composer) {
    if (!composer) return "block";
    composer.setAttribute("data-rv-ask", "1");
    document.dispatchEvent(new CustomEvent("roboveil-prepare"));
    var decision = composer.getAttribute("data-rv-decision") || "block";
    composer.removeAttribute("data-rv-ask");
    composer.removeAttribute("data-rv-decision");
    if (decision === "allow") {
      var out = composer.getAttribute("data-rv-out");
      composer.removeAttribute("data-rv-out");
      if (out) {
        RoboVeilComposer.writeComposer(composer, out);
        var readback = RoboVeilComposer.readComposer(composer);
        if (!RoboVeilComposer.tagsSettled(readback, out)) return "block";
      }
      pending = { phase: "verified", at: Date.now(), composerVerified: true };
      if (ev && (ev.type === "click" || ev.type === "keydown")) document.dispatchEvent(new CustomEvent("roboveil-sent"));
      return "allow";
    }
    return "block";
  }

  document.addEventListener("roboveil-apply", function () {
    var el = document.querySelector("[data-rv-out]");
    if (!el) return;
    var out = el.getAttribute("data-rv-out");
    el.removeAttribute("data-rv-out");
    if (!out) return;
    setTimeout(function () { RoboVeilComposer.writeComposer(el, out); }, 0);
  });

  document.addEventListener("pointerdown", function (ev) {
    if (passComposer) return;
    if (!RoboVeilComposer.isAiSendButton(ev.target)) return;
    var composer = RoboVeilComposer.findComposer(document, ev.target);
    prepared(ev, composer);
  }, true);

  document.addEventListener("keydown", function (ev) {
    if (passComposer) return;
    if (ev.key !== "Enter" || ev.shiftKey || ev.altKey || ev.ctrlKey || ev.metaKey || ev.isComposing) return;
    var composer = RoboVeilComposer.findComposer(document, ev.target);
    if (!composer || !RoboVeilComposer.isAiComposer(composer)) return;
    if (ev.target !== composer && !(composer.contains && composer.contains(ev.target))) return;
    if (prepared(ev, composer) === "allow") return;
    handleSend(ev, composer);
  }, true);

  document.addEventListener("click", function (ev) {
    if (passComposer) return;
    if (!RoboVeilComposer.isAiSendButton(ev.target)) return;
    var composer = RoboVeilComposer.findComposer(document, ev.target);
    if (prepared(ev, composer) === "allow") return;
    handleSend(ev, composer);
  }, true);

  window.addEventListener("message", function (ev) {
    if (ev.source !== window || !ev.data || ev.data.source !== "roboveil-content" || ev.data.kind !== "send-anyway") return;
    networkBypass = true;
    pending = null;
    if (lastAttempt) replay(lastAttempt);
  });

  function hostOf(url) {
    try { return new URL(url, location.href).hostname; } catch (err) { return ""; }
  }

  async function readAny(body, request) {
    if (typeof body === "string") return body;
    if (body == null && request && request.clone) {
      try { return await request.clone().text(); } catch (err) { return null; }
    }
    if (typeof URLSearchParams !== "undefined" && body instanceof URLSearchParams) return body.toString();
    if (typeof Blob !== "undefined" && body instanceof Blob) {
      try { return await body.text(); } catch (err2) { return null; }
    }
    if (body instanceof ArrayBuffer) return new TextDecoder().decode(body);
    if (ArrayBuffer.isView && ArrayBuffer.isView(body)) return new TextDecoder().decode(body);
    return null;
  }

  async function gate(method, text, readable) {
    var age = pending ? Date.now() - pending.at : 99999;
    var methodName = String(method || "GET").toUpperCase();
    if (networkBypass) {
      networkBypass = false;
      return null;
    }
    if (methodName === "GET" || methodName === "HEAD" || methodName === "OPTIONS") return null;
    if (!pending) return null;
    if (pending.phase === "editing" || pending.phase === "blocked") {
      ask("note", { blocked: true }).catch(function () {});
      throw new Error("blocked");
    }
    if (!readable) {
      if (pending.composerVerified && age >= 0 && age < 8000) {
        pending.composerVerified = false;
        return null;
      }
      ask("note", { blocked: true }).catch(function () {});
      throw new Error("blocked");
    }
    var scrubbed = await ask("scrub", { body: text });
    if (scrubbed.block) {
      ask("note", { blocked: true }).catch(function () {});
      throw new Error("blocked");
    }
    if (typeof scrubbed.body === "string" && scrubbed.body !== text) return scrubbed.body;
    return null;
  }

  var origFetch = window.fetch;
  window.fetch = function (input, init) {
    var url = typeof input === "string" ? input : (input && input.url) || "";
    var hostName = hostOf(url);
    if (!CHAT.test(hostName) && !RoboVeilComposer.isMailHost(hostName)) return origFetch.apply(this, arguments);
    if (!pending && !networkBypass) return origFetch.apply(this, arguments);
    var method = (init && init.method) || (input && input.method) || "GET";
    return (async function () {
      var body = init && Object.prototype.hasOwnProperty.call(init, "body") ? init.body : undefined;
      var fromRequest = body == null && typeof Request !== "undefined" && input instanceof Request;
      var text = await readAny(body, fromRequest ? input : null);
      var replacement = await gate(method, text, typeof text === "string");
      if (replacement != null && !fromRequest) return origFetch.call(window, input, Object.assign({}, init, { body: replacement }));
      if (replacement != null && fromRequest) return origFetch.call(window, new Request(input, { body: replacement }));
      return origFetch.call(window, input, init);
    })();
  };

  document.documentElement.dataset.roboveilHook = "1";
  } catch (err) {
    try { console.error("[RoboVeil]", err && err.message ? err.message : err); } catch (e) {}
  }
})();

