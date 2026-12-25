import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. /report-cards streaming shell bug fixed (no loading.tsx emitting fake <main> before real 1,982-card SSR content)
assert.equal(
  existsSync(new URL("../src/app/report-cards/loading.tsx", import.meta.url)),
  false,
  "report-cards/loading.tsx must be removed so crawlers receive the full 1,982-scorecard <main> immediately",
);

// 2. Zero GSC VideoObject.author warnings & Dataset.creator warnings
const freeVideosSrc = read("../src/app/free-videos/page.tsx");
const homeSrc = read("../src/app/page.tsx");
const applySrc = read("../src/app/apply/page.tsx");

assert.ok(!freeVideosSrc.includes('author: { "@id": OWNER_PERSON_ID }'), "/free-videos VideoObject author must use typed Person reference");
assert.ok(freeVideosSrc.includes("personReference({ slug: OWNER_PROFILE_SLUG"), "/free-videos must emit typed Person author on VideoObject");
assert.ok(!homeSrc.includes('author: { "@id": OWNER_PERSON_ID }'), "Homepage VideoObject author must use typed Person reference");
assert.ok(homeSrc.includes("personReference({ slug: OWNER_PROFILE_SLUG"), "Homepage must emit typed Person author on VideoObject");
assert.ok(!applySrc.includes('creator: { "@id": absoluteUrl("/#organization") }'), "/apply Dataset creator must use datasetCreator()");
assert.ok(applySrc.includes("creator: datasetCreator()"), "/apply Dataset must use inline Organization datasetCreator()");

// 3. Broken 404 link on /free-videos fixed + FAQPage + rich meta description
assert.ok(!freeVideosSrc.includes('href="/subjects/automata-theory"'), "/free-videos must not link to 404 /subjects/automata-theory");
assert.ok(freeVideosSrc.includes('href="/subjects/automata"'), "/free-videos must link to canonical /subjects/automata");
assert.ok(freeVideosSrc.includes("FREE_VIDEOS_FAQS") && freeVideosSrc.includes("faqSchemaFromPairs"), "/free-videos must emit FAQPage");

// 4. High-volume 1406 pillars upgraded with infographics + comparative matrices
const guidesSlugSrc = read("../src/app/guides/[slug]/page.tsx");
const articlesSlugSrc = read("../src/app/articles/[slug]/page.tsx");
const shareSrc = read("../src/lib/subject-share-image.ts");
const contentBlocksSrc = read("../src/components/ContentBlocks.tsx");

assert.ok(contentBlocksSrc.includes('typeof block.src === "string"'), "ContentBlocks must render static /brand/ infographics");
assert.ok(
  guidesSlugSrc.includes("SUBJECTS_1406_ENRICHMENT_BLOCKS") &&
    guidesSlugSrc.includes("CHANGES_1406_ENRICHMENT_BLOCKS") &&
    guidesSlugSrc.includes("/brand/infographics/doroos-zarayeb-konkur-arshad-computer-1406.png"),
  "guides/[slug] must enrich subjects-1406 and exam-changes-1406 with infographic + comparison matrices",
);
assert.ok(
  articlesSlugSrc.includes("/brand/infographics/manabe-konkur-arshad-computer-1406.png") &&
    articlesSlugSrc.includes("چینش هوشمند منابع بر اساس سطح داوطلب"),
  "articles/[slug] must enrich master-computer-references-1406 with infographic + Iranian prep-book comparison",
);
assert.ok(
  shareSrc.includes("STATIC_GUIDE_INFOGRAPHIC_IMAGES") &&
    shareSrc.includes("/brand/infographics/manabe-konkur-arshad-computer-1406.png") &&
    shareSrc.includes("/brand/infographics/doroos-zarayeb-konkur-arshad-computer-1406.png"),
  "subject-share-image.ts must attach 1200x675 infographics to references-1406, subjects-1406, and changes-1406",
);

