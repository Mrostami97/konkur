import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. Site-wide anchor graph (header, mobile nav, footer, ExamToolsRail, NextSteps) channels
//    exact-match internal equity to the top 1406 pillars across all 600+ pages.
const navSrc = read("../src/lib/site-nav.ts");
assert.ok(
  navSrc.includes('href: "/guides/master-computer-engineering-subjects-1406", label: "دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶"'),
  "site-nav.ts GUIDES_MENU must expose /guides/master-computer-engineering-subjects-1406 with exact anchor",
);
assert.ok(
  navSrc.includes('href: "/articles/master-computer-references-1406", label: "منابع کنکور ارشد کامپیوتر ۱۴۰۶"'),
  "site-nav.ts GUIDES_MENU must expose /articles/master-computer-references-1406 with exact anchor",
);

const footerSrc = read("../src/components/SiteFooter.tsx");
assert.ok(
  footerSrc.includes("GUIDES_MENU.columns[2].links"),
  "SiteFooter must expose top official/analytical 1406 guides from GUIDES_MENU.columns[2]",
);
assert.ok(!footerSrc.includes("kunkurcomputer.ir"), "SiteFooter must stay pure Persian");

const railSrc = read("../src/components/reading/ExamToolsRail.tsx");
for (const href of [
  '"/"',
  '"/guides/master-computer-engineering-subjects-1406"',
  '"/articles/master-computer-references-1406"',
  '"/report-cards"',
  '"/guides/booklets-and-answer-keys"',
  '"/topics"',
]) {
  assert.ok(railSrc.includes(href), `ExamToolsRail must link ${href}`);
}

const nextStepsSrc = read("../src/components/reading/NextSteps.tsx");
assert.ok(
  nextStepsSrc.includes('href: "/"') &&
    nextStepsSrc.includes('href: "/articles/master-computer-references-1406"') &&
    nextStepsSrc.includes("حداقل هزینه"),
  "NextSteps must reinforce / and /articles/master-computer-references-1406 with free-first minimal-cost copy",
);

// 2. H1 de-cannibalization and exact-match H1 alignment on flagship 1406 pillars.
const guidesSrc = read("../src/app/guides/[slug]/page.tsx");
assert.ok(
  guidesSrc.includes('title: "راهنمای مجموعه ۱۲۷۷ کنکور ارشد مهندسی کامپیوتر ۱۴۰۶"'),
  "Set 1277 guide H1 must differentiate cleanly from homepage / head query",
);
assert.ok(
  guidesSrc.includes('title: "دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶ (کد ۱۲۷۷؛ ساختار ۱-۲-۴)"'),
  "Subjects 1406 guide H1 must include exact query دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶",
);

const articlesSrc = read("../src/app/articles/[slug]/page.tsx");
assert.ok(
  articlesSrc.includes('title: "منابع کنکور ارشد کامپیوتر ۱۴۰۶؛ کتاب مرجع، جزوه و منابع رایگان ۱۱ درس"'),
  "References 1406 article H1 must start with exact query منابع کنکور ارشد کامپیوتر ۱۴۰۶",
);

// 3. CWV & HTML weight optimizations on /report-cards (~340 KB & 863 dead <option> nodes removed)
//    and homepage / (compact HeroSearch tuple prop + client-side site-nav merge + 300s ISR).
const reportCardsSrc = read("../src/app/report-cards/page.tsx");
assert.ok(
  !reportCardsSrc.includes('apiGetPublic<PublicProgramOption[]>("/programs")'),
  "/report-cards must not fetch all 685 /programs on every request",
);
assert.ok(
  !reportCardsSrc.includes('<select className="field-input" name="specialization"'),
  "/report-cards must not dump 685 <option> nodes into SSR HTML",
);
assert.ok(
  reportCardsSrc.includes('href: "/topics"') &&
    reportCardsSrc.includes('href: "/articles/master-computer-references-1406"') &&
    reportCardsSrc.includes('href: "/guides/master-computer-engineering-subjects-1406"'),
  "/report-cards must cross-link /topics, references, and subjects-1406",
);

const homeSrc = read("../src/app/page.tsx");
const heroSearchSrc = read("../src/app/HeroSearch.tsx");
assert.ok(homeSrc.includes("export const revalidate = 300;"), "Homepage revalidate must be 300s to reduce cold SSR latency");
assert.ok(homeSrc.includes("compactEntries={compactSearchEntries}"), "Homepage must pass compact HeroSearch tuples");
assert.ok(
  heroSearchSrc.includes("searchDestinations") && heroSearchSrc.includes("/articles?view=home"),
  "HeroSearch must merge site-nav destinations client-side and lazily hydrate full articles on focus",
);

// 4. Top-performing Page-1 hubs (/budget & /rank-calculator) pass in-body equity to /topics, references, and subjects-1406.
for (const rel of [
  "../src/app/budget/page.tsx",
  "../src/app/rank-calculator/master-computer-engineering/page.tsx",
]) {
  const src = read(rel);
  for (const href of [
    'href="/topics"',
    'href="/guides/master-computer-engineering-subjects-1406"',
    'href="/articles/master-computer-references-1406"',
  ]) {
    assert.ok(src.includes(href), `${rel} must link ${href}`);
  }
}

// 5. Zero banned wording & homepage head-keyword guard.
for (const rel of [
  "../src/lib/site-nav.ts",
  "../src/components/SiteFooter.tsx",
  "../src/components/reading/ExamToolsRail.tsx",
  "../src/components/reading/NextSteps.tsx",
  "../src/app/HeroSearch.tsx",
  "../src/app/report-cards/page.tsx",
]) {
  assert.ok(!read(rel).includes("دام تستی"), `${rel} must never contain banned wording`);
}
const homeTitle = homeSrc.match(/const HOME_PAGE_TITLE = "([^"]+)"/)?.[1] ?? "";
assert.ok(homeTitle.startsWith("کنکور ارشد کامپیوتر ۱۴۰۶"), `Homepage title must stay anchored on head query: ${homeTitle}`);

console.log(
  "Phase 61 SEO & CWV tests passed: site-wide header/footer/rail/NextSteps anchor graph, H1 de-cannibalization & alignment, /report-cards -863 DOM options, and compact homepage HeroSearch verified.",
);
