import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (rel) => readFileSync(path.join(here, rel), "utf8");

// 1. /study-planner interactive 1406 tool: SEO bounds, schemas, 4 tracks, countdown, zero prohibited phrasing.
const spPage = read("../src/app/study-planner/page.tsx");
const spClient = read("../src/app/study-planner/StudyPlannerClient.tsx");
const spTitle = spPage.match(/const TITLE = "([^"]+)"/)?.[1] ?? "";
const spDesc = spPage.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)"/)?.[1] ?? "";
assert.ok(spTitle.includes("برنامه‌ریز") && spTitle.includes("روزشمار") && spTitle.length <= 60, `study-planner title invalid (${spTitle.length})`);
assert.ok(spDesc.length >= 120 && spDesc.length <= 158, `study-planner description out of bounds (${spDesc.length})`);
for (const token of ['"@type": "WebApplication"', '"@type": "HowTo"', '"@type": "BreadcrumbList"', "faqSchemaFromPairs", "CiteDataBox"]) {
  assert.ok(spPage.includes(token), `study-planner/page.tsx missing ${token}`);
}
for (const trackId of ["master-1277", "master-1276", "master-1209", "phd-2354"]) {
  assert.ok(spClient.includes(`id: "${trackId}"`), `StudyPlannerClient missing track ${trackId}`);
}
assert.ok(!spPage.includes("دام تستی") && !spClient.includes("دام تستی"), "study-planner must never use prohibited phrasing");

// 2. Full site-wide discovery wiring for /study-planner & homepage 12-tool SSR grid.
assert.ok(read("../src/app/sitemaps/pages.xml/route.ts").includes('"/study-planner"'), "pages.xml missing /study-planner");
assert.ok(read("../src/lib/public-sitemaps.ts").includes('map.set("/study-planner"'), "public-sitemaps.ts missing /study-planner lastmod");
assert.ok(read("../src/app/robots.ts").includes('"/study-planner"'), "robots.ts missing /study-planner");
assert.ok(read("../src/lib/site-nav.ts").includes('href: "/study-planner"'), "site-nav.ts missing /study-planner");
assert.ok(read("../src/app/llms.txt/route.ts").includes('"/study-planner"'), "llms.txt missing /study-planner");
const homeSrc = read("../src/app/page.tsx");
for (const href of ["/study-planner", "/percent-calculator", "/guides/booklets-and-answer-keys", "/articles/exam-1405-analysis"]) {
  assert.ok(homeSrc.includes(`href: "${href}"`), `Homepage EXAM_TOOLS must link to ${href}`);
}

// 3. Wave-2 GSC-driven CTR & Featured Snippet upgrades.
const subjectsSrc = read("../src/app/subjects/page.tsx");
const subjTitle = subjectsSrc.match(/const title = "([^"]+)"/)?.[1] ?? "";
const subjDesc = subjectsSrc.match(/const description = "([^"]+)"/)?.[1] ?? "";
assert.ok(subjTitle.includes("۱۱ درس") && subjTitle.length <= 60, `/subjects title invalid (${subjTitle.length})`);
assert.ok(subjDesc.length >= 120 && subjDesc.length <= 158, `/subjects description out of bounds (${subjDesc.length})`);
assert.ok(subjectsSrc.includes('href="/study-planner"') && subjectsSrc.includes('href="/articles/exam-1405-analysis"'), "/subjects must link /study-planner and /articles/exam-1405-analysis");

const regSrc = read("../src/lib/registration-notice.ts");
assert.ok(regSrc.includes("روزشمار"), "REGISTRATION_NOTICE must target روزشمار کنکور ارشد ۱۴۰۶");

const articlesSrc = read("../src/app/articles/[slug]/page.tsx");
for (const slug of [
  "small-orientations-bioinformatics-algorithms-data-science",
  "exam-1405-analysis",
  "master-computer-references-1406",
  "master-ai-admission-ranks",
  "master-computer-sharif-admission",
  "admitted-ranks-by-university",
  "admissions-1404-by-university",
  "regular-languages-dfa-nfa",
]) {
  const m = articlesSrc.match(new RegExp(`"${slug}":\\s*\\{[\\s\\S]*?seoTitle:\\s*"([^"]+)"[\\s\\S]*?seoDescription:\\s*\\n?\\s*"([^"]+)"`));
  assert.ok(m, `Missing Wave-2 ARTICLE_SEO_OVERRIDES for ${slug}`);
  assert.ok(m[1].length <= 60, `Wave-2 ${slug} seoTitle > 60 chars (${m[1].length}): ${m[1]}`);
  assert.ok(m[2].length >= 120 && m[2].length <= 158, `Wave-2 ${slug} seoDescription out of 120..158 (${m[2].length})`);
}
assert.ok(articlesSrc.includes("ARTICLE_QUICK_ANSWER_OVERRIDES"), "articles/[slug]/page.tsx must supply Featured Snippet quick answers");
assert.ok(!articlesSrc.includes("دام تستی"), "articles/[slug]/page.tsx must never use prohibited phrasing");

console.log("Phase 44 SEO tests passed: /study-planner tool + countdown + 12-tool homepage grid + Wave-2 GSC CTR/Featured-Snippet upgrades verified.");
