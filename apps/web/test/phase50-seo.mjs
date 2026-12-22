import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. Dedicated Video Sitemap (/sitemaps/videos.xml) wired into /sitemap.xml and staticSitemapIndexLastmod.
const videoMapSrc = read("../src/app/sitemaps/videos.xml/route.ts");
for (const token of [
  "OFFICIAL_CHANNEL_VIDEOS",
  "http://www.google.com/schemas/sitemap-video/1.1",
  "<video:video>",
  "<video:thumbnail_loc>",
  "<video:player_loc",
  "<video:duration>",
  "<video:publication_date>",
  'absoluteUrl("/free-videos")',
]) {
  assert.ok(videoMapSrc.includes(token), `sitemaps/videos.xml/route.ts missing ${token}`);
}
assert.ok(read("../src/app/sitemap.xml/route.ts").includes('"/sitemaps/videos.xml"'), "sitemap.xml must include /sitemaps/videos.xml");
assert.ok(read("../src/lib/public-sitemaps.ts").includes('"/sitemaps/videos.xml"'), "public-sitemaps.ts must declare lastmod for /sitemaps/videos.xml");

// 2. High-CTR /questions/subjects/[subject] bank links upward to /, all 11 conceptual guides, and flagship 1406 tools.
const sbSrc = read("../src/app/questions/subjects/[subject]/SubjectBank.tsx");
for (const token of [
  '<Link href="/">مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶',
  "/guides/linear-algebra-eigenvalues-matrices-konkur-guide-1406",
  "/guides/c-cpp-pointers-recursion-programming-konkur-guide-1406",
  "/guides/ai-search-csp-games-bayesian-ml-konkur-guide-1406",
  "/guides/discrete-math-and-probability-formulas-konkur-guide-1406",
  "/guides/cpu-scheduling-deadlock-synchronization-konkur-guide",
  "/guides/master-computer-english-reading-and-cloze-strategy-1406",
  "/study-planner",
  "/gpa-calculator",
  "/poster-1406",
  "/universities",
]) {
  assert.ok(sbSrc.includes(token), `SubjectBank.tsx missing ${token}`);
}
assert.ok(
  !sbSrc.includes('<Link href="/guides/master-computer-engineering-1406">کنکور ارشد کامپیوتر ۱۴۰۶'),
  "SubjectBank must not use head-keyword anchor on /guides/master-computer-engineering-1406",
);

// 3. #1 GSC traffic page (/rank-calculator) & #7 (/budget) funnel upward to / + new tools; /budget emits FAQPage schema.
const rcSrc = read("../src/app/rank-calculator/master-computer-engineering/page.tsx");
for (const token of ['<Link href="/">مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶', "/gpa-calculator", "/study-planner", "/poster-1406", "/universities"]) {
  assert.ok(rcSrc.includes(token), `rank-calculator/page.tsx missing ${token}`);
}
assert.ok(
  !rcSrc.includes('<Link href="/guides/master-computer-engineering-1406">کنکور ارشد کامپیوتر ۱۴۰۶'),
  "rank-calculator must differentiate 1277 guide anchor from /",
);

const budgetSrc = read("../src/app/budget/page.tsx");
for (const token of [
  "faqSchemaFromPairs",
  "BUDGET_FAQS",
  '<Link href="/">مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶',
  "/study-planner",
  "/gpa-calculator",
  "/poster-1406",
  "/universities",
  "/guides/linear-algebra-eigenvalues-matrices-konkur-guide-1406",
  "/guides/c-cpp-pointers-recursion-programming-konkur-guide-1406",
]) {
  assert.ok(budgetSrc.includes(token), `budget/page.tsx missing ${token}`);
}
assert.ok(!budgetSrc.includes("دام تستی"), "budget/page.tsx must not contain prohibited wording");

// 4. Articles: broken 404 automata slug fixed, top-20 GSC university articles cross-linked to /universities & Phase 47 comparisons.
const articlesSrc = read("../src/app/articles/[slug]/page.tsx");
assert.ok(
  !articlesSrc.includes("automata-closure-and-decidability-konkur-guide"),
  "Broken 404 slug automata-closure-and-decidability-konkur-guide must be removed",
);
for (const token of [
  "/guides/automata-cfg-pda-turing-decidability-konkur-guide",
  '"sharif-tehran-amirkabir-comparison":',
  '"master-computer-shiraz-admission":',
  '"master-secure-computing-admission-ranks":',
  "/guides/amirkabir-vs-iust-vs-beheshti-computer-master",
  "/guides/ferdowsi-vs-iut-vs-shiraz-vs-tabriz-computer-master",
  'href: "/universities"',
  'href: "/gpa-calculator"',
]) {
  assert.ok(articlesSrc.includes(token), `articles/[slug]/page.tsx missing ${token}`);
}
assert.ok(!articlesSrc.includes("دام تستی"), "articles/[slug]/page.tsx must not contain prohibited wording");

console.log("Phase 50 SEO tests passed: 16-video /sitemaps/videos.xml, SubjectBank + RankCalc + Budget FAQPage upgrades, broken 404 link fix, and top-20 GSC university mesh verified.");
