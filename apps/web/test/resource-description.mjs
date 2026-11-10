import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";

// CI runs Node 20, which cannot import .ts directly; transpile the module the
// same way test/faq-schema.mjs does.
const require = createRequire(import.meta.url);
const ts = require("typescript");
const source = await readFile(new URL("../src/lib/resource-description.ts", import.meta.url), "utf8");
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 } }).outputText;
const { parseResourceDescription, splitResourceTitle } = await import(`data:text/javascript;base64,${Buffer.from(js).toString("base64")}`);

// The shape a handout's description is typed in (the operating-systems handout, shortened).
const description = [
  "سیستم عامل در کنکور ۱۴۰۶ هم در ارشد و هم در دکتری می‌آید.",
  "",
  "این جزوه برای همین کنکور نوشته شده: ۱۳ فصل، دقیقاً بر اساس سرفصل‌های کنکور.",
  "",
  "هر فصل چطور جلو می‌رود:",
  "• نقشهٔ مفهومی فصل",
  "• درس‌نامهٔ مرجع‌محور",
  "",
  "تست‌ها:",
  "سؤال‌های ۱۳۸۶ تا ۱۴۰۵، فصل‌به‌فصل.",
  "",
  "مناسب برای:",
  "• داوطلب‌های ارشد",
  "• داوطلب‌های دکتری",
  "",
  "گردآوری و بازنویسی آموزشی: محمد رستمی، مدرس کنکور ارشد و دکتری کامپیوتر.",
  "",
  "پرسش‌های پرتکرار",
  "",
  "این جزوه برای دکتری هم کافی است؟",
  "بله. سؤال‌های دکتری هم حل شده‌اند.",
  "",
  "قبل از خرید می‌توانم جزوه را ببینم؟",
  "بله. فصل ۲ رایگان است.",
  "هر وقت خواستی بخوان.",
  "",
  "سؤال بی‌جواب؟",
].join("\n");

const parsed = parseResourceDescription(description);

assert.equal(parsed.intro.split("\n").length, 2, "both opening paragraphs are the intro");
assert.ok(parsed.intro.includes("۱۳ فصل"), "a sentence with a colon in its middle stays a paragraph");
assert.deepEqual(
  parsed.sections.map((section) => section.title),
  ["هر فصل چطور جلو می‌رود", "تست‌ها", "مناسب برای", ""],
  "each short line ending in a colon titles a part; a paragraph after a list is not swallowed by the list",
);
assert.equal(parsed.sections[0].text, "• نقشهٔ مفهومی فصل\n• درس‌نامهٔ مرجع‌محور", "bullets keep their marks for the list renderer");
assert.equal(parsed.sections[1].text, "سؤال‌های ۱۳۸۶ تا ۱۴۰۵، فصل‌به‌فصل.");
assert.ok(parsed.sections[3].text.startsWith("گردآوری و بازنویسی آموزشی:"), "a long line with a colon is text, not a title");

assert.deepEqual(parsed.faq, [
  { question: "این جزوه برای دکتری هم کافی است؟", answer: "بله. سؤال‌های دکتری هم حل شده‌اند." },
  { question: "قبل از خرید می‌توانم جزوه را ببینم؟", answer: "بله. فصل ۲ رایگان است. هر وقت خواستی بخوان." },
], "questions pair with the lines under them; a question without an answer is dropped");
assert.ok(!parsed.sections.some((section) => section.text.includes("پرسش‌های پرتکرار")), "the FAQ heading is not body text");

// No structure at all: everything is the intro.
const plain = parseResourceDescription("یک پاراگراف.\nپاراگراف دوم.");
assert.deepEqual(plain, { intro: "یک پاراگراف.\nپاراگراف دوم.", sections: [], faq: [] });
assert.deepEqual(parseResourceDescription(null), { intro: "", sections: [], faq: [] });

// A colon line with nothing under it, or followed by another colon line, is not a title.
const dangling = parseResourceDescription("نکته:\n\nمتن.");
assert.deepEqual(dangling.sections, [], "a title needs a line under it in the same part");

assert.deepEqual(splitResourceTitle("جزوهٔ سیستم عامل کنکور ارشد و دکتری ۱۴۰۶ | طبق سیلبرشاتز، تست‌های ۸۶ تا ۱۴۰۵"), {
  name: "جزوهٔ سیستم عامل کنکور ارشد و دکتری ۱۴۰۶",
  tagline: "طبق سیلبرشاتز، تست‌های ۸۶ تا ۱۴۰۵",
});
assert.deepEqual(splitResourceTitle("جزوه درسنامه کامل نظریه زبان‌ها و ماشین‌ها"), { name: "جزوه درسنامه کامل نظریه زبان‌ها و ماشین‌ها", tagline: null });

console.log("Resource description tests passed.");
