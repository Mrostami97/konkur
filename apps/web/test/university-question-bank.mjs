import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (rel) => readFileSync(path.join(here, rel), "utf8");

// 1. Shared question-origin helper defines authored/university prefixes and clean formatting.
const originSrc = read("../src/lib/question-origin.ts");
assert.ok(
  originSrc.includes('UNIVERSITY_QUESTION_ID_PREFIX = "kunkurcomputer-q-uni-"') &&
    originSrc.includes('AUTHORED_SECTION_PREFIX = "تألیفی · نزدیک به کنکور"') &&
    originSrc.includes("export function formatQuestionExamLine") &&
    originSrc.includes("export function formatSampleSourceLine"),
  "question-origin.ts must expose authored identifiers and exam/sample line formatters",
);

// 2. QuestionCard delegates examLine to formatQuestionExamLine and badges authored items cleanly.
const cardSrc = read("../src/app/questions/QuestionCard.tsx");
assert.ok(
  cardSrc.includes("formatQuestionExamLine(question)") &&
    cardSrc.includes("isUniversityQuestion(question)") &&
    cardSrc.includes("تألیفی · نزدیک به کنکور") &&
    cardSrc.includes("سؤال تألیفی (هم‌سطح طراحان کنکور)"),
  "QuestionCard.tsx must render authored Konkoor-level badges instead of labeling authored items as Konkur 1405",
);

// 3. QuestionBank & /questions server shell support ?origin=authored and ?origin=konkur.
const bankSrc = read("../src/app/questions/QuestionBank.tsx");
assert.ok(
  bankSrc.includes('value: "authored", label: "تألیفی · نزدیک به کنکور"') &&
    bankSrc.includes('params.set("origin", filters.origin)') &&
    bankSrc.includes('href="/questions/authored"'),
  "QuestionBank.tsx must expose the authored origin filter and link to /questions/authored",
);

const questionsPageSrc = read("../src/app/questions/page.tsx");
assert.ok(
  questionsPageSrc.includes("resolveOriginParam(one(searchParams.origin))"),
  "QuestionBankPage must pass initial origin filter from URL searchParams",
);

// 4. Dedicated SEO hub /questions/authored is indexable, emits Quiz + CollectionPage + FAQPage schema, and is listed in pages.xml + robots.ts.
const authoredHubSrc = read("../src/app/questions/authored/page.tsx");
assert.ok(
  authoredHubSrc.includes('path: "/questions/authored"') &&
    authoredHubSrc.includes('"@type": "Quiz"') &&
    authoredHubSrc.includes('"@type": "CollectionPage"') &&
    authoredHubSrc.includes('"@type": "FAQPage"'),
  "/questions/authored must export public SEO metadata and Quiz/CollectionPage/FAQPage structured data",
);

const pagesSitemapSrc = read("../src/app/sitemaps/pages.xml/route.ts");
assert.ok(
  pagesSitemapSrc.includes('"/questions/authored"'),
  "sitemaps/pages.xml must include /questions/authored",
);

const robotsSrc = read("../src/app/robots.ts");
assert.ok(
  robotsSrc.includes('"/questions/authored"'),
  "robots.ts must allow AI crawlers on /questions/authored",
);

// 5. Public sample renderers (SubjectSamples & /daily) must also use formatSampleSourceLine.
const samplesSrc = read("../src/components/samples/SubjectSamples.tsx");
assert.ok(
  samplesSrc.includes("formatSampleSourceLine(question)"),
  "SubjectSamples.tsx must format authored samples via formatSampleSourceLine",
);

const dailySrc = read("../src/app/daily/questions.tsx");
assert.ok(
  dailySrc.includes("formatSampleSourceLine(question)"),
  "daily/questions.tsx must format authored samples via formatSampleSourceLine",
);

// 6. API QuestionBankService & question-origin must support origin=authored and guard chapterStats byYear.
const apiOriginSrc = read("../../api/src/modules/question-bank/question-origin.ts");
assert.ok(
  apiOriginSrc.includes('normalized === "authored"') &&
    apiOriginSrc.includes('AUTHORED_SECTION_PREFIX = "تألیفی · نزدیک به کنکور"'),
  "API question-origin.ts must accept origin=authored and match authored section prefix",
);

const apiServiceSrc = read("../../api/src/modules/question-bank/question-bank.service.ts");
assert.ok(
  apiServiceSrc.includes("questionOriginWhere(filters.origin)") &&
    apiServiceSrc.includes('universitySqlCondition("q")') &&
    apiServiceSrc.includes("!row.isUniversity"),
  "QuestionBankService must filter by origin and exclude authored questions from per-year Konkur frequency charts",
);

console.log("Authored Konkoor question bank and SEO hub invariants passed.");
