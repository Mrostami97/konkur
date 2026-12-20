import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import ts from "typescript";

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (rel) => readFileSync(path.join(here, rel), "utf8");

function loadTs(rel, imports = {}) {
  const source = read(rel);
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const mod = { exports: {} };
  const require = (name) => {
    assert.ok(Object.hasOwn(imports, name), `Unexpected dependency in ${rel}: ${name}`);
    return imports[name];
  };
  vm.runInNewContext(`(function (exports, module, require) { ${outputText}\n})(module.exports, module, require);`, {
    module: mod,
    require,
  });
  return mod.exports;
}

const phase37 = loadTs("../src/content/phase37-university-guides.ts");
const phase36 = loadTs("../src/content/phase36-guides.ts");
const phase35 = loadTs("../src/content/phase35-phd-guides.ts");
const phase33 = loadTs("../src/content/phase33-guides.ts");
const editorial = loadTs("../src/content/editorial.ts");
const phase17 = JSON.parse(read("../src/content/phase17-corpus.json"));

const existingSlugs = new Set([
  ...editorial.guides.map((g) => g.slug),
  ...editorial.articles.map((a) => a.slug),
  ...phase33.phase33Guides.map((g) => g.slug),
  ...phase35.phase35PhdGuides.map((g) => g.slug),
  ...phase36.phase36Guides.map((g) => g.slug),
  ...phase17.pages.map((p) => p.slug),
]);

const list = phase37.phase37UniversityGuides;
assert.equal(list.length, 16, `Expected 16 Phase 37 university guides, got ${list.length}`);

const shareImageSrc = read("../src/lib/subject-share-image.ts");
const guidePathsSrc = read("../src/lib/guide-paths.ts");
const seen = new Set();
let totalTables = 0;
let totalFaqs = 0;

for (const g of list) {
  assert.ok(!seen.has(g.slug), `Duplicate Phase 37 slug: ${g.slug}`);
  seen.add(g.slug);
  assert.ok(!existingSlugs.has(g.slug), `Slug collision with existing content: ${g.slug}`);
  assert.ok(g.seoTitle.length <= 60, `${g.slug} seoTitle > 60 chars (${g.seoTitle.length})`);
  assert.ok(
    g.description.length >= 120 && g.description.length <= 158,
    `${g.slug} description out of 120..158 range (${g.description.length})`,
  );
  assert.ok(g.quickAnswer && g.quickAnswer.length >= 100, `${g.slug} quickAnswer too short`);
  assert.ok((g.faq?.length ?? 0) >= 5, `${g.slug} must have >= 5 FAQs`);
  totalFaqs += g.faq.length;
  const tables = g.sections.filter((s) => Boolean(s.table)).length;
  assert.ok(tables >= 1, `${g.slug} must include >= 1 structured table`);
  totalTables += tables;
  assert.ok((g.sources?.length ?? 0) >= 2, `${g.slug} must cite >= 2 official sources`);
  assert.ok(shareImageSrc.includes(`"${g.slug}"`), `${g.slug} missing bespoke share image mapping`);
  assert.ok(guidePathsSrc.includes(`"${g.slug}"`), `${g.slug} missing from guide-paths.ts`);
  assert.ok(!JSON.stringify(g).includes("دام تستی"), `${g.slug} must not use «دام تستی» wording`);
}

assert.ok(
  read("../src/app/guides/[slug]/page.tsx").includes("findPhase37UniversityGuide") &&
    read("../src/app/guides/[slug]/page.tsx").includes("phase37UniversityGuides"),
  "/guides/[slug] must serve Phase 37 university guides",
);
assert.ok(read("../src/app/guides/page.tsx").includes("phase37UniversityGuides"), "/guides hub must list Phase 37 guides");
assert.ok(read("../src/lib/public-sitemaps.ts").includes("phase37UniversityGuides"), "guides.xml must include Phase 37 guides");
assert.ok(read("../src/app/llms.txt/route.ts").includes("phase37UniversityGuides"), "llms.txt must list Phase 37 guides");
assert.ok(read("../src/app/page.tsx").includes("phase37UniversityGuides"), "Homepage search must index Phase 37 guides");
assert.ok(read("../src/app/admissions/page.tsx").includes("master-computer-azad-science-and-research"), "/admissions must feature Azad & Pardis guides");

console.log(
  `Phase 37 SEO tests passed: ${list.length} State/Azad/Pardis university profile guides (${totalTables} tables, ${totalFaqs} FAQs), bespoke share images, and full discovery wiring verified.`,
);
