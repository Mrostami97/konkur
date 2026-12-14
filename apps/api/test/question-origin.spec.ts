import {
  AUTHORED_SECTION_PREFIX,
  UNIVERSITY_QUESTION_ID_PREFIX,
  UNIVERSITY_SECTION_PREFIX,
  isUniversityQuestionRow,
  normalizeQuestionOrigin,
  questionOriginWhere,
} from "../src/modules/question-bank/question-origin";

describe("question-origin helpers", () => {
  it("normalizes origin query values including authored alias", () => {
    expect(normalizeQuestionOrigin("university")).toBe("university");
    expect(normalizeQuestionOrigin("authored")).toBe("university");
    expect(normalizeQuestionOrigin("  AUTHORED ")).toBe("university");
    expect(normalizeQuestionOrigin("  KONKUR ")).toBe("konkur");
    expect(normalizeQuestionOrigin("")).toBeUndefined();
    expect(normalizeQuestionOrigin("other")).toBeUndefined();
    expect(normalizeQuestionOrigin(undefined)).toBeUndefined();
  });

  it("identifies authored/university rows without catching official Konkur rows whose key is authored", () => {
    expect(
      isUniversityQuestionRow({
        externalId: `${UNIVERSITY_QUESTION_ID_PREFIX}mit-algo-001`,
        sectionTitle: `${AUTHORED_SECTION_PREFIX} · الهام‌گرفته از MIT`,
      }),
    ).toBe(true);
    expect(
      isUniversityQuestionRow({
        externalId: "custom-authored-id",
        sectionTitle: `${AUTHORED_SECTION_PREFIX} · دانشگاه شریف`,
      }),
    ).toBe(true);
    expect(
      isUniversityQuestionRow({
        externalId: "legacy-uni-id",
        sectionTitle: `${UNIVERSITY_SECTION_PREFIX} · دانشگاه شریف`,
      }),
    ).toBe(true);
    expect(
      isUniversityQuestionRow({
        externalId: "kunkurcomputer-q-1403-1277-045",
        sectionTitle: "ساختمان داده‌ها و الگوریتم‌ها",
      }),
    ).toBe(false);
    expect(
      isUniversityQuestionRow({
        externalId: "kunkurcomputer-q-phd-1405-2106-012",
        sectionTitle: null,
      }),
    ).toBe(false);
  });

  it("builds Prisma origin filters for both authored/university and konkur modes", () => {
    expect(questionOriginWhere(undefined)).toBeUndefined();
    const uniWhere = questionOriginWhere("university");
    expect(uniWhere).toEqual({
      OR: [
        { externalId: { startsWith: UNIVERSITY_QUESTION_ID_PREFIX } },
        { sectionTitle: { startsWith: AUTHORED_SECTION_PREFIX } },
        { sectionTitle: { startsWith: UNIVERSITY_SECTION_PREFIX } },
      ],
    });
    const konkurWhere = questionOriginWhere("konkur");
    expect(konkurWhere).toEqual({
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
    });
  });
});
