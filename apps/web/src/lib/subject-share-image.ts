import { cache } from "react";
import { PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "./api";
import { absoluteMediaUrl, absoluteUrl, type PageShareImage } from "./seo";

export interface SummaryArticleMedia {
  slug: string;
  title?: string | null;
  assets?: { media_key: string; checksum: string; width?: number; height?: number }[] | null;
}

export interface SummaryCourseCover {
  slug: string;
  title?: string | null;
  coverUrl?: string | null;
}

export interface ShareableResourceInput {
  slug: string;
  title?: string | null;
  subjectCodes?: readonly string[];
  courses?: readonly { slug: string }[];
}

const BUDGET_SLUG_SUFFIX = "-questions-per-year";

/** Explicit handout-to-course mapping for course handouts whose list payload omits `courses`. */
const RESOURCE_COURSE_SLUGS: Record<string, string> = {
  "ds-da-handouts": "data-structures-algorithms",
  "ds-da-handouts-tests": "data-structures-algorithms-tests",
  "automata-theory-handouts": "theory-of-automata-and-computation",
  "atoumata-theory-test": "theory-of-automata-and-computation-test",
};

/**
 * Static bespoke 1200x675 real-data charts for 1406 syllabus subjects that do
 * not yet have a standalone `<subject>-questions-per-year` article in the CMS.
 */
const STATIC_SUBJECT_SHARE_IMAGES: Record<string, { path: string; alt: string }> = {
  "programming-fundamentals": {
    path: "/brand/subjects/programming-fundamentals.png",
    alt: "توزیع مبحثی تست‌های کنکور مبانی برنامه‌سازی در بانک سؤال کنکور کامپیوتر",
  },
  "linear-algebra": {
    path: "/brand/subjects/linear-algebra.png",
    alt: "توزیع مبحثی تست‌های کنکور جبر خطی در بانک سؤال کنکور کامپیوتر",
  },
};

const ARTICLE_FALLBACK_SHARE_IMAGES: Record<string, { path: string; alt: string }> = {
  "algorithm-practice-inline-test-review": {
    path: "/brand/subjects/algorithm-practice.png",
    alt: "چارچوب حل تشریحی مسائل ساختمان داده و طراحی الگوریتم کنکور کامپیوتر",
  },
  "algorithm-practice-question-analysis": {
    path: "/brand/subjects/algorithm-practice.png",
    alt: "تحلیل تست‌های ساختمان داده و طراحی الگوریتم کنکور کامپیوتر",
  },
  "algorithm-practice-loop-and-search": {
    path: "/brand/subjects/algorithm-practice.png",
    alt: "تمرین‌های تحلیل حلقه، جست‌وجوی دودویی و درهم‌سازی در الگوریتم",
  },
  "algorithm-practice-sorting-and-order-statistics": {
    path: "/brand/subjects/algorithm-practice.png",
    alt: "تمرین‌های تشریحی مرتب‌سازی و مرتبه‌های آماری در طراحی الگوریتم",
  },
  "algorithm-practice-sorting-networks-and-structures": {
    path: "/brand/subjects/algorithm-practice.png",
    alt: "تمرین‌های تشریحی شبکه‌های مرتب‌سازی و ساختمان داده در کنکور کامپیوتر",
  },
  "algorithm-practice-amortized-binary-counter": {
    path: "/brand/subjects/algorithm-practice.png",
    alt: "تمرین تشریحی تحلیل سرشکن شمارندهٔ دودویی در طراحی الگوریتم",
  },
  "algorithm-practice-paths-huffman-dynamic-programming": {
    path: "/brand/subjects/algorithm-practice.png",
    alt: "تمرین‌های تشریحی کوتاه‌ترین مسیر، هافمن و برنامه‌ریزی پویا",
  },
  "algorithm-practice-graph-traversal-and-mst": {
    path: "/brand/subjects/algorithm-practice.png",
    alt: "تمرین‌های تشریحی گراف، پیمایش و درخت پوشای کمینه",
  },
  "algorithm-practice-recurrences-divide-conquer": {
    path: "/brand/subjects/algorithm-practice.png",
    alt: "تمرین‌های تشریحی روابط بازگشتی و تقسیم‌وحل در الگوریتم",
  },
  "algorithm-practice-asymptotic-growth": {
    path: "/brand/subjects/algorithm-practice.png",
    alt: "تمرین‌های تشریحی رشد توابع و نمادهای مجانبی در الگوریتم",
  },
  "algorithm-design-practice-runtime-and-heaps": {
    path: "/brand/subjects/algorithm-practice.png",
    alt: "تمرین‌های تشریحی تحلیل زمان اجرا و صف اولویت و هرم",
  },
  "ai-courses-learning-roadmap": {
    path: "/brand/subjects/ai-learning-roadmap.png",
    alt: "مسیر یادگیری هوش مصنوعی؛ از پایهٔ کنکور تا دوره‌های دانشگاهی",
  },
};

/**
 * Returns a bespoke 1200x675 editorial chart for practice/roadmap articles that
 * were imported without an inline wide chart asset.
 */
export function articleFallbackShareImage(slug: string, altOverride?: string): PageShareImage | undefined {
  const hit = ARTICLE_FALLBACK_SHARE_IMAGES[slug];
  if (!hit) return undefined;
  return {
    url: absoluteUrl(hit.path),
    width: 1200,
    height: 675,
    alt: altOverride?.trim() || hit.alt,
  };
}

/** Subject slugs that share a canonical combined subject's 1200x675 budget chart. */
const SUBJECT_SHARE_ALIAS_SLUGS: Record<string, string> = {
  algorithms: "data-structures-algorithms",
  "data-structures": "data-structures-algorithms",
};

/**
 * Published guide articles whose bespoke 1200x675 charts serve as representative
 * visuals for standalone subjects or static 1406 planning/change guides.
 */
const ARTICLE_SHARE_KEY_BY_SLUG: Record<string, string> = {
  "phd-software-algorithms-study-guide": "software-engineering",
  "phd-information-technology-study-guide": "it-management",
  "computer-it-cs-comparison": "_guide_master_1406_changes",
  "study-plan-from-zero": "_guide_study_plan",
};

/**
 * Representative 1200x675 subject budget chart for official track, syllabus and
 * historical-budget static guides so they carry bespoke OG, Article.image and
 * Google Image Sitemap visuals rather than the generic site card.
 */
const GUIDE_SHARE_SUBJECT_SLUGS: Record<string, string> = {
  "master-computer-engineering-1406": "data-structures-algorithms",
  "master-computer-engineering-subjects-1406": "data-structures-algorithms",
  "historical-budget-computer-engineering": "data-structures-algorithms",
  "master-information-technology-1406": "computer-networks",
  "master-information-technology-subjects-1406": "computer-networks",
  "historical-budget-information-technology": "computer-networks",
  "master-computer-science-1406": "discrete-math",
  "master-computer-science-subjects-1406": "discrete-math",
  "historical-budget-computer-science": "discrete-math",
  "master-exam-changes-1406": "_guide_master_1406_changes",
  "twelve-month-study-plan": "_guide_study_plan",
  "six-month-study-plan": "_guide_study_plan",
  "three-month-study-plan": "_guide_study_plan",
  "weekly-study-plan": "_guide_study_plan",
  "working-candidate-study-plan": "_guide_study_plan",
  "final-month-review": "_guide_study_plan",
  "active-review": "_guide_study_plan",
  "error-log": "_guide_study_plan",
};

export function guideShareImage(
  slug: string,
  subjectImages: ReadonlyMap<string, PageShareImage>,
  altOverride?: string,
): PageShareImage | undefined {
  const subjectSlug = GUIDE_SHARE_SUBJECT_SLUGS[slug];
  if (!subjectSlug) return undefined;
  const hit = subjectImages.get(subjectSlug);
  if (!hit) return undefined;
  const alt = altOverride?.trim();
  return { ...hit, ...(alt ? { alt } : {}) };
}

/**
 * Infers a canonical subject slug for a handout even when its `subjectCodes`
 * array is empty in the database (e.g. course-linked handouts).
 */
export function inferResourceSubjectSlug(resource: ShareableResourceInput): string | null {
  const direct = resource.subjectCodes?.find((code) => Boolean(code?.trim()));
  if (direct) return direct;
  const courseSlugs = [
    ...(resource.courses ?? []).map((course) => course.slug),
    ...(RESOURCE_COURSE_SLUGS[resource.slug] ? [RESOURCE_COURSE_SLUGS[resource.slug]] : []),
  ];
  const combined = `${resource.slug} ${courseSlugs.join(" ")}`.toLowerCase();
  if (combined.includes("data-structures-algorithms") || combined.includes("ds-da")) {
    return "data-structures-algorithms";
  }
  if (combined.includes("automata") || combined.includes("atoumata")) {
    return "automata";
  }
  if (combined.includes("operating-systems")) {
    return "operating-systems";
  }
  return null;
}

/**
 * Builds a map from course slug -> absolute working cover URL (`/api/media/...`).
 */
export function buildCourseCoverMap(courses: readonly SummaryCourseCover[]): Map<string, PageShareImage> {
  const result = new Map<string, PageShareImage>();
  for (const course of courses) {
    const cover = course.coverUrl?.trim();
    if (!cover) continue;
    result.set(course.slug, {
      url: absoluteMediaUrl(cover),
      width: 1280,
      height: 720,
      alt: course.title?.trim() || undefined,
    });
  }
  return result;
}

/** Request-cached map of published course covers for handout OG / JSON-LD reuse. */
export const loadCourseCoverMap = cache(async (): Promise<Map<string, PageShareImage>> => {
  try {
    const listed = await apiGetPublic<SummaryCourseCover[]>("/courses", { revalidate: PUBLIC_PAGE_REVALIDATE });
    return buildCourseCoverMap(Array.isArray(listed) ? listed : []);
  } catch {
    return new Map();
  }
});

/**
 * Resolves a bespoke high-res share image for a canonical handout:
 * 1) its linked course's 1280x720 WebP cover (when available), or
 * 2) its subject's 1200x675 budget chart.
 */
export function resourceShareImage(
  resource: ShareableResourceInput,
  subjectImages: ReadonlyMap<string, PageShareImage>,
  courseCovers?: ReadonlyMap<string, PageShareImage>,
  altOverride?: string,
): PageShareImage | undefined {
  const alt = altOverride?.trim() || resource.title?.trim() || undefined;
  const courseCandidates = [
    ...(resource.courses ?? []).map((course) => course.slug),
    ...(RESOURCE_COURSE_SLUGS[resource.slug] ? [RESOURCE_COURSE_SLUGS[resource.slug]] : []),
  ];
  for (const courseSlug of courseCandidates) {
    const hit = courseCovers?.get(courseSlug);
    if (hit) return { ...hit, ...(alt ? { alt } : {}) };
  }
  const subjectSlug = inferResourceSubjectSlug(resource);
  if (subjectSlug) {
    const hit = subjectImages.get(subjectSlug);
    if (hit) return { ...hit, ...(alt ? { alt } : {}) };
  }
  return undefined;
}

/**
 * Extracts a map from subject slug -> bespoke 1200x675 budget chart image
 * from published summary articles (`<subject>-questions-per-year`).
 * Only high-resolution wide figures (>= 1000x500) qualify for OG / Discover / Image Sitemap.
 */
export function buildSubjectShareImageMap(
  articles: readonly SummaryArticleMedia[],
  subjectTitleBySlug?: ReadonlyMap<string, string>,
): Map<string, PageShareImage> {
  const result = new Map<string, PageShareImage>();
  for (const article of articles) {
    const key = article.slug.endsWith(BUDGET_SLUG_SUFFIX)
      ? article.slug.slice(0, -BUDGET_SLUG_SUFFIX.length)
      : ARTICLE_SHARE_KEY_BY_SLUG[article.slug];
    if (!key) continue;
    const wide = (article.assets ?? []).find(
      (asset) =>
        typeof asset.checksum === "string" &&
        asset.checksum.startsWith("sha256:") &&
        (asset.width ?? 0) >= 1000 &&
        (asset.height ?? 0) >= 500,
    );
    if (!wide) continue;
    const subjectTitle = subjectTitleBySlug?.get(key);
    result.set(key, {
      url: absoluteUrl(`/api/media/${wide.checksum.replace("sha256:", "")}`),
      width: wide.width,
      height: wide.height,
      alt: subjectTitle
        ? `بودجه‌بندی سؤالات ${subjectTitle} در کنکور ارشد کامپیوتر`
        : article.title?.trim() || undefined,
    });
  }
  return result;
}

/** Request-cached lookup of subject bespoke share images from `/articles?view=summary`. */
export const loadSubjectShareImages = cache(async (): Promise<Map<string, PageShareImage>> => {
  try {
    const listed = await apiGetPublic<SummaryArticleMedia[] | { items: SummaryArticleMedia[] }>(
      "/articles?view=summary",
      { revalidate: PUBLIC_PAGE_REVALIDATE },
    );
    const items = Array.isArray(listed) ? listed : listed?.items ?? [];
    return buildSubjectShareImageMap(items);
  } catch {
    return new Map();
  }
});

export function subjectShareImageFor(
  map: ReadonlyMap<string, PageShareImage>,
  slug: string,
  subjectTitle: string,
): PageShareImage | undefined {
  const direct = map.get(slug);
  if (direct) return { ...direct, alt: `بودجه‌بندی سؤالات ${subjectTitle} در کنکور ارشد کامپیوتر` };
  const alias = SUBJECT_SHARE_ALIAS_SLUGS[slug];
  if (alias) {
    const aliasHit = map.get(alias);
    if (aliasHit) return { ...aliasHit, alt: `بودجه‌بندی سؤالات ${subjectTitle} در کنکور ارشد کامپیوتر` };
  }
  const staticHit = STATIC_SUBJECT_SHARE_IMAGES[slug];
  if (staticHit) {
    return {
      url: absoluteUrl(staticHit.path),
      width: 1200,
      height: 675,
      alt: staticHit.alt,
    };
  }
  return undefined;
}
