const assert = require("assert");

// Replicate core functions from script.js
function escapeAttr(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function escapeHtml(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function clean(value, fallback) {
  fallback = fallback || "[Add details]";
  return String(value || "").trim() || fallback;
}

function scoreDraft(platform, text) {
  const lengthFit = text.length <= platform.maxLength ? 95 : 70;
  const hasQuestion = text.includes("?") ? 96 : 82;
  const notPromotional = /download|try this now|check out my|support my/i.test(text) ? 60 : 94;
  const curiosity = /what|why|surprised|experiment|curious|noticed/i.test(text) ? 94 : 80;
  const score = Math.round((lengthFit + hasQuestion + notPromotional + curiosity) / 4);
  return {
    hook: Math.min(100, score + 2),
    curiosity,
    comments: hasQuestion,
    fit: lengthFit,
    total: score,
  };
}

let passed = 0;
let failed = 0;

function test(name, fn) {
  try {
    fn();
    console.log("  PASS: " + name);
    passed++;
  } catch (e) {
    console.log("  FAIL: " + name + " - " + e.message);
    failed++;
  }
}

console.log("=== GrowthOS Unit Tests ===\n");

console.log("--- escapeAttr ---");
test("escapes HTML entities", () => {
  assert.strictEqual(escapeAttr('<script>alert("xss")</script>'), '&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;');
});
test("passes normal text through", () => {
  assert.strictEqual(escapeAttr("hello world"), "hello world");
});
test("handles empty string", () => {
  assert.strictEqual(escapeAttr(""), "");
});
test("handles null", () => {
  assert.strictEqual(escapeAttr(null), "");
});
test("handles undefined", () => {
  assert.strictEqual(escapeAttr(undefined), "");
});

console.log("\n--- escapeHtml ---");
test("escapes angle brackets and ampersands", () => {
  assert.strictEqual(escapeHtml("<b>bold & italic</b>"), "&lt;b&gt;bold &amp; italic&lt;/b&gt;");
});

console.log("\n--- clean ---");
test("returns trimmed value", () => {
  assert.strictEqual(clean("  hello  "), "hello");
});
test("returns fallback for empty", () => {
  assert.strictEqual(clean(""), "[Add details]");
});
test("returns custom fallback", () => {
  assert.strictEqual(clean(null, "custom"), "custom");
});
test("returns fallback for whitespace-only", () => {
  assert.strictEqual(clean("   "), "[Add details]");
});

console.log("\n--- scoreDraft ---");
const reddit = { maxLength: 40000 };
const x = { maxLength: 280 };

test("good post scores 90+", () => {
  const s = scoreDraft(reddit, "What surprised me about building this? I noticed something curious.");
  assert(s.total >= 90, "Expected >=90, got " + s.total);
});

test("promotional post scores lower", () => {
  const s = scoreDraft(x, "Download our amazing app now!");
  assert(s.total < 90, "Expected <90, got " + s.total);
});

test("over-length post penalizes fit", () => {
  const s = scoreDraft(x, "a".repeat(300) + "?");
  assert.strictEqual(s.fit, 70);
});

test("post without question penalizes comments", () => {
  const s = scoreDraft(reddit, "This is a statement about a product.");
  assert.strictEqual(s.comments, 82);
});

test("post with question boosts comments", () => {
  const s = scoreDraft(reddit, "What do you think about this approach?");
  assert.strictEqual(s.comments, 96);
});

test("hook is capped at 100", () => {
  const s = scoreDraft(reddit, "What surprised me? Curious experiment noticed.");
  assert(s.hook <= 100, "Hook should be <=100, got " + s.hook);
});

console.log("\n--- Score edge cases ---");
test("all bad signals still produces valid scores", () => {
  const s = scoreDraft({ maxLength: 10 }, "Download this now. Try this now. Check out my stuff. Support my work. ".repeat(5));
  assert(s.total > 0 && s.total <= 100);
  assert(s.hook > 0 && s.hook <= 100);
});

console.log("\n=== " + passed + " passed, " + failed + " failed ===");
process.exit(failed > 0 ? 1 : 0);
