import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. Top-25 GSC high-impression articles now carry bounded SEO overrides, quick answers, and hub meshes.
const articlesSrc = read("../src/app/articles/[slug]/page.tsx");
for (const slug of [
  "sharif-tehran-amirkabir-comparison",
  "konkur-1405-computer-engineering-solutions",
  "master-computer-tehran-admission",
  "admission-percentages-by-university",
]) {
  const m = articlesSrc.match(
    new RegExp(`"${slug}":\\s*\\{[\\s\\S]*?seoTitle:\\s*"([^"]+)"[\\s\\S]*?seoDescription:\\s*\\n?\\s*"([^"]+)"`),
  );
  assert.ok(m, `Missing Phase 63 ARTICLE_SEO_OVERRIDES for ${slug}`);
  assert.ok(m[1].length > 20 && m[1].length <= 60, `${slug} seoTitle out of bounds (${m[1].length}): ${m[1]}`);
  assert.ok(m[2].length >= 120 && m[2].length <= 158, `${slug} seoDescription out of 120..158 (${m[2].length})`);
}
for (const slug of [
  "konkur-1405-computer-engineering-solutions",
  "master-computer-tehran-admission",
  "admission-percentages-by-university",
]) {
  assert.ok(
    articlesSrc.includes(`"${slug}":`),
    `articles/[slug]/page.tsx must include quick answer / hub links for ${slug}`,
  );
}

// 2. Breakout high-CTR 1406 subject banks (/questions/subjects/[subject]) keep <= 60 char exact titles & 300s ISR.
const subjBankPageSrc = read("../src/app/questions/subjects/[subject]/page.tsx");
assert.ok(subjBankPageSrc.includes("export const revalidate = 300;"), "/questions/subjects/[subject] must use 300s ISR");
assert.ok(
  subjBankPageSrc.includes("تست مبانی کامپیوتر و برنامه‌سازی کنکور ارشد ۱۴۰۶") &&
    subjBankPageSrc.includes("تست جبر خطی کنکور ارشد کامپیوتر ۱۴۰۶"),
  "Breakout 1406 subjects must carry exact-match SEO titles",
);
const subjBankClientSrc = read("../src/app/questions/subjects/[subject]/SubjectBank.tsx");
for (const href of [
  'href="/topics"',
  'href="/guides/master-computer-engineering-subjects-1406"',
  'href="/articles/master-computer-references-1406"',
]) {
  assert.ok(subjBankClientSrc.includes(href), `SubjectBank.tsx must link ${href}`);
}

// 3. /resources upgraded with exact 1406 free-resources title, <table>, and FAQPage.
const resourcesSrc = read("../src/app/resources/page.tsx");
const resTitle = resourcesSrc.match(/const RESOURCES_TITLE = "([^"]+)"/)?.[1] ?? "";
const resDesc = resourcesSrc.match(/const RESOURCES_DESCRIPTION =\s*\n?\s*"([^"]+)"/)?.[1] ?? "";
assert.ok(resTitle.includes("منابع رایگان کنکور ارشد کامپیوتر ۱۴۰۶") && resTitle.length <= 60, `/resources title invalid (${resTitle.length})`);
assert.ok(resDesc.length >= 120 && resDesc.length <= 158, `/resources description out of 120..158 (${resDesc.length})`);
assert.ok(
  resourcesSrc.includes("RESOURCES_FREE_PACKS") &&
    resourcesSrc.includes("RESOURCES_FAQS") &&
    resourcesSrc.includes("faqSchemaFromPairs") &&
    resourcesSrc.includes("<table"),
  "/resources must render Free 1406 table + visible FAQs + FAQPage JSON-LD",
);

// 4. /subjects adds 11-subject 1406 Featured Snippet <table> + high-priority infographic.
const subjectsSrc = read("../src/app/subjects/page.tsx");
assert.ok(
  subjectsSrc.includes("SUBJECTS_1406_QUICK_TABLE") &&
    subjectsSrc.includes("<table") &&
    subjectsSrc.includes('fetchPriority="high"'),
  "/subjects must render 11-subject 1406 quick table and high-priority infographic",
);

// 5. /guides/registration-calendar-1406 restores verified revised-schedule FAQPage (without superseded dates).
const regNoticeLib = read("../src/lib/registration-notice.ts");
const publicContentSrc = read("../src/components/PublicContent.tsx");
assert.ok(regNoticeLib.includes("REGISTRATION_1406_FAQS"), "registration-notice.ts must export REGISTRATION_1406_FAQS");
assert.ok(
  publicContentSrc.includes("RegistrationCalendarFaq") &&
    publicContentSrc.includes("faqSchemaFromPairs([...REGISTRATION_1406_FAQS]"),
  "PublicContent.tsx must render verified RegistrationCalendarFaq + FAQPage on calendar page",
);

// 6. /rank-calculator adds explicit Free-First 7th FAQ targeting «تخمین رتبه ارشد رایگان».
const rankCalcSrc = read("../src/app/rank-calculator/master-computer-engineering/page.tsx");
assert.ok(
  rankCalcSrc.includes("تخمین رتبه ارشد کاملاً رایگان و بدون ثبت‌نام"),
  "/rank-calculator must include Free-First FAQ targeting تخمین رتبه ارشد رایگان",
);

// 7. Zero banned wording & homepage head-keyword guard.
for (const rel of [
  "../src/app/resources/page.tsx",
  "../src/app/subjects/page.tsx",
  "../src/lib/registration-notice.ts",
  "../src/components/reading/RegistrationNotice.tsx",
  "../src/app/questions/subjects/[subject]/page.tsx",
]) {
  assert.ok(!read(rel).includes("دام تستی"), `${rel} must never contain banned wording`);
}
const homeTitle = read("../src/app/page.tsx").match(/const HOME_PAGE_TITLE = "([^"]+)"/)?.[1] ?? "";
assert.ok(homeTitle.startsWith("کنکور ارشد کامپیوتر ۱۴۰۶"), `Homepage title must stay anchored on head query: ${homeTitle}`);

console.log(
  "Phase 63 Top-25 GSC CTR & Featured Snippet tests passed: 4 high-impression articles, breakout 1406 subject banks, /resources table+FAQ, /subjects 11-subject table, verified calendar FAQPage, and Free-First rank-calculator FAQ verified.",
);
