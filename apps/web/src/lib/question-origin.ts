import { examSetTitle } from "./admissions";
import { toPersianDigits } from "./format";

export const UNIVERSITY_QUESTION_ID_PREFIX = "kunkurcomputer-q-uni-";
export const AUTHORED_SECTION_PREFIX = "تألیفی · نزدیک به کنکور";
export const UNIVERSITY_SECTION_PREFIX = "بانک سؤالات دانشگاهی";

export type QuestionOrigin = "konkur" | "authored";

export interface QuestionOriginFields {
  externalId?: string | null;
  sectionTitle?: string | null;
  examDegree?: string | null;
  examCode?: string | null;
  examYear: number;
  questionNumber?: number | null;
}

export function resolveOriginParam(raw: string): "" | QuestionOrigin {
  const key = raw.trim().toLowerCase();
  if (key === "konkur") return "konkur";
  if (key === "authored" || key === "university") return "authored";
  return "";
}

export function isUniversityQuestion(question: {
  externalId?: string | null;
  sectionTitle?: string | null;
}): boolean {
  return (
    Boolean(question.externalId?.startsWith(UNIVERSITY_QUESTION_ID_PREFIX)) ||
    Boolean(question.sectionTitle?.startsWith(AUTHORED_SECTION_PREFIX)) ||
    Boolean(question.sectionTitle?.startsWith(UNIVERSITY_SECTION_PREFIX))
  );
}

/**
 * Strips the standard authored/university section prefix so the card header
 * reads concisely: «تألیفی · نزدیک به کنکور (دانشگاه شریف) · سؤال ۱».
 */
export function universitySourceName(sectionTitle?: string | null): string {
  const raw = (sectionTitle ?? "").trim();
  if (!raw) return "";
  for (const prefix of [AUTHORED_SECTION_PREFIX, UNIVERSITY_SECTION_PREFIX]) {
    if (raw.startsWith(prefix)) {
      return raw
        .slice(prefix.length)
        .replace(/^[\s·:\-–—]+/, "")
        .trim();
    }
  }
  return raw;
}

/** Header line on QuestionCard and locked clusters. */
export function formatQuestionExamLine(question: QuestionOriginFields): string {
  const num = question.questionNumber ? ` · سؤال ${toPersianDigits(question.questionNumber)}` : "";
  if (isUniversityQuestion(question)) {
    const sourceName = universitySourceName(question.sectionTitle);
    return sourceName ? `تألیفی · نزدیک به کنکور (${sourceName})${num}` : `تألیفی · نزدیک به کنکور${num}`;
  }
  return `کنکور ${question.examDegree === "PHD" ? "دکتری " : ""}${toPersianDigits(question.examYear)}${num}`;
}

/** Source line on public sample lists (/subjects/[subject], /questions/authored, and /daily). */
export function formatSampleSourceLine(question: QuestionOriginFields): string {
  const num = question.questionNumber ? `، سؤال ${toPersianDigits(question.questionNumber)}` : "";
  if (isUniversityQuestion(question)) {
    const sourceName = universitySourceName(question.sectionTitle);
    return sourceName ? `تألیفی · نزدیک به کنکور (${sourceName})${num}` : `تألیفی · نزدیک به کنکور${num}`;
  }
  const set = examSetTitle(question.examCode ?? null);
  return `کنکور ارشد ${set || "کامپیوتر"} ${toPersianDigits(question.examYear)}${num}`;
}
