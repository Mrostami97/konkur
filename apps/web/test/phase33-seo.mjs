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
    assert.ok(Object.hasOwn(imports, name), `Unexpected dependency in ${path}: ${name}`);
    return imports[name];
  };
  vm.runInNewContext(`(function (exports, module, require) { ${outputText}\n})(module.exports, module, require);`, {
    module,
    require,
  });
  return module.exports;
}

const phase33 = loadTs("../src/content/phase33-guides.ts");
const editorialSrc = readFileSync(new URL("../src/content/editorial.ts", import.meta.url), "utf8");
const guideSlugSrc = readFileSync(new URL("../src/app/guides/[slug]/page.tsx", import.meta.url), "utf8");
const guidesHubSrc = readFileSync(new URL("../src/app/guides/page.tsx", import.meta.url), "utf8");
const sitemapsSrc = readFileSync(new URL("../src/lib/public-sitemaps.ts", import.meta.url), "utf8");
const llmsSrc = readFileSync(new URL("../src/app/llms.txt/route.ts", import.meta.url), "utf8");
const homeSrc = readFileSync(new URL("../src/app/page.tsx", import.meta.url), "utf8");
const shareImgSrc = readFileSync(new URL("../src/lib/subject-share-image.ts", import.meta.url), "utf8");
const admissionsSrc = readFileSync(new URL("../src/app/admissions/page.tsx", import.meta.url), "utf8");
const reportCardsSrc = readFileSync(new URL("../src/app/report-cards/page.tsx", import.meta.url), "utf8");

// 1. Validate editorialDateIso supports Azar 1405 dates cleanly.
const editorial = loadTs("../src/content/editorial.ts", {
  "./phase11": { phase11Guides: [], phase11Subjects: [], phase11Syllabi: {} },
  "./evidence-rebuilds": { evidenceRebuildArticles: [] },
});
assert.equal(editorial.editorialDateIso("۱۴۰۵-۰۹-۲۹"), "2026-12-20", "editorialDateIso must map 29 Azar 1405 to 2026-12-20");

// 2. All 13 Phase 33 gap guides meet strict SEO, table, FAQ, source, and internal-link quality bars.
const list = phase33.phase33Guides;
assert.equal(list.length, 13, "Expected 13 Phase 33 competitor-gap guides");
const slugs = new Set();
let totalTables = 0;
let totalFaqs = 0;

for (const g of list) {
  assert.match(g.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `Invalid slug ${g.slug}`);
  assert.ok(!slugs.has(g.slug), `Duplicate slug ${g.slug}`);
  slugs.add(g.slug);

  assert.ok(g.seoTitle.length >= 25 && g.seoTitle.length <= 60, `${g.slug} seoTitle out of bounds (${g.seoTitle.length})`);
  assert.ok(g.description.length >= 120 && g.description.length <= 158, `${g.slug} description out of bounds (${g.description.length})`);
  assert.ok(g.quickAnswer && g.quickAnswer.length >= 150, `${g.slug} needs substantial quickAnswer`);
  assert.ok(g.sections.length >= 3, `${g.slug} must have >= 3 sections`);

  const tables = g.sections.filter((s) => Boolean(s.table));
  assert.ok(tables.length >= 1, `${g.slug} must include at least 1 structured HTML comparison/data table`);
  for (const s of tables) {
    assert.ok(s.table.headers.length >= 3, `${g.slug} table needs >= 3 columns`);
    assert.ok(s.table.rows.length >= 3, `${g.slug} table needs >= 3 rows`);
    for (const row of s.table.rows) {
      assert.equal(row.length, s.table.headers.length, `${g.slug} table row width mismatch`);
    }
  }
  totalTables += tables.length;

  assert.ok(Array.isArray(g.faq) && g.faq.length >= 5, `${g.slug} must include >= 5 FAQPage Q&As`);
  totalFaqs += g.faq.length;

  assert.ok(Array.isArray(g.sources) && g.sources.length >= 2, `${g.slug} must declare >= 2 sources`);
  assert.ok(Array.isArray(g.relatedLinks) && g.relatedLinks.length >= 4, `${g.slug} must include >= 4 relatedLinks`);
  assert.equal(editorial.editorialDateIso(g.publishedAt), "2026-12-20", `${g.slug} publishedAt must resolve to 2026-12-20`);
  assert.ok(shareImgSrc.includes(`"${g.slug}":`), `${g.slug} must be mapped in GUIDE_SHARE_SUBJECT_SLUGS for bespoke 1200x675 OG/Image Sitemap`);
}

// 3. Ensure Phase 33 guides are wired into routing, hub, sitemap, llms.txt, home search, admissions & report-cards.
assert.ok(guideSlugSrc.includes("findPhase33Guide") && guideSlugSrc.includes("phase33Guides"), "/guides/[slug] must serve Phase 33 guides");
assert.ok(guidesHubSrc.includes("phase33Guides"), "/guides hub must list Phase 33 guides");
assert.ok(sitemapsSrc.includes("phase33Guides"), "guides.xml sitemap must advertise all Phase 33 guides");
assert.ok(llmsSrc.includes("phase33Guides"), "/llms.txt must list all Phase 33 guides");
assert.ok(homeSrc.includes("phase33Guides"), "Homepage HeroSearch must index Phase 33 guides");
assert.ok(admissionsSrc.includes("/guides/master-computer-azad-university"), "/admissions must link to Azad University guide");
assert.ok(admissionsSrc.includes("/guides/master-exam-disqualification-1406"), "/admissions must link to 1406 disqualification guide");
assert.ok(reportCardsSrc.includes("/guides/master-computer-provincial-state-universities"), "/report-cards must link to 16 provincial state universities guide");
assert.ok(editorialSrc.includes("1405-09-"), "editorialDateIso must support Azar 1405 dates");

console.log(
  `Phase 33 SEO tests passed: ${list.length} gap guides, ${totalTables} data tables, ${totalFaqs} FAQPage pairs, bespoke share images, sitemap/llms.txt/admissions wiring verified.`,
);
