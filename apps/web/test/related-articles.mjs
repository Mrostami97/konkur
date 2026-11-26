import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

function loadTs(path, imports = {}) {
  const source = readFileSync(new URL(path, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const module = { exports: {} };
  const require = (name) => {
    assert.ok(Object.hasOwn(imports, name), `Unexpected dependency: ${name}`);
    return imports[name];
  };
  vm.runInNewContext(`(function (exports, module, require) { ${outputText}\n})(module.exports, module, require);`, {
    module, require,
  });
  return module.exports;
}

const lessonNotes = loadTs("../src/lib/lesson-notes.ts");
const mergedPages = loadTs("../src/lib/merged-pages.ts", {
  "../content/merged-pages.json": { default: JSON.parse(readFileSync(new URL("../src/content/merged-pages.json", import.meta.url), "utf8")) },
  "../content/syllabus-tree.json": { default: JSON.parse(readFileSync(new URL("../src/content/syllabus-tree.json", import.meta.url), "utf8")) },
});
const { relatedArticleItems } = loadTs("../src/lib/related-articles.ts", {
  "./lesson-notes": lessonNotes,
  "./merged-pages": mergedPages,
});

const catalog = [
  {
    slug: "konkur-1404-automata-solutions",
    title: "پاسخ تشریحی نظریه زبان‌ها ۱۴۰۴",
    summary: "حل کامل تست‌های نظریه ۱۴۰۴",
    contentType: "ARTICLE",
    taxonomyTags: ["پاسخ تشریحی", "نظریه زبان‌ها"],
    subjectCodes: ["automata"],
    topicCodes: [],
    publishedAt: "2026-09-10T00:00:00.000Z",
  },
  {
    slug: "konkur-1405-automata-solutions",
    title: "پاسخ تشریحی نظریه زبان‌ها ۱۴۰۵",
    summary: "حل کامل تست‌های نظریه ۱۴۰۵",
    contentType: "ARTICLE",
    taxonomyTags: ["پاسخ تشریحی", "نظریه زبان‌ها"],
    subjectCodes: ["automata"],
    topicCodes: [],
    publishedAt: "2026-10-10T00:00:00.000Z",
  },
  {
    slug: "pumping-lemma",
    title: "لم تزریق و زبان‌های منظم",
    summary: "درس‌نامه لم تزریق",
    contentType: "ARTICLE",
    taxonomyTags: ["درس‌نامه", "نظریه زبان‌ها"],
    subjectCodes: ["automata"],
    topicCodes: ["aut-regular-props-pumping"],
    publishedAt: "2026-10-01T00:00:00.000Z",
  },
  {
    slug: "already-linked-in-body",
    title: "مطلبی که در متن لینک شده",
    summary: "نباید تکرار شود",
    contentType: "ARTICLE",
    taxonomyTags: ["نظریه زبان‌ها"],
    subjectCodes: ["automata"],
    topicCodes: ["aut-regular-props-pumping"],
    publishedAt: "2026-11-01T00:00:00.000Z",
  },
  {
    slug: "computer-exam-changes-1406",
    title: "صفحهٔ ادغام‌شده",
    summary: "نباید پیشنهاد شود",
    contentType: "ARTICLE",
    taxonomyTags: ["نظریه زبان‌ها"],
    subjectCodes: ["automata"],
    topicCodes: [],
    publishedAt: "2026-11-02T00:00:00.000Z",
  },
  {
    slug: "unrelated-article",
    title: "مطلب کاملاً بی‌ربط",
    summary: "امتیاز زیر آستانه",
    contentType: "ARTICLE",
    taxonomyTags: ["کنکور ارشد"],
    subjectCodes: ["english"],
    topicCodes: [],
    publishedAt: "2026-11-05T00:00:00.000Z",
  },
];

const current = {
  ...catalog[0],
  contentBlocks: [
    { type: "link_group", items: [{ label: "تکراری", href: "/articles/already-linked-in-body" }] },
  ],
};

const picked = Array.from(relatedArticleItems(current, catalog, 4));
assert.deepEqual(
  picked.map((item) => item.href),
  ["/articles/konkur-1405-automata-solutions", "/articles/pumping-lemma"],
  "sibling single-subject solution must rank first, lesson note second, and body-linked/merged/unrelated pages must be excluded",
);
assert.equal(picked[0].label, "پاسخ تشریحی");
assert.equal(picked[1].label, "درس‌نامه");

console.log("Related articles topic-clustering, deduplication, and merged-page filtering tests passed.");
