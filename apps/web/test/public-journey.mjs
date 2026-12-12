import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import vm from "node:vm";
import ts from "typescript";

const require = createRequire(import.meta.url);
const source = (file) => readFileSync(new URL("../src/app/" + file, import.meta.url), "utf8");

// The shared layout must stay quiet, even with no storage or session.
assert.doesNotMatch(source("layout.tsx"), /ActivityToasts|site\/activity/);
assert.doesNotMatch(source("design-system.css"), /act-toast/);
assert.match(source("layout.tsx"), /id="main-content"/);
const home = source("page.tsx");
assert.match(home, /<DailyStart/);
assert.match(source("free-videos/page.tsx"), /#course-preview/);
assert.match(source("courses/[slug]/page.tsx"), /id="course-preview"/);
assert.match(home, /<RecentActivity/);
assert.match(home, /href="\/free-videos"/);
assert.match(source("DailyStart.tsx"), /href="\/daily" prefetch=\{false\}/);
assert.doesNotMatch(home, /dailyQuestions|ContentBlocks/);

const recent = source("RecentActivity.tsx");
assert.doesNotMatch(recent, /setInterval|setTimeout|sessionStorage|localStorage|useEffect/);
const compiled = ts.transpileModule(recent, {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX },
});
const events = [
  { kind: "signup", field: "private" },
  { kind: "purchase", href: "//external.invalid", name: "untrusted" },
  { kind: "purchase", href: "/questions", name: "بانک تست" },
  { kind: "purchase", href: "/questions", name: "تکراری" },
  { kind: "purchase", href: "/courses/automata", name: "نظریه" },
];
let requests = 0;
const state = [];
let hook = 0;
const api = { apiFetch: async (url) => {
  assert.equal(url, "/site/activity");
  requests++;
  return events;
} };
const component = {};
vm.runInNewContext(compiled.outputText, {
  exports: component,
  require: (id) => {
    if (id === "../lib/api") return api;
    if (id === "next/link") return { default: "a" };
    if (id === "react") return { useState(value) {
      const index = hook++;
      if (!(index in state)) state[index] = value;
      return [state[index], (next) => { state[index] = next; }];
    } };
    return require(id);
  },
});
const render = () => {
  hook = 0;
  return component.RecentActivity();
};
const toggle = (open) => render().props.onToggle({ currentTarget: { open } });
assert.equal(render().type, "details");
toggle(false);
assert.equal(requests, 0);
toggle(true);
await new Promise((resolve) => setImmediate(resolve));
assert.equal(requests, 1);
const result = JSON.stringify(render().props.children);
assert.match(result, /questions\/subjects/);
assert.match(result, /courses\/automata/);
assert.doesNotMatch(result, /untrusted|private|تکراری/);
toggle(false);
toggle(true);
assert.equal(requests, 1);
console.log("Public journey, quiet layout and on-demand activity checks passed.");


// The home card only handles approved, fully text-based samples. A formula,
// missing key, deleted item or long stem must leave the normal route usable.
const practice = {};
vm.runInNewContext(ts.transpileModule(source("home-practice.ts"), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS },
}).outputText, { exports: practice });
const blocks = (text) => [{ type: "text", text }];
const sample = {
  isSample: true, examDegree: "MASTER", examCode: "1277", examYear: 1405, questionNumber: 69,
  stemBlocks: blocks("متن سؤال"), assets: [], keyState: "NORMAL", passage: null,
  options: [1, 2, 3, 4].map((number) => ({ number, blocks: blocks(String(number)) })),
  correctOption: 2, solutionBlocks: blocks("راه‌حل نمونه"),
};
assert.equal(practice.practiceCards(null).length, 0);
for (const over of [
  { isSample: false }, { examDegree: "PHD" }, { keyState: "DELETED" },
  { assets: [{}] }, { passage: {} }, { correctOption: 0 }, { acceptedOptions: [1, 2] },
  { stemBlocks: blocks("$x^2$") }, { stemBlocks: blocks("x".repeat(200)) },
  { options: sample.options.slice(1) }, { options: [...sample.options].reverse() }, { solutionBlocks: [] },
]) assert.equal(practice.practiceCards([{ ...sample, ...over }]).length, 0);
const cards = practice.practiceCards([{ ...sample, examCode: "1276" }, sample, { ...sample, examYear: 1403 }, { ...sample, examYear: 1401 }]);
assert.equal(cards.length, 3);
assert.equal(cards[0].number, 69);
assert.equal(cards[0].examCode, "1277");
assert.equal(cards[0].options[cards[0].answer - 1], "2");
assert.equal(cards[0].solution, "راه‌حل نمونه");
console.log("Home practice sample selection checks passed.");
