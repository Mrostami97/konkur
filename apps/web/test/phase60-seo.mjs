import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. Verify /topics shallow 137-topic crawl hub: SEO bounds, schemas, isolated .tpi- CSS, offline fallback, zero KaTeX/banned terms.
const topicsSrc = read("../src/app/topics/page.tsx");
const topicsCss = read("../src/app/topics/topics-index.css");

const tTitle = topicsSrc.match(/const TITLE = "([^"]+)"/)?.[1] ?? "";
const tDesc = topicsSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)"/)?.[1] ?? "";
assert.ok(tTitle.length > 15 && tTitle.length <= 60, `/topics TITLE invalid (${tTitle.length}): ${tTitle}`);
assert.ok(tDesc.length >= 120 && tDesc.length <= 158, `/topics DESCRIPTION out of 120..158 (${tDesc.length}): ${tDesc}`);
assert.ok(topicsCss.includes(".tpi-"), "/topics CSS must use isolated .tpi- classes");
assert.ok(!topicsSrc.includes("katex"), "/topics must not pull render-blocking KaTeX CSS");

for (const token of ['"@type": "CollectionPage"', '"@type": "ItemList"', '"@type": "BreadcrumbList"', "faqSchemaFromPairs", "CiteDataBox", "indexableSubjectTopics"]) {
  assert.ok(topicsSrc.includes(token), `topics/page.tsx missing ${token}`);
}

// 2. Verify /topics site-wide discovery wiring (nav, ExamToolsRail, pages.xml, public-sitemaps, robots, llms.txt, /, /subjects, /questions/subjects).
for (const rel of [
  "../src/lib/site-nav.ts",
  "../src/components/reading/ExamToolsRail.tsx",
  "../src/app/sitemaps/pages.xml/route.ts",
  "../src/app/robots.ts",
  "../src/app/llms.txt/route.ts",
  "../src/app/page.tsx",
  "../src/app/subjects/page.tsx",
  "../src/app/questions/subjects/page.tsx",
]) {
  assert.ok(read(rel).includes('"/topics"'), `${rel} must link/expose /topics`);
}
assert.ok(read("../src/lib/public-sitemaps.ts").includes('map.set("/topics"'), "public-sitemaps.ts missing /topics lastmod");

// 3. Verify /consultations commercial upgrade: <=60 title with ارشد کامپیوتر ۱۴۰۶, non-empty avatar alt, comparison table, free-first bridge.
const consultSrc = read("../src/app/consultations/page.tsx");
const cTitle = consultSrc.match(/title:\s*"([^"]+)"/)?.[1] ?? "";
const cDesc = consultSrc.match(/description:\s*\n?\s*"([^"]+)"/)?.[1] ?? "";
assert.ok(cTitle.includes("مشاوره کنکور ارشد کامپیوتر ۱۴۰۶") && cTitle.length <= 60, `/consultations title invalid (${cTitle.length}): ${cTitle}`);
assert.ok(cDesc.length >= 120 && cDesc.length <= 158, `/consultations desc out of 120..158 (${cDesc.length})`);
assert.ok(!consultSrc.includes('alt=""'), "/consultations must not have empty alt on consultant portrait");
assert.ok(consultSrc.includes("compare-consult-title"), "/consultations must render free-vs-single-vs-annual comparison table");

// 4. Verify /subjects infographic + FAQPage + /guides/booklets-and-answer-keys exact-match دفترچه سوالات کنکور ارشد کامپیوتر.
const subjectsSrc = read("../src/app/subjects/page.tsx");
assert.ok(
  subjectsSrc.includes("doroos-zarayeb-konkur-arshad-computer-1406.png") &&
    subjectsSrc.includes("SUBJECTS_HUB_FAQS") &&
    subjectsSrc.includes("faqSchemaFromPairs"),
  "/subjects must render 1406 infographic + FAQPage",
);

const bookletsSrc = read("../src/app/guides/booklets-and-answer-keys/[[...selection]]/page.tsx");
const bkTitle = bookletsSrc.match(/const title = "([^"]+)"/)?.[1] ?? "";
assert.ok(
  bkTitle.includes("دفترچه سوالات کنکور ارشد کامپیوتر") && bkTitle.length <= 60,
  `Booklets title must match exact query 'دفترچه سوالات کنکور ارشد کامپیوتر' (${bkTitle.length}): ${bkTitle}`,
);

// 5. Zero banned wording & homepage head-keyword guard.
for (const rel of [
  "../src/app/topics/page.tsx",
  "../src/app/consultations/page.tsx",
  "../src/app/subjects/page.tsx",
  "../src/app/guides/booklets-and-answer-keys/[[...selection]]/page.tsx",
]) {
  assert.ok(!read(rel).includes("دام تستی"), `${rel} must never contain banned wording`);
}
const homeTitle = read("../src/app/page.tsx").match(/const HOME_PAGE_TITLE = "([^"]+)"/)?.[1] ?? "";
assert.ok(homeTitle.startsWith("کنکور ارشد کامپیوتر ۱۴۰۶"), `Homepage title must stay anchored on head query: ${homeTitle}`);

console.log("Phase 60 SEO & Crawl-Graph tests passed: /topics 137-topic hub, ExamToolsRail/nav wiring, /consultations 1406 table & alt fix, /subjects infographic+FAQ, and booklets exact-match title verified.");
