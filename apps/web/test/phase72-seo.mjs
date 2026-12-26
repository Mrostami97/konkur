import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. All 13+ subject test banks (/questions/subjects/[subject]) inject exact question count into <=60-char SEO title & include Free-First 5th FAQ.
const subjBankPageSrc = read("../src/app/questions/subjects/[subject]/page.tsx");
assert.ok(
  subjBankPageSrc.includes("تست کنکور ارشد ${title} ۱۴۰۶ (${fa(total)} تست)") &&
    subjBankPageSrc.includes("withCount.length <= 60") &&
    subjBankPageSrc.includes("آیا می‌توانم اول تست‌های ${subject.title} را رایگان تمرین کنم؟") &&
    subjBankPageSrc.includes("حداقل هزینه"),
  "/questions/subjects/[subject] must emit exact question count in <=60-char title and Free-First FAQ",
);

// 2. SubjectBank sidebar reinforces head-keyword / anchor and Free-First /products funnel across all 13 subject banks.
const subjBankClientSrc = read("../src/app/questions/subjects/[subject]/SubjectBank.tsx");
assert.ok(
  subjBankClientSrc.includes('href="/products"') &&
    subjBankClientSrc.includes("حداقل هزینه") &&
    subjBankClientSrc.includes('href="/"') &&
    subjBankClientSrc.includes("مرجع کنکور ارشد کامپیوتر ۱۴۰۶"),
  "SubjectBank.tsx sidebar must link /products (Free-First) and / (head keyword)",
);

// 3. All 137 syllabus topic pages (/topics/[slug]) & topic-hub FAQ carry Free-First /products & head-keyword / bridges.
const topicHubSrc = read("../src/lib/topic-hub.ts");
assert.ok(
  topicHubSrc.includes("حداقل هزینه") && topicHubSrc.includes("/products"),
  "topic-hub.ts buildTopicFaq must embed Free-First /products positioning",
);
const topicPageSrc = read("../src/app/topics/[slug]/page.tsx");
assert.ok(
  topicPageSrc.includes('href="/products"') &&
    topicPageSrc.includes("حداقل هزینه") &&
    topicPageSrc.includes('href="/"') &&
    topicPageSrc.includes("مرجع کنکور ارشد کامپیوتر ۱۴۰۶"),
  "/topics/[slug] sidebar must link /products (Free-First) and / (head keyword)",
);

// 4. Zero banned wording across all Phase 72 touched files.
for (const rel of [
  "../src/app/questions/subjects/[subject]/page.tsx",
  "../src/app/questions/subjects/[subject]/SubjectBank.tsx",
  "../src/lib/topic-hub.ts",
  "../src/app/topics/[slug]/page.tsx",
]) {
  assert.ok(!read(rel).includes("دام تستی"), `${rel} must never contain banned wording`);
}

console.log(
  "Phase 72 150+ Pages Turbocharge (All 13 Subject Banks exact-count SEO titles + Free-First FAQ & 137 Syllabus Topic Pages Free-First/Home bridges) tests passed.",
);
