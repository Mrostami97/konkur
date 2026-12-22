import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. ExamToolsRail channels upward `/` head-keyword anchor + 5 flagship tools across all guides, articles, and topic hubs.
const railSrc = read("../src/components/reading/ExamToolsRail.tsx");
for (const token of [
  'href="/"',
  "مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶",
  "/study-planner",
  "/rank-calculator/master-computer-engineering",
  "/gpa-calculator",
  "/percent-calculator",
  "/poster-1406",
]) {
  assert.ok(railSrc.includes(token), `ExamToolsRail.tsx missing ${token}`);
}
assert.ok(read("../src/components/EditorialPageView.tsx").includes("<ExamToolsRail"), "EditorialPageView must render ExamToolsRail");
assert.ok(read("../src/components/PublicContent.tsx").includes("<ExamToolsRail"), "PublicContent must render ExamToolsRail");
assert.ok(read("../src/app/topics/[slug]/page.tsx").includes('<ExamToolsRail variant="topic"'), "TopicPage must render ExamToolsRail");

// 2. Site-wide GUIDES_MENU no longer competes with `/` on exact head keyword «کنکور ارشد کامپیوتر ۱۴۰۶».
const navSrc = read("../src/lib/site-nav.ts");
assert.ok(
  navSrc.includes('href: "/guides/master-computer-engineering-1406", label: "راهنمای مجموعهٔ ۱۲۷۷ (مهندسی کامپیوتر)"'),
  "site-nav.ts must differentiate 1277 guide label so / owns the head keyword",
);
assert.ok(navSrc.includes('href: "/universities"'), "site-nav.ts missing /universities");

// 3. Curated /universities directory hub: title/desc bounds, schemas, comparisons, 16 university guides, upward / link, zero banned wording.
const uniSrc = read("../src/app/universities/page.tsx");
const titleMatch = uniSrc.match(/UNIVERSITIES_PAGE_TITLE\s*=\s*"([^"]+)"/);
const descMatch = uniSrc.match(/UNIVERSITIES_PAGE_DESCRIPTION\s*=\s*\n?\s*"([^"]+)"/);
assert.ok(titleMatch && titleMatch[1].length <= 60, `/universities title invalid (${titleMatch?.[1]?.length})`);
assert.ok(descMatch && descMatch[1].length >= 120 && descMatch[1].length <= 158, `/universities description out of range (${descMatch?.[1]?.length})`);
for (const token of [
  '"@type": "CollectionPage"',
  '"@type": "ItemList"',
  '"@type": "BreadcrumbList"',
  "faqSchemaFromPairs",
  "CiteDataBox",
  "/guides/amirkabir-vs-iust-vs-beheshti-computer-master",
  "/guides/ferdowsi-vs-iut-vs-shiraz-vs-tabriz-computer-master",
  "/guides/master-computer-shahed-university",
  "/guides/master-computer-azad-science-and-research",
  'href="/"',
]) {
  assert.ok(uniSrc.includes(token), `/universities/page.tsx missing ${token}`);
}
assert.ok(!uniSrc.includes("دام تستی"), "/universities must not contain prohibited wording");

// 4. Discovery wiring across pages.xml, public-sitemaps, robots.ts, llms.txt, and Homepage / body links.
assert.ok(read("../src/app/sitemaps/pages.xml/route.ts").includes('"/universities"'), "pages.xml missing /universities");
assert.ok(read("../src/lib/public-sitemaps.ts").includes('"/universities"'), "public-sitemaps.ts missing /universities lastmod");
assert.ok(read("../src/app/robots.ts").includes('"/universities"'), "robots.ts missing /universities");
assert.ok(read("../src/app/llms.txt/route.ts").includes('"/universities"'), "llms.txt missing /universities");
const homeSrc = read("../src/app/page.tsx");
assert.ok(homeSrc.includes('href="/gpa-calculator"'), "Homepage body must link directly to /gpa-calculator");
assert.ok(homeSrc.includes('href="/universities"'), "Homepage body must link directly to /universities");

console.log("Phase 49 SEO tests passed: site-wide ExamToolsRail upward / mesh, anti-cannibalization nav consolidation, and curated /universities hub verified.");
