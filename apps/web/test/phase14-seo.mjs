import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ts = require("typescript");

function loadTs(relativePath, replacements = []) {
  return readFile(new URL(relativePath, import.meta.url), "utf8").then(async (raw) => {
    let source = raw;
    for (const [pattern, replacement] of replacements) {
      source = source.replace(pattern, replacement);
    }
    const js = ts.transpileModule(source, {
      compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 },
    }).outputText;
    return import(`data:text/javascript;base64,${Buffer.from(js).toString("base64")}`);
  });
}

// 1. Verify SVG icon sprite integrity & zero inline path duplication in SubjectIcon.tsx.
const subjectIconSrc = await readFile(new URL("../src/components/SubjectIcon.tsx", import.meta.url), "utf8");
assert.ok(!subjectIconSrc.includes("<path"), "SubjectIcon.tsx must reference the shared sprite instead of inlining SVG paths");
assert.ok(subjectIconSrc.includes("/icons/solar-sprite.v1.svg"), "SubjectIcon.tsx must point at solar-sprite.v1.svg");

const spriteXml = await readFile(new URL("../public/icons/solar-sprite.v1.svg", import.meta.url), "utf8");
assert.ok(spriteXml.includes('xmlns="http://www.w3.org/2000/svg"'), "sprite must declare the SVG namespace");
const symbolIds = [...spriteXml.matchAll(/<symbol id="glyph-([^"]+)" viewBox="0 0 24 24">/g)].map((m) => m[1]);
assert.equal(new Set(symbolIds).size, symbolIds.length, "sprite symbol ids must be unique");
assert.ok(symbolIds.length >= 45, "sprite must contain all Solar Bold Duotone symbols");

const symbolMapMatch = subjectIconSrc.match(/export const GLYPH_SYMBOLS = \{([\s\S]*?)\} as const;/);
assert.ok(symbolMapMatch, "GLYPH_SYMBOLS map must be exported");
const referencedIds = [...symbolMapMatch[1].matchAll(/:\s*"([^"]+)"/g)].map((m) => m[1]);
for (const id of referencedIds) {
  assert.ok(symbolIds.includes(id), `GLYPH_SYMBOLS references missing symbol id: ${id}`);
}

// 2. Verify buildSubjectShareImageMap selects only >= 1000x500 budget charts.
const shareMod = await loadTs("../src/lib/subject-share-image.ts", [
  [/import \{ cache \} from "react";\r?\n/, "const cache = (fn) => fn;\n"],
  [/import \{ PUBLIC_PAGE_REVALIDATE, apiGetPublic \} from "\.\/api";\r?\n/, "const PUBLIC_PAGE_REVALIDATE = 60;\nconst apiGetPublic = async () => [];\n"],
  [
    /import \{ absoluteMediaUrl, absoluteUrl, type PageShareImage \} from "\.\/seo";\r?\n/,
    'const absoluteUrl = (p) => `https://kunkurcomputer.ir${p.startsWith("/") ? p : "/" + p}`;\nconst absoluteMediaUrl = (p) => /^https?:\\/\\//i.test(p) ? p : absoluteUrl(p.startsWith("/media/") ? `/api${p}` : p);\n',
  ],
]);
const chartMap = shareMod.buildSubjectShareImageMap(
  [
    {
      slug: "automata-questions-per-year",
      title: "بودجه‌بندی نظریه",
      assets: [
        { media_key: "small", checksum: "sha256:aaaa", width: 400, height: 300 },
        { media_key: "chart", checksum: "sha256:bbbb", width: 1200, height: 675 },
      ],
    },
    {
      slug: "exam-1405-analysis",
      title: "تحلیل آزمون",
      assets: [{ media_key: "chart", checksum: "sha256:cccc", width: 1200, height: 675 }],
    },
    {
      slug: "english-questions-per-year",
      title: "زبان",
      assets: [{ media_key: "tiny", checksum: "sha256:dddd", width: 600, height: 400 }],
    },
  ],
  new Map([["automata", "نظریه زبان‌ها و ماشین‌ها"]]),
);
assert.equal(chartMap.size, 1, "only budget articles with a >= 1000x500 chart qualify");
assert.deepEqual(chartMap.get("automata"), {
  url: "https://kunkurcomputer.ir/api/media/bbbb",
  width: 1200,
  height: 675,
  alt: "بودجه‌بندی سؤالات نظریه زبان‌ها و ماشین‌ها در کنکور ارشد کامپیوتر",
});

// 3. Verify buildSubjectFaq emits clean, data-backed, LaTeX-free Q&As.
const faqSchemaRaw = await readFile(new URL("../src/lib/faq-schema.ts", import.meta.url), "utf8");
const faqSchemaJs = ts.transpileModule(faqSchemaRaw, {
  compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 },
}).outputText;
const faqSchemaUrl = `data:text/javascript;base64,${Buffer.from(faqSchemaJs).toString("base64")}`;

const formatRaw = await readFile(new URL("../src/lib/format.ts", import.meta.url), "utf8");
const formatJs = ts.transpileModule(formatRaw, {
  compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 },
}).outputText;
const formatUrl = `data:text/javascript;base64,${Buffer.from(formatJs).toString("base64")}`;

const subjectFaqMod = await loadTs("../src/lib/subject-faq.ts", [
  [/from "\.\/faq-schema"/, `from "${faqSchemaUrl}"`],
  [/from "\.\/format"/, `from "${formatUrl}"`],
]);
const faq = subjectFaqMod.buildSubjectFaq({
  title: "داده‌ساختارها و الگوریتم‌ها",
  quickAnswer: "درس محوری با پیچیدگی $O(n \\log n)$ در بستهٔ تخصصی.",
  placementSummaries: ["مجموعهٔ ۱۲۷۷ (مهندسی کامپیوتر) در بستهٔ «تخصصی» با ضریب ۴"],
  syllabusTitles: ["درخت‌ها", "گراف‌ها", "الگوریتم‌های حریصانه"],
  prerequisiteTitles: ["مبانی کامپیوتر و برنامه‌سازی", "ریاضیات گسسته"],
  sampleCount: 6,
  hasBank: true,
});
assert.equal(faq.length, 4);
for (const item of faq) {
  assert.ok(item.question.endsWith("؟"), `FAQ question must end with Persian question mark: ${item.question}`);
  assert.ok(!item.answer.includes("$") && !/\\[A-Za-z]+/.test(item.answer), `FAQ answer must be clean plain text: ${item.answer}`);
}
assert.match(faq[1].answer, /۳ فصل/);
assert.match(faq[3].answer, /۶ تست/);

console.log("Phase 14 SEO unit tests passed: SVG sprite symbols, bespoke subject share images, and subject FAQs verified.");
