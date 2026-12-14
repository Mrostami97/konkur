import { Prisma } from "@prisma/client";

/**
 * Authored Konkoor-style questions (modeled on top university exams and exam
 * designers) live inside the same Question table without a schema migration:
 * every authored item carries this externalId prefix and/or Persian section
 * prefix so API filters, stats guards, and student badges distinguish them
 * cleanly from official Konkur exams (including official Konkur items whose
 * answer key was authored by the editorial team).
 */
export const UNIVERSITY_QUESTION_ID_PREFIX = "kunkurcomputer-q-uni-";
export const AUTHORED_SECTION_PREFIX = "تألیفی · نزدیک به کنکور";
export const UNIVERSITY_SECTION_PREFIX = "بانک سؤالات دانشگاهی";

export type QuestionOrigin = "konkur" | "university";

export function normalizeQuestionOrigin(value?: string): QuestionOrigin | undefined {
  const normalized = value?.trim().toLowerCase();
  if (normalized === "konkur") return "konkur";
  if (normalized === "university" || normalized === "authored") return "university";
  return undefined;
}

export function isUniversityQuestionRow(row: {
  externalId?: string | null;
  sectionTitle?: string | null;
}): boolean {
  return (
    Boolean(row.externalId?.startsWith(UNIVERSITY_QUESTION_ID_PREFIX)) ||
    Boolean(row.sectionTitle?.startsWith(AUTHORED_SECTION_PREFIX)) ||
    Boolean(row.sectionTitle?.startsWith(UNIVERSITY_SECTION_PREFIX))
  );
}

export function universityQuestionWhere(): Prisma.QuestionWhereInput {
  return {
    OR: [
      { externalId: { startsWith: UNIVERSITY_QUESTION_ID_PREFIX } },
      { sectionTitle: { startsWith: AUTHORED_SECTION_PREFIX } },
      { sectionTitle: { startsWith: UNIVERSITY_SECTION_PREFIX } },
    ],
  };
}

export function questionOriginWhere(origin?: QuestionOrigin): Prisma.QuestionWhereInput | undefined {
  if (origin === "university") return universityQuestionWhere();
  if (origin === "konkur") {
    // Explicit `sectionTitle: null` branch avoids SQL three-valued NULL filtering out
    // official Konkur rows that have no printed sectionTitle.
    return {
      AND: [
        { NOT: { externalId: { startsWith: UNIVERSITY_QUESTION_ID_PREFIX } } },
        {
          OR: [
            { sectionTitle: null },
            {
              AND: [
                { NOT: { sectionTitle: { startsWith: AUTHORED_SECTION_PREFIX } } },
                { NOT: { sectionTitle: { startsWith: UNIVERSITY_SECTION_PREFIX } } },
              ],
            },
          ],
        },
      ],
    };
  }
  return undefined;
}

/** SQL condition matching authored/university questions on bare or aliased `"questions"` table. */
export function universitySqlCondition(alias?: "q"): Prisma.Sql {
  const idPattern = `${UNIVERSITY_QUESTION_ID_PREFIX}%`;
  const authoredPattern = `${AUTHORED_SECTION_PREFIX}%`;
  const uniPattern = `${UNIVERSITY_SECTION_PREFIX}%`;
  if (alias === "q") {
    return Prisma.sql`(q."externalId" LIKE ${idPattern} OR COALESCE(q."sectionTitle", '') LIKE ${authoredPattern} OR COALESCE(q."sectionTitle", '') LIKE ${uniPattern})`;
  }
  return Prisma.sql`("externalId" LIKE ${idPattern} OR COALESCE("sectionTitle", '') LIKE ${authoredPattern} OR COALESCE("sectionTitle", '') LIKE ${uniPattern})`;
}

export function originSqlClause(origin?: QuestionOrigin, alias?: "q"): Prisma.Sql {
  if (!origin) return Prisma.empty;
  const cond = universitySqlCondition(alias);
  return origin === "university" ? Prisma.sql`AND ${cond}` : Prisma.sql`AND NOT ${cond}`;
}
