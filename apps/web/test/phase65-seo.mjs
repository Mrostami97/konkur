import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. Live GSC CTR Strike: Bioinformatics (277 imps, pos 5.7) exact-match rank-threshold title, desc & table.
const phase36 = read("../src/content/phase36-guides.ts");
const bioBlock = phase36.slice(
  phase36.indexOf('slug: "master-bioinformatics-orientation-1406"'),
  phase36.indexOf('slug: "computer-engineering-curriculum-chart-1406"'),
);
const bioTitle = bioBlock.match(/seoTitle:\s*"([^"]+)"/)?.[1] ?? "";
const bioDesc = bioBlock.match(/description:\s*\n?\s*"([^"]+)"/)?.[1] ?? "";
assert.ok(bioTitle.startsWith("رتبه قبولی ارشد بیوانفورماتیک ۱۴۰۶"), `Bioinformatics seoTitle must lead with rank query: ${bioTitle}`);
assert.ok(bioTitle.length <= 60, `Bioinformatics seoTitle > 60 chars (${bioTitle.length})`);
assert.ok(bioDesc.startsWith("رشته بیوانفورماتیک چه رتبه‌ای می‌خواهد؟"), `Bioinformatics desc must answer query upfront: ${bioDesc}`);
assert.ok(bioDesc.length >= 120 && bioDesc.length <= 158, `Bioinformatics desc out of bounds (${bioDesc.length})`);
assert.ok(bioBlock.includes("الگوی رتبهٔ قبولی و رقابت"), "Bioinformatics guide must include dedicated rank-band comparison table");

// 2. Live GSC CTR Strike: /budget (381 imps, pos 6.6) leads description with exact-match query + Free-First link.
const budgetSrc = read("../src/app/budget/page.tsx");
const budgetDesc = budgetSrc.match(/const BUDGET_PAGE_DESCRIPTION =\s*\n?\s*"([^"]+)"/)?.[1] ?? "";
assert.ok(budgetDesc.startsWith("جدول رایگان بودجه‌بندی کنکور ارشد کامپیوتر ۱۴۰۶"), `Budget desc must lead with exact query: ${budgetDesc}`);
assert.ok(budgetDesc.length >= 120 && budgetDesc.length <= 158, `Budget desc out of bounds (${budgetDesc.length})`);
assert.ok(budgetSrc.includes("حداقل هزینه"), "/budget must reinforce Free-First minimal-cost CTA");

// 3. Commercial /products FAQPage JSON-LD + visible Free-First FAQs + 300s ISR.
const productsSrc = read("../src/app/products/page.tsx");
assert.ok(productsSrc.includes("const PRODUCTS_FAQS"), "/products must define Free-First PRODUCTS_FAQS");
assert.ok(productsSrc.includes("faqSchemaFromPairs"), "/products must emit FAQPage JSON-LD");
assert.ok(productsSrc.includes('id="pr-faq-title"'), "/products must render visible FAQ accordion");
assert.ok(productsSrc.includes("اول کاملاً رایگان استفاده و امتحان کنی"), "/products FAQ must state Free-First policy");

// 4. /free-videos & /questions/subjects Free-First reinforcement + 300s ISR.
const freeVideosSrc = read("../src/app/free-videos/page.tsx");
assert.ok(freeVideosSrc.includes("حداقل هزینه"), "/free-videos must include Free-First minimal-cost bridge");
const qSubjectsSrc = read("../src/app/questions/subjects/page.tsx");
assert.ok(qSubjectsSrc.includes("export const revalidate = 300;"), "/questions/subjects must cache via 300s ISR");
assert.ok(qSubjectsSrc.includes("حداقل هزینه"), "/questions/subjects must include Free-First minimal-cost bridge");

// 5. Site-wide 300s ISR migration across all remaining dynamic public routes (zero stale 60s left).
for (const rel of [
  "../src/app/products/page.tsx",
  "../src/app/courses/page.tsx",
  "../src/app/courses/[slug]/page.tsx",
  "../src/app/free-videos/page.tsx",
  "../src/app/topics/[slug]/page.tsx",
  "../src/app/consultations/page.tsx",
  "../src/app/lesson-notes/page.tsx",
  "../src/app/resources/[slug]/page.tsx",
  "../src/app/exams/page.tsx",
  "../src/app/instructors/page.tsx",
  "../src/app/authors/[slug]/page.tsx",
]) {
  assert.ok(read(rel).includes("export const revalidate = 300;"), `${rel} must use 300s ISR revalidate`);
}

// 6. /evidence mobile paint containment.
assert.ok(
  read("../src/app/evidence/evidence.css").includes("content-visibility: auto"),
  "evidence.css must apply content-visibility: auto to off-screen timeline years",
);

// 7. Zero banned wording check across all Phase 65 edits.
for (const rel of [
  "../src/content/phase36-guides.ts",
  "../src/app/budget/page.tsx",
  "../src/app/products/page.tsx",
  "../src/app/free-videos/page.tsx",
  "../src/app/questions/subjects/page.tsx",
]) {
  assert.ok(!read(rel).includes("دام تستی"), `${rel} must never contain banned wording`);
}

console.log(
  "Phase 65 Live-GSC CTR, Free-First Commercial & 300s ISR tests passed: Bioinformatics + Budget CTR strikes, /products FAQPage, 12 routes upgraded to 300s ISR, and /evidence content-visibility verified.",
);