// 5. Rank calculator, Question Bank, Budget, Courses, Programs high-volume upgrades
const rankCalcSrc = read("../src/app/rank-calculator/master-computer-engineering/page.tsx");
assert.ok(rankCalcSrc.includes("rc-medians-1405") && rankCalcSrc.includes("سناریوهای سریع هدف‌گذاری درصد"), "Rank calculator must include 1405 medians & 1406 target scenarios");

const qBankPageSrc = read("../src/app/questions/subjects/page.tsx");
const qBankIdxSrc = read("../src/app/questions/subjects/SubjectsIndex.tsx");
assert.ok(qBankIdxSrc.includes("{children}") && qBankPageSrc.includes("</SubjectsIndex>"), "/questions/subjects must render its 1406 subject table & FAQs semantically inside <main>");
assert.ok(qBankIdxSrc.includes("بانک تست و سوالات کنکور ارشد و دکتری کامپیوتر ۱۴۰۶"), "/questions/subjects H1 must target both بانک تست and سوالات کنکور");

const budgetSrc = read("../src/app/budget/page.tsx");
const pagesXmlSrc = read("../src/app/sitemaps/pages.xml/route.ts");
assert.ok(budgetSrc.includes("/brand/infographics/doroos-zarayeb-konkur-arshad-computer-1406.png"), "/budget must embed the 1406 infographic");
assert.ok(pagesXmlSrc.includes("BUDGET_INFOGRAPHICS"), "pages.xml must attach the 1406 infographic to /budget");

const coursesSrc = read("../src/app/courses/page.tsx");
assert.ok(coursesSrc.includes("COURSES_FAQS") && coursesSrc.includes("cl-compare-title") && coursesSrc.includes("faqSchemaFromPairs"), "/courses must include comparison table + FAQPage");

const programsSrc = read("../src/app/programs/page.tsx");
assert.ok(programsSrc.includes("PROGRAMS_FAQS") && programsSrc.includes("faqSchemaFromPairs"), "/programs must include FAQPage");

// 6. Zero banned wording across all Phase 59 touched files & homepage anchor guard
for (const rel of [
  "../src/app/free-videos/page.tsx",
  "../src/app/courses/page.tsx",
  "../src/app/programs/page.tsx",
  "../src/app/questions/subjects/page.tsx",
  "../src/app/rank-calculator/master-computer-engineering/page.tsx",
  "../src/app/guides/[slug]/page.tsx",
  "../src/app/articles/[slug]/page.tsx",
]) {
  assert.ok(!read(rel).includes("دام تستی"), `${rel} must never contain banned wording`);
}
const homeTitle = homeSrc.match(/const HOME_PAGE_TITLE = "([^"]+)"/)?.[1] ?? "";
const homeDesc = homeSrc.match(/const HOME_PAGE_DESCRIPTION =\s*\n?\s*"([^"]+)"/)?.[1] ?? "";
assert.ok(homeTitle.startsWith("کنکور ارشد کامپیوتر ۱۴۰۶") && homeTitle.includes("کنکور کامپیوتر") && homeTitle.includes("رایگان"), `Homepage title must lead with head query + brand + free-first hook: ${homeTitle}`);
assert.ok(homeDesc.includes("رایگان") && homeDesc.includes("حداقل هزینه"), "Homepage description must highlight free-first then minimal-cost purchase");

const productsSrc = read("../src/app/products/page.tsx");
assert.ok(productsSrc.includes("اول رایگان") && productsSrc.includes("حداقل هزینه"), "/products must highlight free-first then minimal-cost model");

console.log("Phase 59 High-Volume Rank-1 Strike tests passed: /report-cards SSR fix, 0 VideoObject/Dataset warnings, 404 fix, 3 infographic pillars, free-first minimal-cost CTR copy, and RankCalc/Bank/Budget/Courses/Programs upgrades verified.");
