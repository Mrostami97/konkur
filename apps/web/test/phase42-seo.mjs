import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (rel) => readFileSync(path.join(here, rel), "utf8");

// 1. /percent-calculator page & client component verify title/description length, schemas, zero "دام تستی", and CiteDataBox.
const pageSrc = read("../src/app/percent-calculator/page.tsx");
const clientSrc = read("../src/app/percent-calculator/PercentCalculatorClient.tsx");

const title = pageSrc.match(/const TITLE = "([^"]+)"/)?.[1] ?? "";
const desc = pageSrc.match(/const DESCRIPTION =\s*"([^"]+)"/)?.[1] ?? "";
assert.ok(title.length > 0 && title.length <= 60, `/percent-calculator title must be <= 60 chars (${title.length})`);
assert.ok(desc.length >= 120 && desc.length <= 158, `/percent-calculator description must be 120..158 chars (${desc.length})`);
for (const token of ["WebApplication", "faqSchemaFromPairs", "BreadcrumbList", "<CiteDataBox", "10.5281/zenodo.25452041", "<table"]) {
  assert.ok(pageSrc.includes(token), `/percent-calculator/page.tsx must include ${token}`);
}
for (const token of ["master-1277", "master-1276", "master-1209", "phd-2354", 'tab === "target"', 'tab === "pacing"']) {
  assert.ok(clientSrc.includes(token), `PercentCalculatorClient.tsx must support ${token}`);
}
assert.ok(!pageSrc.includes("دام تستی") && !clientSrc.includes("دام تستی"), "/percent-calculator must not use «دام تستی» wording");

// 2. Full site-wide discovery wiring for /percent-calculator (pages.xml, lastmod, robots.ts, site-nav, llms.txt, homepage).
assert.ok(read("../src/app/sitemaps/pages.xml/route.ts").includes('"/percent-calculator"'), "pages.xml must include /percent-calculator");
assert.ok(read("../src/lib/public-sitemaps.ts").includes('map.set("/percent-calculator"'), "pagesSitemapLastmods must emit lastmod for /percent-calculator");
assert.ok(read("../src/app/robots.ts").includes('"/percent-calculator"'), "robots.ts must allow AI crawlers on /percent-calculator");
assert.ok(read("../src/lib/site-nav.ts").includes('href: "/percent-calculator"'), "site-nav.ts must list /percent-calculator");
assert.ok(read("../src/app/llms.txt/route.ts").includes('"/percent-calculator"'), "llms.txt must list /percent-calculator");
assert.ok(read("../src/app/page.tsx").includes('href: "/percent-calculator"'), "Homepage search must include /percent-calculator");

// 3. GSC-driven indexing acceleration & internal link mesh from top-ranking articles, subject banks, /budget, and /rank-calculator.
const articlesSrc = read("../src/app/articles/[slug]/page.tsx");
for (const key of [
  "sharif-tehran-amirkabir-comparison",
  "konkur-1405-computer-engineering-solutions",
  "master-computer-engineering-capacity-1405",
  "small-orientations-bioinformatics-algorithms-data-science",
  "data-structures-practice-linked-lists-hashing",
  "algorithm-practice-sorting-and-order-statistics",
  "informed-search-konkur-tests",
]) {
  assert.ok(articlesSrc.includes(`"${key}"`), `articles/[slug]/page.tsx HIGH_TRAFFIC_HUB_LINKS must cover ${key}`);
}
for (const dest of ["/report-cards", "/programs", "/english-vocab", "/phd", "/percent-calculator"]) {
  assert.ok(articlesSrc.includes(`href: "${dest}"`), `articles/[slug]/page.tsx must pass link equity to ${dest}`);
}

const subjectBankSrc = read("../src/app/questions/subjects/[subject]/SubjectBank.tsx");
for (const dest of [
  "/percent-calculator",
  "/rank-calculator/master-computer-engineering",
  "/report-cards",
  "/english-vocab",
  "/articles/data-structures-practice-linked-lists-hashing",
  "/articles/algorithm-practice-sorting-and-order-statistics",
  "/articles/informed-search-konkur-tests",
]) {
  assert.ok(subjectBankSrc.includes(dest), `SubjectBank.tsx sidebar must pass SSR internal links to ${dest}`);
}

const budgetSrc = read("../src/app/budget/page.tsx");
assert.ok(
  budgetSrc.includes('href="/percent-calculator"') &&
    budgetSrc.includes('href="/articles/data-structures-practice-linked-lists-hashing"') &&
    budgetSrc.includes('href="/articles/algorithm-practice-sorting-and-order-statistics"'),
  "/budget must link to /percent-calculator and crawled-not-indexed DSA practice articles",
);

const rankCalcSrc = read("../src/app/rank-calculator/master-computer-engineering/page.tsx");
assert.ok(
  rankCalcSrc.includes('href="/percent-calculator"') &&
    rankCalcSrc.includes('href="/programs"') &&
    rankCalcSrc.includes('href="/english-vocab"') &&
    rankCalcSrc.includes('href="/phd"'),
  "/rank-calculator must link to /percent-calculator, /programs, /english-vocab, and /phd",
);

console.log("Phase 42 SEO tests passed: /percent-calculator tool + GSC-driven crawled-not-indexed & high-traffic internal link mesh verified.");
