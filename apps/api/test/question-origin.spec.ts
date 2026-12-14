import {
  UNIVERSITY_QUESTION_ID_PREFIX,
  UNIVERSITY_SECTION_PREFIX,
  isUniversityQuestionRow,
  normalizeQuestionOrigin,
  questionOriginWhere,
} from "../src/modules/question-bank/question-origin";

describe("question-origin helpers", () => {
  it("normalizes origin query values strictly", () => {
    expect(normalizeQuestionOrigin("university")).toBe("university");
    expect(normalizeQuestionOrigin("  KONKUR ")).toBe("konkur");
    expect(normalizeQuestionOrigin("")).toBeUndefined();
    expect(normalizeQuestionOrigin("other")).toBeUndefined();
    expect(normalizeQuestionOrigin(undefined)).toBeUndefined();
  });

  it("identifies university rows without catching Konkur rows whose key is authored", () => {
    expect(
      isUniversityQuestionRow({
        externalId: `${UNIVERSITY_QUESTION_ID_PREFIX}mit-algo-001`,
        sectionTitle: `${UNIVERSITY_SECTION_PREFIX} · دانشگاه MIT`,
      }),
    ).toBe(true);
    expect(
      isUniversityQuestionRow({
        externalId: "custom-uni-id",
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

  it("builds Prisma origin filters for both university and konkur modes", () => {
    expect(questionOriginWhere(undefined)).toBeUndefined();
    const uniWhere = questionOriginWhere("university");
    expect(uniWhere).toEqual({
      OR: [
        { externalId: { startsWith: UNIVERSITY_QUESTION_ID_PREFIX } },
        { sectionTitle: { startsWith: UNIVERSITY_SECTION_PREFIX } },
      ],
    });
    const konkurWhere = questionOriginWhere("konkur");
    expect(konkurWhere).toEqual({ NOT: uniWhere });
  });
});
