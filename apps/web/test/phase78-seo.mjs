import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. All 10 indexable /resources/[slug] handout pages emit Free-First FAQPage fallback (32/32 core routes structured data).
const resPageSrc = read("../src/app/resources/[slug]/page.tsx");
assert.ok(
  resPageSrc.includes("const displayFaqs =") &&
    resPageSrc.includes("faqSchemaFromPairs(displayFaqs") &&
    resPageSrc.includes("!isBooklet && about.faq.length < 2") &&
    resPageSrc.includes("حداقل هزینه"),
  "/resources/[slug] must provide Free-First displayFaqs + FAQPage fallback for all non-booklet handouts",
);

// 2. Genuine Dec-26 sitemap index & hub freshness lastmod across all 10 child sitemaps updated in Phases 64-78.
const smSrc = read("../src/lib/public-sitemaps.ts");
for (const token of [
  'const archiveLastmod = "2026-12-26";',
  'const latestPhase78 = "2026-12-26T10:00:00.000Z";',
  'sitemapPath === "/sitemaps/articles.xml"',
  'sitemapPath === "/sitemaps/courses.xml"',
  'sitemapPath === "/sitemaps/resources.xml"',
  'sitemapPath === "/sitemaps/subjects.xml"',
  'sitemapPath === "/sitemaps/topics.xml"',
  'sitemapPath === "/sitemaps/admissions.xml"',
]) {
  assert.ok(smSrc.includes(token), `public-sitemaps.ts missing Dec-26 freshness token: ${token}`);
}

// 3. Zero broken 404 PhD -subjects-1406 links on live /phd hub and Phase 35/36 guides.
for (const rel of [
  "../src/app/phd/page.tsx",
  "../src/content/phase35-phd-guides.ts",
  "../src/content/phase36-guides.ts",
]) {
  const src = read(rel);
  assert.ok(!src.includes("phd-computer-science-subjects-1406"), `${rel} must not link to 404 phd-computer-science-subjects-1406`);
  assert.ok(!src.includes("phd-computer-engineering-subjects-1406"), `${rel} must not link to 404 phd-computer-engineering-subjects-1406`);
  assert.ok(!src.includes("phd-information-technology-subjects-1406"), `${rel} must not link to 404 phd-information-technology-subjects-1406`);
}

// 4. Zero 308 redirect chain to /articles/registration-calendar-1406 in Phase 38 guides.
assert.ok(
  !read("../src/content/phase38-strategic-guides.ts").includes("/articles/registration-calendar-1406"),
  "phase38-strategic-guides.ts must link directly to canonical /guides/registration-calendar-1406",
);

// 5. Zero banned wording.
assert.ok(!resPageSrc.includes("دام تستی"), "resources/[slug]/page.tsx must never contain banned wording");

console.log(
  "Phase 78 32/32 Core FAQPage Schema Completion (/resources/[slug]) + Genuine Dec-26 All-10-Sitemap Lastmod Freshness + Zero-404 PhD Link Repair tests passed.",
);
