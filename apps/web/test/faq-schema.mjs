import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";

// CI runs Node 20, which cannot import .ts directly; transpile the module the
// same way scripts/generate-editorial-drafts.mjs does.
const require = createRequire(import.meta.url);
const ts = require("typescript");
const source = await readFile(new URL("../src/lib/faq-schema.ts", import.meta.url), "utf8");
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 } }).outputText;
const { extractFaqPairs, faqPageSchema, groupFaqSections, plainMathText } = await import(`data:text/javascript;base64,${Buffer.from(js).toString("base64")}`);

const h2 = (text) => ({ type: "heading", level: 2, text });
const h3 = (text) => ({ type: "heading", level: 3, text });
const p = (text) => ({ type: "text", text });

const blocks = [
  p("مقدمه که سؤال نیست."),
  h2("سؤال‌هایی که احتمالاً داری"),
  h3("ریاضی‌ام ضعیف است. شانسی دارم؟"),
  p("بله."),
  p("• ریاضیات گسسته را اول بخوان."),
  h3("شاغلم. می‌توانم هم‌زمان بخوانم؟"),
  p("می‌توانی."),
  h3("این تیتر سؤال نیست"),
  p("این متن جواب هیچ سؤالی نیست."),
  h3("سؤال بی‌جواب؟"),
  h2("قدم بعدی"),
  p("متن پایانی."),
];

const pairs = extractFaqPairs(blocks);
assert.deepEqual(pairs, [
  { question: "ریاضی‌ام ضعیف است. شانسی دارم؟", answer: "بله. ریاضیات گسسته را اول بخوان." },
  { question: "شاغلم. می‌توانم هم‌زمان بخوانم؟", answer: "می‌توانی." },
], "only question-shaped H3 headings with a visible answer become FAQ entries, and bullet marks are dropped");

const schema = faqPageSchema(blocks, "https://kunkurcomputer.ir/articles/x");
assert.equal(schema["@type"], "FAQPage");
assert.equal(schema["@id"], "https://kunkurcomputer.ir/articles/x#faq");
assert.equal(schema.mainEntity.length, 2);
assert.equal(schema.mainEntity[0].acceptedAnswer.text, "بله. ریاضیات گسسته را اول بخوان.");

assert.equal(faqPageSchema([h3("فقط یک سؤال؟"), p("یک جواب.")], "https://kunkurcomputer.ir/a"), null, "a single question is not an FAQ page");
assert.equal(faqPageSchema([h2("یک سؤال؟"), p("H2 is not a FAQ question."), h2("دو؟"), p("x")], "https://kunkurcomputer.ir/a"), null, "only H3 headings count");

// When a page has an explicit FAQ section, question-shaped H3 headings in earlier body sections
// (such as linked article titles on pillar guides) must not pollute FAQPage JSON-LD, and inline
// LaTeX/Markdown in answers is converted to clean plain text.
const pillarLike = [
  h2("تقویم و ضرایب ۱۴۰۶"),
  h3("اگر ضرایب ۱۴۰۶ بود چه می‌شد؟"),
  p("خلاصهٔ مقالهٔ زیرمجموعه."),
  h2("پرسش‌های پرتکرار"),
  h3("قضیهٔ اصلی کی کار نمی‌کند؟"),
  p("وقتی زیرمسئله‌ها اندازهٔ برابر ندارند (مثل $T(n/3)+T(2n/3)$) و ضریب **ثابت** نیست."),
  h3("آیا در ۱۴۰۶ هست؟"),
  p("بله، با ضریب ۴."),
  h2("قدم بعدی"),
  h3("از کجا شروع کنم؟"),
  p("این بخش قدم بعدی است، نه FAQ."),
];
const pillarFaq = extractFaqPairs(pillarLike);
assert.deepEqual(pillarFaq, [
  { question: "قضیهٔ اصلی کی کار نمی‌کند؟", answer: "وقتی زیرمسئله‌ها اندازهٔ برابر ندارند (مثل T(n/3)+T(2n/3)) و ضریب ثابت نیست." },
  { question: "آیا در ۱۴۰۶ هست؟", answer: "بله، با ضریب ۴." },
], "body H3 questions outside an explicit FAQ section must stay out of FAQPage and LaTeX/Markdown must be cleaned");

// Sample-question Quiz JSON-LD uses plainMathText for shorthand fractions, matrices and inequalities.
const cleanedQuiz = plainMathText("آرایهٔ $A$ با $\\frac23n$ صفر، شرط $z\\le n/2$ و $\\frac n2+\\frac n3$ در ماتریس $۴\\times۴$.");
assert.equal(cleanedQuiz, "آرایهٔ A با (2/3)n صفر، شرط z≤ n/2 و (n/2)+(n/3) در ماتریس ۴×۴.");
assert.ok(!cleanedQuiz.includes("$") && !/\\[A-Za-z]+/.test(cleanedQuiz), "plainMathText must strip all raw $ and LaTeX commands");

// The article view shows the questions under a FAQ heading as one question-and-answer block.
const section = (level, title) => ({ id: title, level, title });
const grouped = groupFaqSections([
  section(2, "سؤال ۶۸"),
  section(3, "چرا گزینهٔ ۲؟"),
  section(2, "پرسش‌های پرتکرار"),
  section(3, "کنکور ۱۴۰۵ سخت‌تر بود؟"),
  section(3, "چند کارنامه داریم؟"),
  section(2, "قدم بعدی"),
  section(2, "سؤال‌هایی که احتمالاً داری"),
  section(2, "پرسش‌های رایج"),
  section(3, "تیتری که سؤال نیست"),
]);
assert.deepEqual(grouped.map((item) => [item.title, item.faq?.map((q) => q.title)]), [
  ["سؤال ۶۸", undefined],
  ["چرا گزینهٔ ۲؟", undefined],
  ["پرسش‌های پرتکرار", ["کنکور ۱۴۰۵ سخت‌تر بود؟", "چند کارنامه داریم؟"]],
  ["قدم بعدی", undefined],
  ["سؤال‌هایی که احتمالاً داری", undefined],
  ["پرسش‌های رایج", undefined],
  ["تیتری که سؤال نیست", undefined],
], "only question H3s right under a plural FAQ heading are grouped; a numbered «سؤال ۶۸» and an empty FAQ heading stay ordinary sections");

console.log("FAQ schema tests passed: question headings, answers, bullets, the two-question minimum and FAQ grouping were verified.");
