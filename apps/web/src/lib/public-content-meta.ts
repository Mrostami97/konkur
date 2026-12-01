import { toPersianDigits } from "./format";

export type PublicContentBlock = { type: string; [key: string]: unknown };
export type PublicAsset = { media_key: string; checksum: string; width?: number; height?: number };

export interface PublicProfileReference {
  slug: string;
  displayName: string;
  roleTitle: string | null;
}

export interface PublicSourceReference {
  relation: string;
  locator: string | null;
  claim: string | null;
  order: number;
  source: {
    title: string;
    publisher: string;
    canonicalUrl: string;
    deepUrl: string | null;
    checkedAt: string;
    licenseName: string | null;
    licenseUrl: string | null;
    attributionText: string | null;
  };
}

export interface PublicArticleRecord {
  slug: string;
  title: string;
  summary: string;
  contentType: "ARTICLE" | "GUIDE" | "NEWS" | "CASE_STUDY";
  quickAnswer: string | null;
  contentBlocks: PublicContentBlock[];
  readingMinutes?: number;
  assets: PublicAsset[];
  taxonomyMajor: string[];
  taxonomyTags: string[];
  taxonomyDegrees: string[];
  taxonomyFields: string[];
  subjectCodes: string[];
  topicCodes: string[];
  seoTitle: string | null;
  seoDescription: string | null;
  validForYear: number | null;
  sourceValidatedAt: string | null;
  reviewDueAt: string | null;
  reviewedAt: string | null;
  publishedAt: string | null;
  updatedAt: string;
  sources: PublicSourceReference[];
  authorProfile: PublicProfileReference | null;
  reviewerProfile: PublicProfileReference | null;
}

export interface PublicResourceRecord {
  slug: string;
  title: string;
  summary: string;
  description: string | null;
  kind: string;
  accessMode: string;
  hostingMode: string;
  taxonomyDegrees: string[];
  taxonomyFields: string[];
  subjectCodes: string[];
  topicCodes: string[];
  reviewedAt: string | null;
  publishedAt: string | null;
  canAccess: boolean;
  externalUrl?: string;
  /** Published courses this handout comes with (detail endpoint only). */
  courses?: { slug: string; title: string }[];
  /** A paid handout’s free sample, e.g. its first chapters (detail endpoint only). */
  sample?: { slug: string; title: string } | null;
  /** On a free sample: the paid handouts it is the sample of (detail endpoint only). */
  sampleFor?: { slug: string; title: string }[];
  catalogProfile?: {
    learningType?: string;
    startLevel?: string;
    coverage?: string;
    volume?: string;
    sampleLabel?: string;
    costLabel?: string;
    relatedGuideSlugs?: string[];
  } | null;
  sources: PublicSourceReference[];
  authorProfile: PublicProfileReference | null;
  reviewerProfile: PublicProfileReference | null;
}

export interface RelatedPublicItem {
  href: string;
  title: string;
  summary?: string | null;
  label: string;
}

export function formatPublicDate(value?: string | null): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return toPersianDigits(value);
  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function publicArticlePath(article: Pick<PublicArticleRecord, "slug" | "contentType">) {
  return `${article.contentType === "GUIDE" ? "/guides" : "/articles"}/${article.slug}`;
}

export function contentTypeLabel(type: PublicArticleRecord["contentType"]) {
  return ({ ARTICLE: "مقاله", GUIDE: "راهنما", NEWS: "خبر", CASE_STUDY: "مطالعهٔ موردی" })[type];
}

export function accessModeLabel(mode: string) {
  return ({ PUBLIC: "دسترسی آزاد", ACCOUNT: "ویژهٔ اعضا", ENTITLEMENT: "ویژهٔ خریداران" } as Record<string, string>)[mode] ?? mode;
}

export function resourceKindLabel(kind: string) {
  return ({
    NOTE: "جزوه",
    VIDEO: "ویدیو",
    PDF: "فایل PDF",
    EXTERNAL_LINK: "لینک آموزشی",
    OFFICIAL_NOTICE: "اطلاعیهٔ رسمی",
    EXAM_PROGRAM: "برنامهٔ آزمون",
    REGISTRATION_BOOKLET: "دفترچهٔ ثبت‌نام",
    QUESTION_BOOKLET: "دفترچهٔ سؤال",
    ANSWER_KEY: "کلید پاسخ",
    CORRECTION: "اصلاحیه",
    ACADEMIC_SYLLABUS: "سرفصل دانشگاهی",
    OPEN_TEXTBOOK: "کتاب آزاد",
    OLYMPIAD_PROBLEM_SET: "مجموعه مسئلهٔ المپیاد",
    OLYMPIAD_SOLUTION: "حل مسئلهٔ المپیاد",
    TELEGRAM_POST: "مطلب کانال",
    TRANSCRIPT: "متن آموزش",
  } as Record<string, string>)[kind] ?? kind;
}

export function degreeLabel(degree: string) {
  return ({ MASTER: "ارشد", PHD: "دکتری", master: "ارشد", phd: "دکتری" } as Record<string, string>)[degree] ?? degree;
}
