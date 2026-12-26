import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. /study-planner completes 20/20 (100%) flagship Free-First commercial bridge coverage.
const plannerSrc = read("../src/app/study-planner/page.tsx");
assert.ok(
  plannerSrc.includes('href="/products"') && plannerSrc.includes("حداقل هزینه"),
  "/study-planner must include Free-First /products bridge",
);

// 2. /guides and /articles directory hubs carry bounded 1406 titles/descriptions, FAQPage JSON-LD, and Free-First /products bridges.
const guidesHubSrc = read("../src/app/guides/page.tsx");
const gTitle = guidesHubSrc.match(/const GUIDES_HUB_TITLE = "([^"]+)"/)?.[1] ?? "";
const gDesc = guidesHubSrc.match(/const GUIDES_HUB_DESCRIPTION =\s*\n?\s*"([^"]+)"/)?.[1] ?? "";
assert.ok(gTitle.length > 20 && gTitle.length <= 60, `/guides title out of bounds (${gTitle.length}): ${gTitle}`);
assert.ok(gDesc.length >= 120 && gDesc.length <= 158, `/guides description out of 120..158 (${gDesc.length})`);
assert.ok(
  guidesHubSrc.includes("GUIDES_HUB_FAQS") &&
    guidesHubSrc.includes("faqSchemaFromPairs") &&
    guidesHubSrc.includes('href="/products"') &&
    guidesHubSrc.includes("حداقل هزینه"),
  "/guides must render FAQPage JSON-LD and Free-First /products bridge",
);

const articlesHubSrc = read("../src/app/articles/page.tsx");
const aTitle = articlesHubSrc.match(/const ARTICLES_HUB_TITLE = "([^"]+)"/)?.[1] ?? "";
const aDesc = articlesHubSrc.match(/const ARTICLES_HUB_DESCRIPTION =\s*\n?\s*"([^"]+)"/)?.[1] ?? "";
assert.ok(aTitle.length > 20 && aTitle.length <= 60, `/articles title out of bounds (${aTitle.length}): ${aTitle}`);
assert.ok(aDesc.length >= 120 && aDesc.length <= 158, `/articles description out of 120..158 (${aDesc.length})`);
assert.ok(
  articlesHubSrc.includes("ARTICLES_HUB_FAQS") &&
    articlesHubSrc.includes("faqSchemaFromPairs") &&
    articlesHubSrc.includes('href="/products"') &&
    articlesHubSrc.includes("حداقل هزینه"),
  "/articles must render FAQPage JSON-LD and Free-First /products bridge",
);

// 3. /questions/authored fixes >60 title & >158 description truncation, pins 300s ISR, and adds Free-First wording.
const authoredSrc = read("../src/app/questions/authored/page.tsx");
const auTitle = authoredSrc.match(/const AUTHORED_TITLE = "([^"]+)"/)?.[1] ?? "";
assert.ok(authoredSrc.includes("export const revalidate = 300;"), "/questions/authored must export revalidate = 300");
assert.ok(auTitle.length > 20 && auTitle.length <= 60, `/questions/authored title out of bounds (${auTitle.length}): ${auTitle}`);
assert.ok(authoredSrc.includes("حداقل هزینه"), "/questions/authored must include Free-First wording");

// 4. /subjects hub carries Free-First /products bridge.
const subjectsHubSrc = read("../src/app/subjects/page.tsx");
assert.ok(
  subjectsHubSrc.includes('href="/products"') && subjectsHubSrc.includes("حداقل هزینه"),
  "/subjects must carry Free-First /products bridge",
);

// 5. Top-40 GSC articles wave (10 more high-impression articles) carry bounded seoTitle (<= 60) & seoDescription (120..158).
const articlesSrc = read("../src/app/articles/[slug]/page.tsx");
for (const slug of [
  "master-computer-shiraz-admission",
  "quota-5-percent-ranks",
  "konkur-1405-artificial-intelligence-solutions",
  "master-computer-science-capacity-1405",
  "master-architecture-admission-ranks",
  "konkur-1404-computer-engineering-solutions",
  "master-computer-kharazmi-alzahra-tabriz-malekashtar-admission",
  "master-computer-iut-admission",
  "discrete-math-questions-per-year",
  "master-it-capacity-1405",
]) {
  const m = articlesSrc.match(
    new RegExp(`"${slug}":\\s*\\{[\\s\\S]*?seoTitle:\\s*"([^"]+)"[\\s\\S]*?seoDescription:\\s*\\n?\\s*"([^"]+)"`),
  );
  assert.ok(m, `Missing Phase 69 ARTICLE_SEO_OVERRIDES for ${slug}`);
  assert.ok(m[1].length > 20 && m[1].length <= 60, `${slug} seoTitle out of bounds (${m[1].length}): ${m[1]}`);
  assert.ok(m[2].length >= 120 && m[2].length <= 158, `${slug} seoDescription out of 120..158 (${m[2].length})`);
}

// 6. Zero banned wording across all Phase 69 touched files.
for (const rel of [
  "../src/app/study-planner/page.tsx",
  "../src/app/guides/page.tsx",
  "../src/app/articles/page.tsx",
  "../src/app/questions/authored/page.tsx",
  "../src/app/subjects/page.tsx",
  "../src/app/articles/[slug]/page.tsx",
]) {
  assert.ok(!read(rel).includes("دام تستی"), `${rel} must never contain banned wording`);
}

console.log(
  "Phase 69 20/20 Free-First (/study-planner), /guides + /articles + /questions/authored + /subjects Hubs, and Top-40 GSC Articles tests passed.",
);
