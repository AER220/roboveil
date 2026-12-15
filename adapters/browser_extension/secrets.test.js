const test = require("node:test");
const assert = require("node:assert/strict");
const rv = require("./extension/redact.js");

function j() {
  return Array.prototype.join.call(arguments, "");
}

function caught(text) {
  const mem = rv.emptyMemory();
  const out = rv.applySpans(text, rv.fallbackSpans(text), mem);
  return { out: out.redacted, secret: (out.counts.SECRET || 0) > 0, rawGone: out.redacted.indexOf(text.trim()) < 0 };
}

const positives = [
  ["OpenAI", j("sk-", "proj-", "testonlynotlive0000aaaa")],
  ["Anthropic", j("sk-", "ant-", "testonlynotlive0000aaaa")],
  ["xAI", j("xa", "i-", "testonlynotlive0000aaaa")],
  ["Groq", j("gs", "k_", "testonlynotlive0000aaaa")],
  ["Hugging Face", j("h", "f_", "testonlynotlive0000aaaa")],
  ["Replicate", j("r", "8_", "testonlynotlive0000aaaa")],
  ["Google", j("AI", "za", "testonlynotlive0000aaaaBB")],
  ["AWS id", j("AK", "IA", "ABCDEFGHIJKLMNOP")],
  ["GitHub", j("gh", "p_", "testonlynotlive0000aaaa")],
  ["GitHub fine", j("github_", "pat_", "testonlynotlive0000aaaa")],
  ["GitLab", j("gl", "pat-", "testonlynotlive0000")],
  ["Stripe", j("sk_", "live_", "testonlynotlive")],
  ["Stripe hook", j("wh", "sec_", "testonlynotlive")],
  ["SendGrid", j("SG", ".", "testonlynot.", "testonlynot")],
  ["Mailgun", j("key-", "testonlynotlive0000")],
  ["Slack", j("xo", "xb-", "testonlynotlive0000")],
  ["Slack hook", "https://" + j("hooks.", "slack.com/services/", "T000/B000/xxxx")],
  ["Discord hook", "https://" + j("discord.com/api/", "webhooks/123456789/", "abcdefghij")],
  ["Telegram", j("123456789", ":", "A".repeat(32))],
  ["npm", j("np", "m_", "testonlynotlive0000")],
  ["PyPI", j("py", "pi-", "testonlynotlive0000")],
  ["Shopify", j("shp", "at_", "testonlynotlive")],
  ["DigitalOcean", j("dop_", "v1_", "testonlynotlive00")],
  ["Notion", j("nt", "n_", "testonlynotlive0000")],
  ["Linear", j("lin_", "api_", "testonlynotlive00")],
  ["JWT", j("eyJ", "aaaabbbb.", "ccccdddd.", "eeeeffff")],
  ["Bearer", "Authorization: " + j("Bearer ", "testonlynotlive0000")],
  ["Basic", "Authorization: " + j("Basic ", "dGVzdG9ubHlub3RsaXZl")],
  ["PEM", j("-----BEGIN ", "PRIVATE KEY-----") + "\nTEST\n" + j("-----END ", "PRIVATE KEY-----")],
  ["OpenSSH", j("-----BEGIN ", "OPENSSH PRIVATE KEY-----") + "\nTEST"],
  ["PGP", j("-----BEGIN ", "PGP PRIVATE KEY BLOCK-----") + "\nTEST"],
  ["URL password", "postgres://user:" + j("s3cret", "pass") + "@db.internal/app"],
  ["env assignment", "API_KEY=" + j("testonly", "notlivevalue")],
  ["json password", "{\"password\": \"" + j("notlive", "value1") + "\"}"],
  ["entropy", "token=" + j("aB3", "xQ9", "mN7", "pL2", "kR8", "wZ4", "cV6")],
  ["Azure", j("DefaultEndpointsProtocol=https;AccountName=demo;AccountKey=", "testonlynotlive")],
  ["AWS secret", "aws_secret_access_key=" + j("a".repeat(40))],
  ["Twilio", "twilio_auth_token=" + j("ab".repeat(16))]
];

test("each provider example is swapped to a secret placeholder", () => {
  const missed = [];
  positives.forEach(function (row) {
    const name = row[0];
    const sample = "prefix " + row[1] + " suffix";
    const result = caught(sample);
    if (!result.secret || result.out.indexOf("[Secret_") < 0) missed.push(name + ": " + result.out);
  });
  assert.deepEqual(missed, []);
});

test("uuids, commit hashes, and ordinary words are not secrets", () => {
  const negatives = [
    "550e8400-e29b-41d4-a716-446655440000",
    "0123456789abcdef0123456789abcdef01234567",
    "the secret garden is a book",
    "password is not a value by itself",
    "token of appreciation"
  ];
  negatives.forEach(function (sample) {
    const result = caught(sample);
    assert.equal(result.secret, false, sample);
  });
});
