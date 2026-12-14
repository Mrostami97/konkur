import { examSetTitle } from "./admissions";
import { toPersianDigits } from "./format";

export const UNIVERSITY_QUESTION_ID_PREFIX = "kunkurcomputer-q-uni-";
export const UNIVERSITY_SECTION_PREFIX = "بانک سؤالات دانشگاهی";

export type QuestionOrigin = "konkur" | "university";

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
  return key === "konkur" || key === "university" ? key : "";
}

export function isUniversityQuestion(question: {
  externalId?: string | null;
  sectionTitle?: string | null;
}): boolean {
  return (
    Boolean(question.externalId?.startsWith(UNIVERSITY_QUESTION_ID_PREFIX)) ||
    Boolean(question.sectionTitle?.startsWith(UNIVERSITY_SECTION_PREFIX))
  );
}

/**
 * Strips the standard «بانک سؤالات دانشگاهی · » prefix so the card header reads
 * cleanly: «بانک دانشگاهی · دانشگاه MIT (دروس ۶.۰۰۶ و ۶.۰۴۶J)».
 */
export function universitySourceName(sectionTitle?: string | null): string {
  const raw = (sectionTitle ?? "").trim();
  if (!raw) return "";
  if (raw.startsWith(UNIVERSITY_SECTION_PREFIX)) {
    return raw
      .slice(UNIVERSITY_SECTION_PREFIX.length)
      .replace(/^[\s·:\-–—]+/, "")
      .trim();
  }
  return raw;
}

/** Header line on QuestionCard and locked clusters. */
export function formatQuestionExamLine(question: QuestionOriginFields): string {
  const num = question.questionNumber ? ` · سؤال ${toPersianDigits(question.questionNumber)}` : "";
  if (isUniversityQuestion(question)) {
    const sourceName = universitySourceName(question.sectionTitle);
    return sourceName ? `بانک دانشگاهی · ${sourceName}${num}` : `بانک دانشگاهی${num}`;
  }
  return `کنکور ${question.examDegree === "PHD" ? "دکتری " : ""}${toPersianDigits(question.examYear)}${num}`;
}

/** Source line on public sample lists (/subjects/[subject] and /daily). */
export function formatSampleSourceLine(question: QuestionOriginFields): string {
  const num = question.questionNumber ? `، سؤال ${toPersianDigits(question.questionNumber)}` : "";
  if (isUniversityQuestion(question)) {
    const sourceName = universitySourceName(question.sectionTitle);
    return sourceName ? `بانک دانشگاهی · ${sourceName}${num}` : `بانک دانشگاهی${num}`;
  }
  const set = examSetTitle(question.examCode ?? null);
  return `کنکور ارشد ${set || "کامپیوتر"} ${toPersianDigits(question.examYear)}${num}`;
}
