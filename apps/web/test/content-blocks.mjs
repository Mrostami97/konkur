import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";

// Text blocks mark bullets with "•" and steps with "۱." on their own lines.
// HTML collapses newlines, so ContentBlocks must turn runs of marked lines into
// real lists and keep other lines as separate paragraphs. Transpiled like
// faq-schema.mjs because CI's Node cannot import .tsx directly.
const require = createRequire(import.meta.url);
const ts = require("typescript");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const source = await readFile(new URL("../src/components/ContentBlocks.tsx", import.meta.url), "utf8");
const js = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX },
}).outputText;
// The formula splitter is loaded for real, so its handling of $...$ is covered too.
const mathSource = await readFile(new URL("../src/lib/math-text.ts", import.meta.url), "utf8");
const mathModule = { exports: {} };
new Function("module", "exports", ts.transpileModule(mathSource, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(mathModule, mathModule.exports);
const mathRenderSource = await readFile(new URL("../src/lib/math-render.ts", import.meta.url), "utf8");
function loadMathRenderer(renderer) {
  const module = { exports: {} };
  const compiled = ts.transpileModule(mathRenderSource, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  new Function("module", "exports", "require", compiled)(module, module.exports, (id) => id === "katex"
    ? { __esModule: true, default: renderer } : require(id));
  return module.exports;
}
const answerKeySource = await readFile(new URL("../src/components/AnswerKeySheet.tsx", import.meta.url), "utf8");
const answerKeyModule = { exports: {} };
new Function("module", "exports", "require", ts.transpileModule(answerKeySource, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX },
}).outputText)(answerKeyModule, answerKeyModule.exports, (id) => require(id));
const renderer = { renderToString: (latex) => `[${latex}]` };
const stubs = {
  "next/link": { __esModule: true, default: (props) => React.createElement("a", { href: props.href }, props.children) },
  "katex/dist/katex.min.css": {},
  "../lib/math-render": loadMathRenderer(renderer),
  "../lib/api": { API_URL: "" },
  "../lib/math-text": mathModule.exports,
  "./video/VideoPlayer": { VideoPlayer: (props) => React.createElement("video", { src: props.src }) },
  "./AnswerKeySheet": answerKeyModule.exports,
  "../lib/merged-pages": { canonicalHref: (href) => href },
};
const mod = { exports: {} };
new Function("module", "exports", "require", js)(mod, mod.exports, (id) => stubs[id] ?? require(id));
const render = (text) => renderToStaticMarkup(React.createElement(mod.exports.ContentBlocks, { blocks: [{ type: "text", text }] }));

assert.equal(render("یک پاراگراف."), '<div class="cb"><p>یک پاراگراف.</p></div>');
assert.equal(
  render("مقدمه:\n• اول\n• دوم"),
  '<div class="cb"><p>مقدمه:</p><ul class="cb-list"><li>اول</li><li>دوم</li></ul></div>',
  "bullet lines become a list after their lead-in paragraph",
);
assert.equal(
  render("۱. قدم اول\n۲. قدم دوم"),
  '<div class="cb"><ol class="cb-list" start="1"><li>قدم اول</li><li>قدم دوم</li></ol></div>',
  "numbered lines become an ordered list",
);
assert.equal(render("۱. یک خط"), '<div class="cb"><p>۱. یک خط</p></div>', "a single numbered line, such as an answer option, stays a paragraph");
assert.equal(render("خط اول\nخط دوم"), '<div class="cb"><p>خط اول</p><p>خط دوم</p></div>', "plain lines keep their line breaks");
assert.equal(render("−۱۰ درصد منفی است"), '<div class="cb"><p>−۱۰ درصد منفی است</p></div>');
assert.equal(
  render("مرتبهٔ $O(n)$ است"),
  '<div class="cb"><p>مرتبهٔ <span class="cb-imath" dir="ltr">[O(n)]</span> است</p></div>',
  "an inline formula is typeset inside its sentence",
);
assert.equal(
  render("• گام $a$\n• گام $b$"),
  '<div class="cb"><ul class="cb-list"><li>گام <span class="cb-imath" dir="ltr">[a]</span></li><li>گام <span class="cb-imath" dir="ltr">[b]</span></li></ul></div>',
  "formulas work inside list items too",
);
assert.equal(render("قیمت \\$۵"), '<div class="cb"><p>قیمت $۵</p></div>', "an escaped dollar stays a dollar");

// Exercise the original defect: a non-parse exception must not turn a
// formula into executable markup, including staff draft previews.
renderer.renderToString = () => { throw new RangeError("forced render failure"); };
const hostile = '<img src=x onerror="void 0">&\'';
const fallback = renderToStaticMarkup(React.createElement(mod.exports.ContentBlocks, { blocks: [{ type: "latex", latex: hostile }] }));
assert.ok(!fallback.includes("<img"), "formula failure never inserts a raw HTML tag");
assert.ok(fallback.includes("&lt;img"), "formula failure preserves the source as escaped visible text");
assert.ok(!render(`فرمول $${hostile}$`).includes("<img"), "inline formulas share the same safe fallback");
const realRenderer = loadMathRenderer(require("katex"));
const deepFormula = "{".repeat(5000) + hostile;
assert.equal(realRenderer.renderLatex(deepFormula).includes("<img"), false, "real KaTeX recursion errors are escaped too");
assert.ok(realRenderer.renderLatex("x^2+1").includes("katex"), "valid formulas retain real KaTeX rendering");

console.log("ContentBlocks: text layout, valid math and escaped exception fallbacks verified.");

// An answer key is drawn as an answer sheet: filled bubbles for accepted options, the final key's changes named.
{
  const html = renderToStaticMarkup(React.createElement(mod.exports.ContentBlocks, { blocks: [{
    type: "answer_key",
    caption: "کلید ۱۴۰۵",
    groups: [{ title: "معماری", items: [{ n: 85, answer: [3] }, { n: 86, answer: [2, 3], mark: "multi" }, { n: 82, answer: [], mark: "deleted" }] }],
  }] }));
  assert.match(html, /<figure class="cb-key">/);
  assert.equal((html.match(/data-on=""/g) ?? []).length, 3, "one bubble for 85, two for 86, none for the deleted 82");
  assert.match(html, /aria-label="سؤال ۸۶: گزینهٔ ۲ و ۳، دوکلیدی"/);
  assert.match(html, /aria-label="سؤال ۸۲: حذف شد"/);
  assert.match(html, /۸۵ تا ۸۲|۸۵<\/b>/);
  assert.match(html, /دوکلیدی<\/em> بیش از یک گزینه/);
  assert.ok(!/تأثیر مثبت<\/em>/.test(html), "the legend lists only marks the key uses");
}

// Pure-math lines without Persian prose get dir="ltr" so commas between equations stay ordered.
{
  const html = renderToStaticMarkup(
    React.createElement(mod.exports.ContentBlocks, {
      blocks: [{ type: "text", text: "$D_1 = Q_1^+$, $D_0 = Q_0^+$" }],
    }),
  );
  assert.match(html, /<p dir="ltr">/);
  const inlineHtml = renderToStaticMarkup(
    React.createElement(mod.exports.InlineBlocks, {
      blocks: [{ type: "text", text: "$D_1 = Q_1^+$, $D_0 = Q_0^+$" }],
    }),
  );
  assert.match(inlineHtml, /<span class="cb-ltr-line" dir="ltr">/);
}

// Persian digits typed inside $...$ are normalised to ASCII before KaTeX and returned as .katex-fa.
{
  const realRenderer = loadMathRenderer(require("katex"));
  const rendered = realRenderer.renderLatex("T:\\mathbb{R}^۳\\to\\mathbb{R}^۳, ۴\\times۴");
  assert.ok(!rendered.includes("katex-error"), "Persian digits inside math must render without KaTeX errors");
  assert.match(rendered, /<span class="katex-fa">۳<\/span>/);
  assert.match(rendered, /<span class="katex-fa">۴<\/span>/);
}

// Question figures never adopt the wide article-hero class, and eagerFigures disables lazy loading.
{
  const asset = [{ media_key: "fig1", checksum: "sha256:abcd", width: 1200, height: 675 }];
  const qHtml = renderToStaticMarkup(
    React.createElement(mod.exports.ContentBlocks, {
      blocks: [{ type: "image", media_key: "fig1" }],
      assets: asset,
      figureMode: "question",
      eagerFigures: true,
    }),
  );
  assert.match(qHtml, /<figure class="cb-figure">/);
  assert.ok(!qHtml.includes("cb-figure-wide"), "question figures must not stretch to article hero width");
  assert.match(qHtml, /loading="eager"/);
}

// English questions preserve Latin digits ($200 million, 1980s) and set dir="ltr" on Latin paragraphs while keeping Persian lines RTL.
{
  const enHtml = renderToStaticMarkup(
    React.createElement(mod.exports.ContentBlocks, {
      blocks: [
        { type: "text", text: "The cost of the damage will be around \\$200 million in 1980." },
        { type: "text", text: "گزینهٔ درست را برای سال 1980 انتخاب کنید." },
      ],
      latinDigits: true,
      autoLtr: true,
    }),
  );
  assert.match(enHtml, /<p dir="ltr" lang="en">The cost of the damage will be around \$200 million in 1980\.<\/p>/);
  assert.match(enHtml, /<p dir="rtl">گزینهٔ درست را برای سال ۱۹۸۰ انتخاب کنید\.<\/p>/);

  const enInline = renderToStaticMarkup(
    React.createElement(mod.exports.InlineBlocks, {
      blocks: [{ type: "text", text: "around \\$90,000" }],
      latinDigits: true,
      autoLtr: true,
    }),
  );
  assert.match(enInline, /<span class="cb-ltr-line" dir="ltr">around \$90,000<\/span>/);

  const qtSource = await readFile(new URL("../src/lib/question-text.ts", import.meta.url), "utf8");
  const qtMod = { exports: {} };
  new Function("module", "exports", ts.transpileModule(qtSource, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(qtMod, qtMod.exports);
  assert.equal(qtMod.exports.isLatinBlocks([{ type: "text", text: "The plan is to our advantage." }]), true);
  assert.equal(qtMod.exports.isLatinBlocks([{ type: "text", text: "کدام گزینه صحیح است؟" }]), false);
  assert.equal(qtMod.exports.isLatinBlocks([{ type: "text", text: "English sentence." }, { type: "text", text: "معنی کلمه کدام است؟" }]), false);
}
