import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. /subject-planner interactive subject ROI & skip-strategy builder: SEO bounds, schemas, isolated CSS, zero banned phrasing.
const spPage = read("../src/app/subject-planner/page.tsx");
const spClient = read("../src/app/subject-planner/SubjectPlannerClient.tsx");
const spCss = read("../src/app/subject-planner/subject-planner.css");
const spTitle = spPage.match(/const TITLE = "([^"]+)"/)?.[1] ?? "";
const spDesc = spPage.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)"/)?.[1] ?? "";

assert.ok(spTitle.includes("حذف درس") && spTitle.length <= 60, `/subject-planner title invalid (${spTitle.length}): ${spTitle}`);
assert.ok(spDesc.length >= 120 && spDesc.length <= 158, `/subject-planner description out of bounds (${spDesc.length})`);
assert.ok(!spCss.includes(".sp-"), "subject-planner.css must use isolated .sjp- classes (never collide with study-planner .sp-)");

for (const token of [
  '"@type": "WebApplication"',
  '"@type": "HowTo"',
  '"@type": "BreadcrumbList"',
  "faqSchemaFromPairs",
  "CiteDataBox",
  'href="/"',
]) {
  assert.ok(spPage.includes(token), `subject-planner/page.tsx missing ${token}`);
}
assert.ok(!spPage.includes("دام تستی") && !spClient.includes("دام تستی"), "subject-planner must never contain prohibited wording");

// Verify all 11 official 1406 Set 1277 subjects are present in /subject-planner.
for (const slug of [
  "data-structures-algorithms",
  "operating-systems",
  "digital-logic",
  "computer-architecture",
  "programming-fundamentals",
  "automata",
  "artificial-intelligence",
  "discrete-math",
  "linear-algebra",
  "statistics",
  "english",
]) {
  assert.ok(spPage.includes(`"${slug}"`), `subject-planner missing official 1406 subject ${slug}`);
}

// 2. Full site-wide discovery & link wiring for /subject-planner.
for (const [rel, needle] of [
  ["../src/app/sitemaps/pages.xml/route.ts", '"/subject-planner"'],
  ["../src/lib/public-sitemaps.ts", 'map.set("/subject-planner"'],
  ["../src/app/robots.ts", '"/subject-planner"'],
  ["../src/app/llms.txt/route.ts", '"/subject-planner"'],
  ["../src/lib/site-nav.ts", 'href: "/subject-planner"'],
  ["../src/components/reading/ExamToolsRail.tsx", 'href: "/subject-planner"'],
  ["../src/app/page.tsx", 'href="/subject-planner"'],
  ["../src/app/study-planner/page.tsx", 'href="/subject-planner"'],
  ["../src/app/subjects/[slug]/page.tsx", 'href="/subject-planner"'],
  ["../src/app/articles/[slug]/page.tsx", '"konkur-1405-computer-engineering-solutions":'],
]) {
  assert.ok(read(rel).includes(needle), `${rel} missing ${needle}`);
}

// 3. 6 Phase 52 high-yield guides: unique slugs, SEO title/desc bounds, 6+ tables, 30+ FAQs, upward / links, zero banned wording.
const gSrc = read("../src/content/phase52-roi-and-registration.ts");
assert.ok(!gSrc.includes("دام تستی"), "phase52-roi-and-registration.ts must never use prohibited phrasing");

const slugs = [...gSrc.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]);
const seoTitles = [...gSrc.matchAll(/seoTitle:\s*"([^"]+)"/g)].map((m) => m[1]);
const descs = [...gSrc.matchAll(/description:\s*\n?\s*"([^"]+)"/g)].map((m) => m[1]);
const tables = (gSrc.match(/table:\s*\{/g) || []).length;
const faqs = (gSrc.match(/question:\s*"/g) || []).length;

assert.equal(slugs.length, 6, `Expected 6 Phase 52 guides, got ${slugs.length}`);
assert.equal(new Set(slugs).size, 6, "Phase 52 guide slugs must be unique");
assert.equal(seoTitles.length, 6);
assert.equal(descs.length, 6);
assert.ok(tables >= 6, `Expected >= 6 data tables (got ${tables})`);
assert.ok(faqs >= 30, `Expected >= 30 FAQ pairs (got ${faqs})`);

for (let i = 0; i < slugs.length; i += 1) {
  assert.ok(seoTitles[i].length <= 60, `Phase 52 ${slugs[i]} seoTitle > 60 (${seoTitles[i].length}): ${seoTitles[i]}`);
  assert.ok(descs[i].length >= 120 && descs[i].length <= 158, `Phase 52 ${slugs[i]} desc out of 120..158 (${descs[i].length})`);
}

const rootLinks = (gSrc.match(/href:\s*"\/"/g) || []).length;
assert.ok(rootLinks >= 6, `Every Phase 52 guide must funnel upward to / (got ${rootLinks})`);

// 4. Share images, guide routes, sitemaps, llms.txt, homepage search, and subject conceptual hub links.
const shareSrc = read("../src/lib/subject-share-image.ts");
for (const slug of slugs) {
  assert.ok(shareSrc.includes(`"${slug}"`), `subject-share-image.ts missing bespoke mapping for ${slug}`);
}
for (const rel of [
  "../src/app/guides/[slug]/page.tsx",
  "../src/app/guides/page.tsx",
  "../src/lib/public-sitemaps.ts",
  "../src/app/llms.txt/route.ts",
  "../src/app/page.tsx",
]) {
  assert.ok(read(rel).includes("phase52Guides"), `${rel} must wire phase52Guides`);
}

const subjSrc = read("../src/app/subjects/[slug]/page.tsx");
for (const slug of [
  "digital-logic-sequential-circuits-counters-and-fsm-1406",
  "computer-architecture-pipeline-hazards-and-speedup-1406",
  "probability-bayes-distributions-and-expectation-konkur-1406",
  "automata-pumping-lemma-and-chomsky-hierarchy-konkur-1406",
]) {
  assert.ok(subjSrc.includes(slug), `subjects/[slug]/page.tsx missing Phase 52 conceptual guide ${slug}`);
}

console.log("Phase 52 SEO tests passed: /subject-planner interactive ROI/skip tool + 6 high-yield guides (6 tables, 30 FAQs), isolated CSS, bespoke share images, and full site-wide discovery wiring verified.");
