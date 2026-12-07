/**
 * Subject-code alias groups and Persian subject titles for question-bank grants.
 *
 * Questions in the 1406 bank are filed under canonical codes (for example,
 * `data-structures-algorithms`, `databases`, and `statistics`), whereas older
 * taxonomy rows, editorial tags, or manually created products may use legacy
 * codes (`data-structures`, `algorithms`, `database-systems`,
 * `engineering-probability`, `probability-statistics`). Resolving alias groups
 * in one place ensures a single-subject bank grant unlocks its subject's
 * questions regardless of which code variant the product carries.
 */

const SUBJECT_ALIAS_GROUPS: readonly (readonly [string, ...string[]])[] = [
  ["data-structures-algorithms", "data-structures", "algorithms"],
  ["databases", "database-systems"],
  ["statistics", "engineering-probability", "probability-statistics"],
];

export const BANK_SUBJECT_TITLES: Readonly<Record<string, string>> = {
  english: "زبان عمومی و تخصصی انگلیسی",
  "discrete-math": "ریاضیات گسسته",
  statistics: "آمار و احتمال مهندسی",
  "linear-algebra": "جبر خطی",
  "programming-fundamentals": "مبانی کامپیوتر و برنامه‌سازی",
  "digital-logic": "مدارهای منطقی",
  "computer-architecture": "معماری کامپیوتر",
  "data-structures-algorithms": "داده‌ساختارها و الگوریتم‌ها",
  "data-structures": "ساختمان داده‌ها",
  algorithms: "طراحی الگوریتم‌ها",
  automata: "نظریه زبان‌ها و ماشین‌ها",
  "operating-systems": "سیستم‌های عامل",
  "artificial-intelligence": "هوش مصنوعی",
  "computer-networks": "شبکه‌های کامپیوتری",
  databases: "طراحی پایگاه داده‌ها",
  "software-engineering": "مهندسی نرم‌افزار",
  "it-management": "اصول و خدمات فناوری اطلاعات",
  "general-math": "ریاضی عمومی",
  "engineering-math": "ریاضیات مهندسی",
  signals: "سیگنال‌ها و سیستم‌ها",
  "digital-electronics": "الکترونیک دیجیتال",
  management: "اصول و مبانی مدیریت",
};

const CANONICAL_BY_CODE = new Map<string, string>();
const VARIANTS_BY_CODE = new Map<string, readonly string[]>();

for (const group of SUBJECT_ALIAS_GROUPS) {
  const canonical = group[0];
  for (const code of group) {
    CANONICAL_BY_CODE.set(code, canonical);
    VARIANTS_BY_CODE.set(code, group);
  }
}

/** Normalizes a bank subject code to its canonical 1406 question-bank code. */
export function canonicalBankSubjectCode(subjectCode: string): string {
  const normalized = subjectCode.trim().toLowerCase();
  return CANONICAL_BY_CODE.get(normalized) ?? normalized;
}

/** All subject-code variants that represent the same subject bank. */
export function bankSubjectCodeVariants(subjectCode: string): string[] {
  const normalized = subjectCode.trim().toLowerCase();
  if (!normalized) return [];
  const variants = VARIANTS_BY_CODE.get(normalized);
  return variants ? [...variants] : [normalized];
}

/** Persian display title for a bank subject code, falling back to the code itself. */
export function bankSubjectTitle(subjectCode: string): string {
  const normalized = subjectCode.trim().toLowerCase();
  const canonical = canonicalBankSubjectCode(normalized);
  return BANK_SUBJECT_TITLES[canonical] ?? BANK_SUBJECT_TITLES[normalized] ?? normalized;
}
