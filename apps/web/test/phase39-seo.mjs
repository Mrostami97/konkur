import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (rel) => readFileSync(path.join(here, rel), "utf8");

// 1. Sitemap index & child sitemaps emit real <lastmod> and avoid future Jalali dates.
const sitemapIndexSrc = read("../src/app/sitemap.xml/route.ts");
assert.ok(sitemapIndexSrc.includes("staticSitemapIndexLastmod"), "/sitemap.xml must emit <lastmod> for updated child sitemaps");
assert.ok(sitemapIndexSrc.includes("<lastmod>"), "/sitemap.xml must include <lastmod> tags");

const publicSitemapsSrc = read("../src/lib/public-sitemaps.ts");
assert.ok(
  publicSitemapsSrc.includes("asIso(guide.reviewedAtIso)"),
  "guides.xml must prefer guide.reviewedAtIso so Jalali date rounding never emits future lastmod",
);
assert.ok(
  publicSitemapsSrc.includes('map.set("/english-vocab"') && publicSitemapsSrc.includes('map.set("/phd"'),
  "pages.xml must emit explicit lastmod for /english-vocab and /phd",
);
assert.ok(
  publicSitemapsSrc.includes('absoluteUrl("/report-cards"), lastmod:'),
  "report-cards.xml must emit explicit lastmod for /report-cards",
);

// 2. robots.ts allows AI crawlers on /phd and /english-vocab.
const robotsSrc = read("../src/app/robots.ts");
assert.ok(robotsSrc.includes('"/phd"') && robotsSrc.includes('"/english-vocab"'), "robots.ts must allow /phd and /english-vocab");

// 3. Homepage 8-tool SSR grid links directly to /report-cards, /english-vocab, /phd, and /programs.
const homeSrc = read("../src/app/page.tsx");
for (const href of ["/report-cards", "/english-vocab", "/phd", "/programs"]) {
  assert.ok(homeSrc.includes(`href: "${href}"`), `Homepage EXAM_TOOLS must render direct SSR card link to ${href}`);
}
const homeTitle = homeSrc.match(/const HOME_PAGE_TITLE = "([^"]+)"/)?.[1] ?? "";
const homeDesc = homeSrc.match(/const HOME_PAGE_DESCRIPTION =\s*"([^"]+)"/)?.[1] ?? "";
assert.ok(homeTitle.startsWith("کنکور ارشد کامپیوتر") && homeTitle.length <= 60, `Homepage title invalid (${homeTitle.length})`);
assert.ok(homeDesc.length >= 120 && homeDesc.length <= 158, `Homepage description out of 120..158 (${homeDesc.length})`);

// 4. Rank calculator CTR title targets free + 1,982 report cards cleanly within 60 chars.
const rcSrc = read("../src/app/rank-calculator/master-computer-engineering/page.tsx");
const rcTitle = rcSrc.match(/const title = "([^"]+)"/)?.[1] ?? "";
assert.ok(rcTitle.includes("تخمین رتبه کنکور ارشد کامپیوتر ۱۴۰۶") && rcTitle.includes("رایگان"), "Rank calculator title must lead with free 1406 rank estimate");
assert.ok(rcTitle.length <= 60, `Rank calculator title > 60 chars (${rcTitle.length})`);

// 5. Site-wide navigation boosts exam-1405-analysis (pos 11.9 -> Page 1) and master-computer-faq-1406.
const navSrc = read("../src/lib/site-nav.ts");
assert.ok(navSrc.includes('href: "/articles/exam-1405-analysis"'), "site-nav.ts must link to /articles/exam-1405-analysis");
assert.ok(navSrc.includes('href: "/guides/master-computer-faq-1406"'), "site-nav.ts must link to /guides/master-computer-faq-1406");

// 6. /articles/master-ai-admission-ranks cross-links /report-cards & Phase 36/38 AI guides, and /budget links Phase 38 conceptual guides.
const articlesSrc = read("../src/app/articles/[slug]/page.tsx");
assert.ok(articlesSrc.includes("AI_ADMISSION_LINKS") && articlesSrc.includes('href: "/guides/master-ai-references-and-guide-1406"'), "master-ai-admission-ranks must cross-link AI guides & /report-cards");
const budgetSrc = read("../src/app/budget/page.tsx");
assert.ok(
  budgetSrc.includes('href="/guides/dynamic-programming-and-dijkstra-konkur-guide"') &&
    budgetSrc.includes('href="/guides/virtual-memory-paging-and-cache-konkur-guide"'),
  "/budget must link to Phase 38 conceptual guides",
);

console.log("Phase 39 SEO tests passed: dynamic sitemap index <lastmod>, AI robots allowlist, 8-tool SSR homepage grid, and live GSC-driven CTR upgrades verified.");
