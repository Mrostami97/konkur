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

// 1. Validate /phd flagship hub metadata, JSON-LD, calculator, and official 1406 rules
const phdPageSrc = read("../src/app/phd/page.tsx");
const titleMatch = phdPageSrc.match(/const PHD_TITLE =\s*"([^"]+)"/);
const descMatch = phdPageSrc.match(/const PHD_DESCRIPTION =\s*"([^"]+)"/);
assert.ok(titleMatch && descMatch, "PHD_TITLE and PHD_DESCRIPTION must be declared in /phd/page.tsx");
assert.ok(titleMatch[1].length <= 60, `PHD_TITLE exceeds 60 chars (${titleMatch[1].length})`);
assert.ok(
  descMatch[1].length >= 120 && descMatch[1].length <= 158,
  `PHD_DESCRIPTION must be 120..158 chars (got ${descMatch[1].length})`,
);
for (const token of [
  '"@type": "WebApplication"',
  '"@type": "Dataset"',
  "creator: datasetCreator()",
  'license: absoluteUrl("/source-policy")',
  "faqSchemaFromPairs",
  "<PhdScoreCalculator />",
  "<CiteDataBox",
  "۱۶ بهمن ۱۴۰۵",
  "۲۳۵۴",
  "۲۳۵۸",
  "۲۲۴۷",
]) {
  assert.ok(phdPageSrc.includes(token), `/phd/page.tsx missing required element: ${token}`);
}

const calcSrc = read("../src/app/phd/PhdScoreCalculator.tsx");
assert.ok(
  calcSrc.includes("kc_phd_calc_v1") &&
    calcSrc.includes("2027-02-05T08:00:00+03:30") &&
    calcSrc.includes('"educational-research"') &&
    calcSrc.includes('"research-only"'),
  "PhdScoreCalculator must support written 1-5-5, 50/50 and 30/70 simulation, and live 16 Bahman countdown",
);

// 2. Validate 6 Phase 35 PhD 1406 guides (zero overlap, strict SEO lengths, tables, FAQs, share images)
const phase35 = loadTs("../src/content/phase35-phd-guides.ts");
const phase33 = loadTs("../src/content/phase33-guides.ts");
const editorial = loadTs("../src/content/editorial.ts");
const phase17 = JSON.parse(read("../src/content/phase17-corpus.json"));

const existingSlugs = new Set([
  ...editorial.guides.map((g) => g.slug),
  ...editorial.articles.map((a) => a.slug),
  ...phase33.phase33Guides.map((g) => g.slug),
  ...phase17.pages.map((p) => p.slug),
]);

const list = phase35.phase35PhdGuides;
assert.equal(list.length, 7, `Expected 7 Phase 35 PhD guides, got ${list.length}`);

let totalTables = 0;
let totalFaqs = 0;
const shareImageSrc = read("../src/lib/subject-share-image.ts");
const seen = new Set();

for (const g of list) {
  assert.ok(!seen.has(g.slug), `Duplicate Phase 35 slug: ${g.slug}`);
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
  assert.ok(!JSON.stringify(g).includes("دام تستی"), `${g.slug} must not use «دام تستی» wording`);
}

// 3. Validate wiring across guides/[slug], guides hub, guide-paths, sitemaps, llms.txt, nav, home, programs, admissions, bank
const guideSlugSrc = read("../src/app/guides/[slug]/page.tsx");
assert.ok(
  guideSlugSrc.includes("findPhase35PhdGuide") &&
    guideSlugSrc.includes("phase35PhdGuides") &&
    !guideSlugSrc.includes("پنجشنبه ۱۶ بهمن ۱۴۰۵"),
  "/guides/[slug] must serve Phase 35 PhD guides and state Friday 16 Bahman 1405 accurately",
);
assert.ok(read("../src/app/guides/page.tsx").includes("phase35PhdGuides"), "/guides hub must list Phase 35 PhD guides");
assert.ok(read("../src/lib/public-sitemaps.ts").includes("phase35PhdGuides"), "guides.xml must include Phase 35 PhD guides");
assert.ok(read("../src/app/sitemaps/pages.xml/route.ts").includes('"/phd"'), "pages.xml must include /phd");
assert.ok(
  read("../src/app/llms.txt/route.ts").includes("phase35PhdGuides") &&
    read("../src/app/llms.txt/route.ts").includes('"/phd"'),
  "llms.txt must list /phd and all Phase 35 PhD guides",
);
assert.ok(read("../src/lib/site-nav.ts").includes('href: "/phd"'), "site-nav.ts must link directly to /phd");
assert.ok(
  read("../src/app/page.tsx").includes("phase35PhdGuides") &&
    read("../src/app/page.tsx").includes('href: "/phd"'),
  "Homepage must feature /phd and index Phase 35 PhD guides",
);

// 4. Validate /programs PhD readiness + admissions.ts PhD exam sets + /questions/subjects supplementary links
const admissionsLib = loadTs("../src/lib/admissions.ts");
for (const phdCode of ["2354", "2358", "2247"]) {
  assert.ok(
    admissionsLib.EXAM_SETS.some((s) => s.code === phdCode),
    `admissions.ts EXAM_SETS must recognize PhD set ${phdCode}`,
  );
}
const programsSrc = read("../src/app/programs/page.tsx");
assert.ok(
  programsSrc.includes("/admissions/catalog?degree=") && programsSrc.includes("/programs?degree=phd"),
  "/programs must support degree=phd switching and load PhD catalog once uploaded",
);
assert.ok(read("../src/app/admissions/page.tsx").includes('href: "/phd"'), "/admissions must link to /phd");
const bankSubjectsSrc = read("../src/app/questions/subjects/page.tsx");
assert.ok(
  bankSubjectsSrc.includes("/subjects/software-engineering#quick-review") &&
    bankSubjectsSrc.includes("/subjects/it-management#quick-review"),
  "/questions/subjects must surface quick-review paths for software-engineering and it-management",
);

console.log(
  `Phase 35 SEO tests passed: /phd hub + calculator, ${list.length} PhD guides (${totalTables} tables, ${totalFaqs} FAQs), PhD /programs readiness, and full discovery wiring verified.`,
);
