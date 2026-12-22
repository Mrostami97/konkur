import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. /selection-simulator interactive admission simulator: metadata bounds, schemas, empirical dataset, zero banned phrasing.
const simPage = read("../src/app/selection-simulator/page.tsx");
const simClient = read("../src/app/selection-simulator/SelectionSimulatorClient.tsx");
const simTitle = simPage.match(/const TITLE = "([^"]+)"/)?.[1] ?? "";
const simDesc = simPage.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)"/)?.[1] ?? "";

assert.ok(simTitle.includes("انتخاب رشته") && simTitle.length <= 60, `/selection-simulator title invalid (${simTitle.length}): ${simTitle}`);
assert.ok(simDesc.length >= 120 && simDesc.length <= 158, `/selection-simulator description out of bounds (${simDesc.length})`);

for (const token of [
  "rank-model-1277.json",
  '"@type": "WebApplication"',
  '"@type": "HowTo"',
  '"@type": "BreadcrumbList"',
  "faqSchemaFromPairs",
  "CiteDataBox",
  'href="/"',
]) {
  assert.ok(simPage.includes(token), `selection-simulator/page.tsx missing ${token}`);
}
assert.ok(!simPage.includes("دام تستی") && !simClient.includes("دام تستی"), "selection-simulator must never contain prohibited wording");

// 2. Full discovery & internal link wiring for /selection-simulator.
for (const [rel, needle] of [
  ["../src/app/sitemaps/pages.xml/route.ts", '"/selection-simulator"'],
  ["../src/lib/public-sitemaps.ts", 'map.set("/selection-simulator"'],
  ["../src/app/robots.ts", '"/selection-simulator"'],
  ["../src/app/llms.txt/route.ts", '"/selection-simulator"'],
  ["../src/lib/site-nav.ts", 'href: "/selection-simulator"'],
  ["../src/components/reading/ExamToolsRail.tsx", 'href: "/selection-simulator"'],
  ["../src/app/page.tsx", 'href="/selection-simulator"'],
  ["../src/app/admissions/page.tsx", 'href: "/selection-simulator"'],
  ["../src/app/universities/page.tsx", 'href="/selection-simulator"'],
  ["../src/app/rank-calculator/master-computer-engineering/page.tsx", 'href="/selection-simulator"'],
]) {
  assert.ok(read(rel).includes(needle), `${rel} missing ${needle}`);
}

// 3. 8 Phase 51 high-yield guides: unique slugs, SEO title/desc bounds, tables, 40 FAQs, upward / links, zero banned phrasing.
const gSrc = read("../src/content/phase51-final-gaps.ts");
assert.ok(!gSrc.includes("دام تستی"), "phase51-final-gaps.ts must never use prohibited phrasing");

const slugs = [...gSrc.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]);
const seoTitles = [...gSrc.matchAll(/seoTitle:\s*"([^"]+)"/g)].map((m) => m[1]);
const descs = [...gSrc.matchAll(/description:\s*\n?\s*"([^"]+)"/g)].map((m) => m[1]);
const tables = (gSrc.match(/table:\s*\{/g) || []).length;
const faqs = (gSrc.match(/question:\s*"/g) || []).length;

assert.equal(slugs.length, 8, `Expected 8 Phase 51 guides, got ${slugs.length}`);
assert.equal(new Set(slugs).size, 8, "Phase 51 guide slugs must be unique");
assert.equal(seoTitles.length, 8, `Expected 8 seoTitles, got ${seoTitles.length}`);
assert.equal(descs.length, 8, `Expected 8 descriptions, got ${descs.length}`);
assert.ok(tables >= 8, `Expected >= 8 data tables (got ${tables})`);
assert.ok(faqs >= 40, `Expected >= 40 FAQ pairs (got ${faqs})`);

for (let i = 0; i < slugs.length; i += 1) {
  assert.ok(seoTitles[i].length <= 60, `Phase 51 ${slugs[i]} seoTitle > 60 (${seoTitles[i].length}): ${seoTitles[i]}`);
  assert.ok(descs[i].length >= 120 && descs[i].length <= 158, `Phase 51 ${slugs[i]} desc out of 120..158 (${descs[i].length})`);
}

const rootLinks = (gSrc.match(/href:\s*"\/"/g) || []).length;
assert.ok(rootLinks >= 8, `Every Phase 51 guide must funnel upward to / (got ${rootLinks})`);

// 4. Share images, guide routes, sitemaps, llms.txt, homepage search, PhD hub, and Subject hubs wiring.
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
  assert.ok(read(rel).includes("phase51Guides"), `${rel} must wire phase51Guides`);
}
assert.ok(read("../src/app/phd/page.tsx").includes("phd-computer-last-45-days-sprint-bahman-1405"), "/phd hub must link 45-day Bahman 1405 sprint guide");
const subjSrc = read("../src/app/subjects/[slug]/page.tsx");
for (const slug of [
  "operating-systems-deadlock-and-bankers-algorithm-konkur-1406",
  "algorithms-greedy-mst-shortest-path-and-np-complete-1406",
  "computer-architecture-cache-mapping-and-amat-formulas-1406",
]) {
  assert.ok(subjSrc.includes(slug), `subjects/[slug]/page.tsx missing Phase 51 conceptual guide ${slug}`);
}

console.log("Phase 51 SEO tests passed: /selection-simulator interactive tool + 8 high-yield guides (8 tables, 40 FAQs), bespoke share images, and full site-wide discovery wiring verified.");
