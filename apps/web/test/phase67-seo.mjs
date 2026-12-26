import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. Live GSC CTR Strike: /study-planner leads with exact-match «روزشمار کنکور ارشد ۱۴۰۶».
const spSrc = read("../src/app/study-planner/page.tsx");
const spTitle = spSrc.match(/const TITLE = "([^"]+)"/)?.[1] ?? "";
const spDesc = spSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)"/)?.[1] ?? "";
assert.ok(spTitle.startsWith("روزشمار کنکور ارشد ۱۴۰۶"), `/study-planner title must lead with countdown query: ${spTitle}`);
assert.ok(spTitle.length <= 60, `/study-planner title > 60 chars (${spTitle.length})`);
assert.ok(spDesc.startsWith("روزشمار زندهٔ کنکور ارشد ۱۴۰۶"), `/study-planner desc must lead with countdown: ${spDesc}`);
assert.ok(spDesc.length >= 120 && spDesc.length <= 158, `/study-planner desc out of bounds (${spDesc.length})`);

// 2. Live GSC CTR Strike: 1406 breakout subjects (programming-fundamentals & linear-algebra) exact-match search snippets.
const discSrc = read("../src/app/subjects/discovery.ts");
assert.ok(
  discSrc.includes('slug === "programming-fundamentals"') &&
    discSrc.includes("مبانی کامپیوتر و برنامه‌سازی کنکور ارشد ۱۴۰۶ (ضریب ۴ و تست)"),
  "subjectSearch must give programming-fundamentals exact-match 1406 SERP title",
);
assert.ok(
  discSrc.includes('slug === "linear-algebra"') &&
    discSrc.includes("جبر خطی کنکور ارشد کامپیوتر ۱۴۰۶؛ سرفصل، ضریب ۲ و تست رایگان"),
  "subjectSearch must give linear-algebra exact-match 1406 SERP title",
);

// 3. 100% Free-First commercial bridge coverage across all 7 remaining organic flagship hubs.
for (const rel of [
  "../src/app/report-cards/page.tsx",
  "../src/app/guides/booklets-and-answer-keys/[[...selection]]/page.tsx",
  "../src/app/programs/page.tsx",
  "../src/app/universities/page.tsx",
  "../src/app/phd/page.tsx",
  "../src/app/students/page.tsx",
  "../src/app/apply/page.tsx",
]) {
  const src = read(rel);
  assert.ok(
    src.includes("حداقل هزینه") && src.includes('href="/products"'),
    `${rel} must reinforce Free-First minimal-cost conversion bridge to /products`,
  );
  assert.ok(!src.includes("دام تستی"), `${rel} must never contain banned wording`);
}

// 4. /students CiteDataBox upgraded to Zenodo v1.3.0 DOI + Apply HF/Kaggle mirrors.
const studentsSrc = read("../src/app/students/page.tsx");
for (const uri of [
  "https://zenodo.org/records/25643550",
  "https://huggingface.co/datasets/error1997/iran-cs-apply-1136-decisions",
  "https://www.kaggle.com/datasets/muhammadrostami/iran-cs-apply-1136-decisions-and-137-konkur-topics",
]) {
  assert.ok(studentsSrc.includes(uri), `/students CiteDataBox must wire ${uri}`);
}

console.log(
  "Phase 67 Countdown, 1406 Breakout Subjects & 100% Free-First Hubs tests passed: /study-planner countdown title, programming-fundamentals + linear-algebra SERP titles, 7 flagship Free-First bridges, and /students Zenodo v1.3.0 citations verified.",
);
