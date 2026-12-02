import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

function loadTs(relativePath, imports = {}) {
  const source = readFileSync(new URL(relativePath, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const module = { exports: {} };
  const require = (name) => {
    assert.ok(Object.hasOwn(imports, name), `Unexpected dependency: ${name}`);
    return imports[name];
  };
  vm.runInNewContext(`(function (exports, module, require) { ${outputText}\n})(module.exports, module, require);`, {
    module,
    require,
  });
  return module.exports;
}

const courseCatalog = loadTs("../src/app/courses/catalog.ts");
const { buildProductsCatalog } = loadTs("../src/app/products/catalog.ts", {
  "../courses/catalog": courseCatalog,
});

const courses = [
  {
    slug: "data-structures-algorithms-tests",
    title: "حل تست ساختمان داده و الگوریتم: کنکور ارشد و دکتری",
    description: "حل تست",
    accessMode: "ENTITLEMENT",
    hasVideo: true,
  },
  {
    slug: "data-structures-algorithms",
    title: "ساختمان داده و الگوریتم: درس‌نامهٔ کنکور ارشد و دکتری",
    description: "درس‌نامه",
    accessMode: "ENTITLEMENT",
    hasVideo: true,
  },
];

const products = [
  {
    id: "bank-full",
    slug: "test-bank-full",
    title: "بانک تست کامل",
    description: "شامل همه دروس",
    kind: "BUNDLE",
    isActive: true,
    prices: [{ amountRial: 10_000_000, compareAtRial: null }],
    courseGrants: [],
    resourceGrants: [],
    questionBankGrants: [{ subjectCode: "operating-systems" }, { subjectCode: "automata" }],
  },
  {
    id: "bank-single",
    slug: "bank-os",
    title: "بانک تست سیستم‌عامل",
    description: "فقط سیستم‌عامل",
    kind: "QUESTION_BANK",
    isActive: true,
    prices: [{ amountRial: 3_000_000, compareAtRial: null }],
    courseGrants: [],
    resourceGrants: [],
    questionBankGrants: [{ subjectCode: "operating-systems" }],
  },
  {
    id: "os-handout",
    slug: "operating-systems-handout",
    title: "جزوهٔ سیستم عامل کنکور ارشد و دکتری ۱۴۰۶",
    description: "جزوه کامل",
    kind: "RESOURCE",
    isActive: true,
    prices: [{ amountRial: 10_000_000, compareAtRial: null }],
    courseGrants: [],
    resourceGrants: [{ resource: { slug: "operating-systems-handout" } }],
    questionBankGrants: [],
  },
  {
    id: "dsa-course",
    slug: "data-structures-algorithms-course",
    title: "ساختمان داده و الگوریتم",
    description: "",
    kind: "COURSE",
    isActive: true,
    prices: [{ amountRial: 20_000_000, compareAtRial: 30_000_000 }],
    courseGrants: [{ course: { slug: "data-structures-algorithms" } }],
    resourceGrants: [],
    questionBankGrants: [],
  },
  {
    id: "dsa-tests",
    slug: "data-structures-algorithms-tests",
    title: "حل تست ساختمان داده و الگوریتم",
    description: "",
    kind: "COURSE",
    isActive: true,
    prices: [{ amountRial: 20_000_000, compareAtRial: 30_000_000 }],
    courseGrants: [{ course: { slug: "data-structures-algorithms-tests" } }],
    resourceGrants: [],
    questionBankGrants: [],
  },
  {
    id: "consult-ignored",
    slug: "consult-session",
    title: "مشاوره",
    description: "",
    kind: "CONSULTATION",
    isActive: true,
    prices: [{ amountRial: 5_000_000, compareAtRial: null }],
  },
  {
    id: "inactive-handout",
    slug: "old-handout",
    title: "قدیمی",
    description: "",
    kind: "RESOURCE",
    isActive: false,
    prices: [{ amountRial: 1_000_000, compareAtRial: null }],
    resourceGrants: [{ resource: { slug: "old-handout" } }],
  },
];

const catalog = buildProductsCatalog({
  products,
  courses,
  bankCounts: {
    subjects: { "operating-systems": 320, automata: 410 },
    solved: { "operating-systems": 300, automata: 400 },
  },
  subjectTitles: {
    "operating-systems": "سیستم‌عامل",
    automata: "نظریه زبان‌ها و ماشین‌ها",
  },
  handoutExtras: {
    "operating-systems-handout": {
      slug: "operating-systems-handout",
      subjectCodes: ["operating-systems"],
      sample: { slug: "operating-systems-handout-chapter-2", title: "فصل ۲" },
    },
  },
});

assert.equal(catalog.handouts.length, 1, "active RESOURCE products belong in handouts and inactive ones are excluded");
assert.equal(catalog.handouts[0].resourceSlug, "operating-systems-handout");
assert.equal(catalog.handouts[0].href, "/resources/operating-systems-handout");
assert.equal(catalog.handouts[0].subjectSlug, "operating-systems");
assert.equal(catalog.handouts[0].sampleSlug, "operating-systems-handout-chapter-2");
assert.equal(catalog.handouts[0].amountRial, 10_000_000);

assert.equal(catalog.questionBanks.length, 2, "bank-only BUNDLE and QUESTION_BANK products belong in questionBanks");
assert.equal(catalog.questionBanks[0].product.id, "bank-full", "full multi-subject bank bundle must sort before single-subject banks");
assert.equal(catalog.questionBanks[0].isFullBank, true);
assert.equal(catalog.questionBanks[0].href, "/questions/subjects");
assert.equal(catalog.questionBanks[0].totalQuestions, 730);
assert.equal(catalog.questionBanks[0].solvedQuestions, 700);
assert.equal(catalog.questionBanks[1].product.id, "bank-single");
assert.equal(catalog.questionBanks[1].isFullBank, false);
assert.equal(catalog.questionBanks[1].href, "/questions/subjects/operating-systems");

assert.equal(catalog.videoCourses.length, 2, "video courses must pair published courses with COURSE products");
assert.equal(catalog.videoCourses[0].course.slug, "data-structures-algorithms", "lesson courses must sort ahead of test courses");
assert.equal(catalog.videoCourses[0].sale?.compareAtRial, 30_000_000);

assert.equal(catalog.mixedBundles.length, 0);
assert.equal(catalog.totalCount, 5, "totalCount sums handouts + questionBanks + videoCourses + mixedBundles");

console.log("Products catalog tests passed: handouts, question banks, and video courses classified cleanly.");
