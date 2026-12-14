import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (rel) => readFileSync(path.join(here, rel), "utf8");

// 1. Shared question-origin helper defines university prefix and clean formatting.
const originSrc = read("../src/lib/question-origin.ts");
assert.ok(
  originSrc.includes('UNIVERSITY_QUESTION_ID_PREFIX = "kunkurcomputer-q-uni-"') &&
    originSrc.includes('UNIVERSITY_SECTION_PREFIX = "بانک سؤالات دانشگاهی"') &&
    originSrc.includes("export function formatQuestionExamLine") &&
    originSrc.includes("export function formatSampleSourceLine"),
  "question-origin.ts must expose university identifiers and exam/sample line formatters",
);

// 2. QuestionCard delegates examLine to formatQuestionExamLine and badges university items cleanly.
const cardSrc = read("../src/app/questions/QuestionCard.tsx");
assert.ok(
  cardSrc.includes("formatQuestionExamLine(question)") &&
    cardSrc.includes("isUniversityQuestion(question)") &&
    cardSrc.includes("تألیف از بانک دانشگاهی"),
  "QuestionCard.tsx must render university origin badges instead of labeling university items as Konkur 1405",
);

// 3. QuestionBank & /questions server shell support ?origin=university and ?origin=konkur.
const bankSrc = read("../src/app/questions/QuestionBank.tsx");
assert.ok(
  bankSrc.includes('value: "university", label: "بانک دانشگاهی"') &&
    bankSrc.includes('params.set("origin", filters.origin)'),
  "QuestionBank.tsx must expose the origin filter and forward it to /questions and /questions/counts",
);

const questionsPageSrc = read("../src/app/questions/page.tsx");
assert.ok(
  questionsPageSrc.includes("resolveOriginParam(one(searchParams.origin))"),
  "QuestionBankPage must pass initial origin filter from URL searchParams",
);

// 4. Public sample renderers (SubjectSamples & /daily) must also use formatSampleSourceLine.
const samplesSrc = read("../src/components/samples/SubjectSamples.tsx");
assert.ok(
  samplesSrc.includes("formatSampleSourceLine(question)"),
  "SubjectSamples.tsx must format university samples via formatSampleSourceLine",
);

const dailySrc = read("../src/app/daily/questions.tsx");
assert.ok(
  dailySrc.includes("formatSampleSourceLine(question)"),
  "daily/questions.tsx must format university samples via formatSampleSourceLine",
);

// 5. API QuestionBankService must include sectionTitle in LOCKED_QUESTION_SELECT and guard chapterStats byYear.
const apiServiceSrc = read("../../api/src/modules/question-bank/question-bank.service.ts");
assert.ok(
  apiServiceSrc.includes("questionOriginWhere(filters.origin)") &&
    apiServiceSrc.includes('universitySqlCondition("q")') &&
    apiServiceSrc.includes('!row.isUniversity'),
  "QuestionBankService must filter by origin and exclude university questions from per-year Konkur frequency charts",
);

console.log("University question bank invariants passed.");
