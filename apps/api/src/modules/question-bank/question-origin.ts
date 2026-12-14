import { Prisma } from "@prisma/client";

/**
 * University-sourced authored questions live inside the same Question table
 * without a separate schema migration: every university MCQ carries this
 * externalId prefix and/or Persian section prefix so both API filters and
 * student UI badges distinguish them cleanly from official Konkur exams
 * (including Konkur questions whose answer key is authored).
 */
export const UNIVERSITY_QUESTION_ID_PREFIX = "kunkurcomputer-q-uni-";
export const UNIVERSITY_SECTION_PREFIX = "بانک سؤالات دانشگاهی";

export type QuestionOrigin = "konkur" | "university";

export function normalizeQuestionOrigin(value?: string): QuestionOrigin | undefined {
  const normalized = value?.trim().toLowerCase();
  return normalized === "konkur" || normalized === "university" ? normalized : undefined;
}

export function isUniversityQuestionRow(row: {
  externalId?: string | null;
  sectionTitle?: string | null;
}): boolean {
  return (
    Boolean(row.externalId?.startsWith(UNIVERSITY_QUESTION_ID_PREFIX)) ||
    Boolean(row.sectionTitle?.startsWith(UNIVERSITY_SECTION_PREFIX))
  );
}

export function universityQuestionWhere(): Prisma.QuestionWhereInput {
  return {
    OR: [
      { externalId: { startsWith: UNIVERSITY_QUESTION_ID_PREFIX } },
      { sectionTitle: { startsWith: UNIVERSITY_SECTION_PREFIX } },
    ],
  };
}

export function questionOriginWhere(origin?: QuestionOrigin): Prisma.QuestionWhereInput | undefined {
  if (origin === "university") return universityQuestionWhere();
  if (origin === "konkur") return { NOT: universityQuestionWhere() };
  return undefined;
}

/** SQL condition matching university-sourced questions on bare or aliased `"questions"` table. */
export function universitySqlCondition(alias?: "q"): Prisma.Sql {
  const idPattern = `${UNIVERSITY_QUESTION_ID_PREFIX}%`;
  const sectionPattern = `${UNIVERSITY_SECTION_PREFIX}%`;
  if (alias === "q") {
    return Prisma.sql`(q."externalId" LIKE ${idPattern} OR COALESCE(q."sectionTitle", '') LIKE ${sectionPattern})`;
  }
  return Prisma.sql`("externalId" LIKE ${idPattern} OR COALESCE("sectionTitle", '') LIKE ${sectionPattern})`;
}

export function originSqlClause(origin?: QuestionOrigin, alias?: "q"): Prisma.Sql {
  if (!origin) return Prisma.empty;
  const cond = universitySqlCondition(alias);
  return origin === "university" ? Prisma.sql`AND ${cond}` : Prisma.sql`AND NOT ${cond}`;
}
