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

const phase38 = loadTs("../src/content/phase38-strategic-guides.ts");
const phase37 = loadTs("../src/content/phase37-university-guides.ts");
const phase36 = loadTs("../src/content/phase36-guides.ts");
const phase35 = loadTs("../src/content/phase35-phd-guides.ts");
const phase33 = loadTs("../src/content/phase33-guides.ts");
const editorial = loadTs("../src/content/editorial.ts");
const phase12 = JSON.parse(read("../src/content/phase12-corpus.json"));
const phase13 = JSON.parse(read("../src/content/phase13-corpus.json"));
const phase14 = JSON.parse(read("../src/content/phase14-resource-corpus.json"));
const phase17 = JSON.parse(read("../src/content/phase17-corpus.json"));

const existingSlugs = new Set([
  ...editorial.guides.map((g) => g.slug),
  ...editorial.articles.map((a) => a.slug),
  ...phase33.phase33Guides.map((g) => g.slug),
  ...phase35.phase35PhdGuides.map((g) => g.slug),
  ...phase36.phase36Guides.map((g) => g.slug),
  ...phase37.phase37UniversityGuides.map((g) => g.slug),
  ...(phase12.pages ?? []).map((p) => p.slug),
  ...(phase13.pages ?? []).map((p) => p.slug),
  ...(phase14.pages ?? []).map((p) => p.slug),
  ...phase17.pages.map((p) => p.slug),
]);

const list = phase38.phase38StrategicGuides;
assert.equal(list.length, 14, `Expected 14 Phase 38 strategic guides, got ${list.length}`);

const shareImageSrc = read("../src/lib/subject-share-image.ts");
const guidePathsSrc = read("../src/lib/guide-paths.ts");
const seen = new Set();
let totalTables = 0;
let totalFaqs = 0;

for (const g of list) {
  assert.ok(!seen.has(g.slug), `Duplicate Phase 38 slug: ${g.slug}`);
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
  read("../src/app/guides/[slug]/page.tsx").includes("findPhase38StrategicGuide") &&
    read("../src/app/guides/[slug]/page.tsx").includes("phase38StrategicGuides"),
  "/guides/[slug] must serve Phase 38 strategic guides",
);
assert.ok(read("../src/app/guides/page.tsx").includes("phase38StrategicGuides"), "/guides hub must list Phase 38 guides");
assert.ok(read("../src/lib/public-sitemaps.ts").includes("phase38StrategicGuides"), "guides.xml must include Phase 38 guides");
assert.ok(read("../src/app/llms.txt/route.ts").includes("phase38StrategicGuides"), "llms.txt must list Phase 38 guides");
assert.ok(read("../src/app/page.tsx").includes("phase38StrategicGuides"), "Homepage search must index Phase 38 guides");
assert.ok(
  read("../src/app/admissions/page.tsx").includes("master-computer-period-types-comparison-1406") &&
    read("../src/app/admissions/page.tsx").includes("master-computer-top-nonprofit-universities-1406"),
  "/admissions must feature period types comparison & top nonprofit guides",
);

console.log(
  `Phase 38 SEO tests passed: ${list.length} strategic/orientation/nonprofit/conceptual guides (${totalTables} tables, ${totalFaqs} FAQs), bespoke share images, and full discovery wiring verified.`,
);
