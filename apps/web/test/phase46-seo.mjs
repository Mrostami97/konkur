import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (rel) => readFileSync(path.join(here, rel), "utf8");

// 1. /poster-1406 printable 1-page A4 map: title/desc bounds, DigitalDocument + FAQPage schemas, top-5 universities, zero prohibited phrasing.
const posterPage = read("../src/app/poster-1406/page.tsx");
const posterActions = read("../src/app/poster-1406/PosterActionsClient.tsx");
const title = posterPage.match(/const TITLE = "([^"]+)"/)?.[1] ?? "";
const desc = posterPage.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)"/)?.[1] ?? "";
assert.ok(title.includes("پوستر") && title.includes("۱۴۰۶") && title.length <= 60, `poster-1406 title invalid (${title.length})`);
assert.ok(desc.length >= 120 && desc.length <= 158, `poster-1406 description out of bounds (${desc.length})`);
for (const token of ['"@type": "DigitalDocument"', '"@type": "BreadcrumbList"', "faqSchemaFromPairs", "TOP5_UNIVERSITIES", "CiteDataBox"]) {
  assert.ok(posterPage.includes(token), `poster-1406/page.tsx missing ${token}`);
}
assert.ok(posterActions.includes("window.print()") && posterActions.includes("https://kunkurcomputer.ir/"), "PosterActionsClient must support A4 print and root brand link");
assert.ok(!posterPage.includes("دام تستی") && !posterActions.includes("دام تستی"), "poster-1406 must never use prohibited phrasing");

// 2. Homepage / lastmod freshness fix + full /poster-1406 discovery wiring.
const sitemapsSrc = read("../src/lib/public-sitemaps.ts");
assert.ok(sitemapsSrc.includes("latestPhase46") && sitemapsSrc.includes('map.set("/poster-1406"'), "public-sitemaps.ts must bump homepage lastmod & map /poster-1406");
assert.ok(read("../src/app/sitemaps/pages.xml/route.ts").includes('"/poster-1406"'), "pages.xml missing /poster-1406");
assert.ok(read("../src/app/robots.ts").includes('"/poster-1406"'), "robots.ts missing /poster-1406");
assert.ok(read("../src/app/llms.txt/route.ts").includes('"/poster-1406"'), "llms.txt missing /poster-1406");
assert.ok(read("../src/lib/site-nav.ts").includes('href: "/poster-1406"'), "site-nav.ts missing /poster-1406");
assert.ok(read("../src/app/page.tsx").includes('href="/poster-1406"'), "Homepage must cross-link /poster-1406");

console.log("Phase 46 SEO tests passed: /poster-1406 printable A4 map, Top-5 university medians table, Homepage lastmod freshness fix, and discovery wiring verified.");
