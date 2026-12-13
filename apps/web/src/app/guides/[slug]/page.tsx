import { cache } from "react";
import { needsScheduleNotice, priorSchedule, REGISTRATION_NOTICE, REGISTRATION_SLUG } from "../../../lib/registration-notice";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { EditorialPageView } from "../../../components/EditorialPageView";
import {
  PublicArticleView,
  articleShareImage,
  publicArticlePath,
  type PublicArticleRecord,
  type RelatedPublicItem,
} from "../../../components/PublicContent";
import { editorialDateIso, findEditorialPage, guides, subjects as editorialSubjects } from "../../../content/editorial";
import {
  findPhase12EditorialPage,
  findPhase12Page,
  phase12EditorialPages,
  phase12PlanningPages,
  type Phase12Page,
} from "../../../content/phase12";
import { PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "../../../lib/api";
import { loadGuideReviews, withReview } from "../../../lib/guide-reviews";
import { canonicalHref, isMergedGuide, withoutMergedGuides } from "../../../lib/merged-pages";
import { pageMetadata } from "../../../lib/seo";
import {
  articleFallbackShareImage,
  guideShareImage,
  loadSubjectShareImages,
  resolveArticleFallbackShareImage,
} from "../../../lib/subject-share-image";
import { relatedArticleItems, type RelatedArticleCandidate } from "../../../lib/related-articles";
import { relatedTaxonomyItems } from "../../../lib/related-taxonomy";
import {
  effectiveArticleSubjectCodes,
  relatedTopicItemsForArticle,
  syllabusSubjectsForArticle,
  withEffectiveArticleTaxonomy,
  type SubjectChapterStats,
} from "../../../lib/topic-hub";

interface TaxonomyEntry {
  code: string;
  slug: string;
  title: string;
}

// Rendered on a page's first request and then served from cache for
// PUBLIC_PAGE_REVALIDATE seconds. Nothing is prerendered at build (the image is
// built without the API); the empty list is what makes the route cacheable.
export const revalidate = 60;
export function generateStaticParams() {
  return [];
}
const cached = { revalidate: PUBLIC_PAGE_REVALIDATE };

const loadGuide = cache(async (slug: string) => {
  try {
    return { article: await apiGetPublic<PublicArticleRecord>(`/articles/${encodeURIComponent(slug)}`, cached), unavailable: false };
  } catch {
    return { article: null, unavailable: true };
  }
});

const subjectTitleBySlug = new Map(editorialSubjects.map((item) => [item.slug, item.title]));

const STATIC_GUIDE_SEO_OVERRIDES: Record<string, { title: string; description: string }> = {
  "master-computer-engineering-1406": {
    title: "کنکور ارشد کامپیوتر ۱۴۰۶؛ دروس، ضرایب، منابع و بودجه‌بندی",
    description:
      "در کنکور ارشد کامپیوتر ۱۴۰۶ (کد ۱۲۷۷) ضریب زبان ۱، ریاضیات ۲ و تخصصی ۴ است. جدول دروس، تغییرات نسبت به ۱۴۰۵، منابع و ظرفیت گرایش‌ها را ببین.",
  },
  "master-exam-changes-1406": {
    title: "تغییرات کنکور ارشد کامپیوتر ۱۴۰۶؛ دروس حذف و اضافه‌شده",
    description:
      "جبر خطی و مبانی برنامه‌سازی به ۱۲۷۷ اضافه شدند. تغییر درس‌ها و ضرایب ۱۴۰۶ را با ۱۴۰۵ مقایسه کن و تفاوت مهندسی کامپیوتر با IT و علوم کامپیوتر را ببین.",
  },
};

async function loadGuideFallbackImage(article: PublicArticleRecord) {
  if (articleShareImage(article)) return undefined;
  const direct = articleFallbackShareImage(article.slug, article.title);
  if (direct) return direct;
  const effectiveSubjects = effectiveArticleSubjectCodes(article);
  if (effectiveSubjects.length === 0) return undefined;
  return resolveArticleFallbackShareImage(
    article,
    await loadSubjectShareImages(),
    effectiveSubjects,
    subjectTitleBySlug,
  );
}

export async function generateMetadata({ params: pendingParams }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await pendingParams;
  const result = await loadGuide(params.slug);
  if (result.article) {
    const update = result.article.slug === REGISTRATION_SLUG && needsScheduleNotice(result.article);
    const fallbackImage = update ? undefined : await loadGuideFallbackImage(result.article);
    return pageMetadata({
      title: update ? REGISTRATION_NOTICE.title : result.article.seoTitle ?? result.article.title,
      description: update ? REGISTRATION_NOTICE.description : result.article.seoDescription ?? result.article.summary,
      path: publicArticlePath(result.article),
      type: "article",
      publishedTime: result.article.publishedAt,
      modifiedTime: result.article.reviewedAt,
      image: update ? undefined : articleShareImage(result.article) ?? fallbackImage,
    });
  }
  const staticGuide = findEditorialPage(params.slug) ?? findPhase12EditorialPage(params.slug);
  if (staticGuide && [...guides, ...phase12EditorialPages].some((item) => item.slug === params.slug)) {
    const shareImage = guideShareImage(staticGuide.slug, await loadSubjectShareImages(), staticGuide.title);
    const seoOverride = staticGuide.slug === REGISTRATION_SLUG && priorSchedule(staticGuide.slug, staticGuide.quickAnswer ?? "")
      ? REGISTRATION_NOTICE : STATIC_GUIDE_SEO_OVERRIDES[staticGuide.slug];
    return pageMetadata({
      title: seoOverride?.title ?? staticGuide.title,
      description: seoOverride?.description ?? staticGuide.description,
      path: `/guides/${staticGuide.slug}`,
      type: "article",
      publishedTime: editorialDateIso(staticGuide.publishedAt),
      modifiedTime: staticGuide.reviewer === "در انتظار بازبینی انسانی" ? undefined : (staticGuide.reviewedAtIso ?? editorialDateIso(staticGuide.reviewedAt)),
      image: shareImage,
    });
  }
  return {};
}

async function relatedContent(article: PublicArticleRecord): Promise<RelatedPublicItem[]> {
  const syllabusSubjects = syllabusSubjectsForArticle(article);
  const [subjects, topics, catalog, statsEntries] = await Promise.all([
    apiGetPublic<TaxonomyEntry[]>("/subjects", cached).catch(() => []),
    apiGetPublic<TaxonomyEntry[]>("/topics", cached).catch(() => []),
    apiGetPublic<RelatedArticleCandidate[]>("/articles?view=summary", cached).catch(() => []),
    Promise.all(
      syllabusSubjects.map(async (subjectCode) => {
        const stats = await apiGetPublic<SubjectChapterStats>(
          `/questions/chapter-stats?subjectCode=${encodeURIComponent(subjectCode)}`,
          cached,
        ).catch(() => null);
        return [subjectCode, stats] as const;
      }),
    ),
  ]);
  const enrichedArticle = withEffectiveArticleTaxonomy(article);
  const enrichedCatalog = (catalog ?? []).map((item) => withEffectiveArticleTaxonomy(item));
  const topicHubs = relatedTopicItemsForArticle(enrichedArticle, new Map(statsEntries), 3);
  const combined: RelatedPublicItem[] = [
    ...relatedTaxonomyItems(enrichedArticle, subjects ?? [], topics ?? []),
    ...topicHubs,
    ...relatedArticleItems(enrichedArticle, enrichedCatalog, 4),
  ];
  const seen = new Set<string>();
  return combined.filter((item) => !seen.has(item.href) && Boolean(seen.add(item.href)));
}

const PLANNING_SIBLING_PRIORITY = [
  "working-candidate-study-plan",
  "twelve-month-study-plan",
  "three-month-study-plan",
  "six-month-study-plan",
  "weekly-study-plan",
] as const;

const TRACK_COMPANION_LINKS: Record<string, RelatedPublicItem[]> = {
  "master-computer-engineering-1406": [
    {
      href: "/articles/exam-1405-analysis",
      title: "تحلیل کنکور ارشد کامپیوتر ۱۴۰۵؛ کلید، سطح دشواری و درصد هر رتبه",
      label: "تحلیل آزمون ۱۴۰۵",
      summary: "مقایسهٔ سطح دشواری ۱۴۰۵ با ۱۴۰۴، درصد لازم برای رتبه‌های برتر و نقش ریاضی و زبان در کارنامه‌ها.",
    },
    {
      href: "/guides/historical-budget-computer-engineering",
      title: "بودجه‌بندی تاریخی کنکور ارشد مهندسی کامپیوتر",
      label: "بودجه‌بندی رسمی",
      summary: "مرجع سهم سؤالات هر درس در دفترچه‌های ادوار گذشتهٔ مجموعهٔ ۱۲۷۷.",
    },
    {
      href: "/guides/computer-it-cs-comparison",
      title: "مقایسهٔ مهندسی کامپیوتر، فناوری اطلاعات و علوم کامپیوتر",
      label: "انتخاب مسیر",
      summary: "مقایسهٔ مواد رسمی ۱۴۰۶، ضرایب و نوع مسئله در مجموعه‌های ۱۲۷۷، ۱۲۷۶ و ۱۲۰۹.",
    },
    {
      href: "/guides/computer-engineering-master-specializations",
      title: "مقایسهٔ گرایش‌های ارشد مهندسی کامپیوتر",
      label: "شناخت گرایش",
      summary: "چارچوب بررسی نرم‌افزار، هوش، معماری، شبکه و امنیت بر اساس درس، استاد و آزمایشگاه.",
    },
    {
      href: "/subjects/software-engineering",
      title: "مهندسی نرم‌افزار؛ دانش تکمیلی مسیر کامپیوتر",
      label: "صفحهٔ درس",
      summary: "وضعیت درس در دفترچهٔ ۱۴۰۶، پیش‌نیازها و نقش آن در مسیر مهندسی کامپیوتر.",
    },
  ],
  "master-computer-engineering-subjects-1406": [
    {
      href: "/guides/historical-budget-computer-engineering",
      title: "بودجه‌بندی تاریخی کنکور ارشد مهندسی کامپیوتر",
      label: "بودجه‌بندی رسمی",
      summary: "مرجع سهم سؤالات هر درس در دفترچه‌های ادوار گذشتهٔ مجموعهٔ ۱۲۷۷.",
    },
    {
      href: "/subjects/software-engineering",
      title: "مهندسی نرم‌افزار؛ دانش تکمیلی مسیر کامپیوتر",
      label: "صفحهٔ درس",
      summary: "وضعیت درس در دفترچهٔ ۱۴۰۶، پیش‌نیازها و نقش آن در مسیر مهندسی کامپیوتر.",
    },
  ],
  "master-information-technology-1406": [
    {
      href: "/guides/historical-budget-information-technology",
      title: "بودجه‌بندی تاریخی کنکور ارشد مهندسی فناوری اطلاعات",
      label: "بودجه‌بندی رسمی",
      summary: "مرجع سهم سؤالات هر درس در دفترچه‌های ادوار گذشتهٔ مجموعهٔ ۱۲۷۶.",
    },
    {
      href: "/guides/computer-it-cs-comparison",
      title: "مقایسهٔ مهندسی کامپیوتر، فناوری اطلاعات و علوم کامپیوتر",
      label: "انتخاب مسیر",
      summary: "تفاوت مواد رسمی ۱۴۰۶ و ضرایب سه مجموعهٔ ۱۲۷۷، ۱۲۷۶ و ۱۲۰۹.",
    },
    {
      href: "/guides/information-technology-specializations-careers",
      title: "گرایش‌ها و مسیرهای حرفه‌ای فناوری اطلاعات",
      label: "شناخت گرایش",
      summary: "تفکیک لایهٔ فنی (شبکه، داده، امنیت) و لایهٔ سازمانی IT بر اساس سرفصل و پروژه.",
    },
    {
      href: "/subjects/it-management",
      title: "اصول و خدمات فناوری اطلاعات؛ دانش تکمیلی مسیر IT",
      label: "صفحهٔ درس",
      summary: "وضعیت درس در دفترچهٔ ۱۴۰۶ و نگاه سازمانی به خدمات و تجارت الکترونیکی.",
    },
  ],
  "master-information-technology-subjects-1406": [
    {
      href: "/guides/historical-budget-information-technology",
      title: "بودجه‌بندی تاریخی کنکور ارشد مهندسی فناوری اطلاعات",
      label: "بودجه‌بندی رسمی",
      summary: "مرجع سهم سؤالات هر درس در دفترچه‌های ادوار گذشتهٔ مجموعهٔ ۱۲۷۶.",
    },
    {
      href: "/subjects/it-management",
      title: "اصول و خدمات فناوری اطلاعات؛ دانش تکمیلی مسیر IT",
      label: "صفحهٔ درس",
      summary: "وضعیت درس در دفترچهٔ ۱۴۰۶ و نگاه سازمانی به خدمات و تجارت الکترونیکی.",
    },
  ],
  "master-computer-science-1406": [
    {
      href: "/guides/historical-budget-computer-science",
      title: "بودجه‌بندی تاریخی کنکور ارشد علوم کامپیوتر",
      label: "بودجه‌بندی رسمی",
      summary: "مرجع سهم سؤالات هر درس در دفترچه‌های ادوار گذشتهٔ مجموعهٔ ۱۲۰۹.",
    },
    {
      href: "/guides/computer-it-cs-comparison",
      title: "مقایسهٔ مهندسی کامپیوتر، فناوری اطلاعات و علوم کامپیوتر",
      label: "انتخاب مسیر",
      summary: "مقایسهٔ مجموعهٔ ۱۲۰۹ با ۱۲۷۷ و ۱۲۷۶ از نظر ریاضیات، الگوریتم و ضرایب ۱۴۰۶.",
    },
    {
      href: "/guides/computer-science-specializations-research",
      title: "گرایش‌ها و مسیر پژوهشی علوم کامپیوتر",
      label: "شناخت گرایش",
      summary: "چارچوب شناخت شاخه‌های نظری، الگوریتمی و محاسباتی و سنجش آمادگی ریاضی.",
    },
  ],
  "master-computer-science-subjects-1406": [
    {
      href: "/guides/historical-budget-computer-science",
      title: "بودجه‌بندی تاریخی کنکور ارشد علوم کامپیوتر",
      label: "بودجه‌بندی رسمی",
      summary: "مرجع سهم سؤالات هر درس در دفترچه‌های ادوار گذشتهٔ مجموعهٔ ۱۲۰۹.",
    },
  ],
};

function staticGuideRelated(slug: string, phase12?: Phase12Page): RelatedPublicItem[] {
  const base: RelatedPublicItem[] = (phase12?.internalLinks ?? []).map((item) => ({
    href: canonicalHref(item.href),
    title: item.title,
    label: item.label,
    summary: item.description,
  }));
  const seen = new Set<string>([`/guides/${slug}`, ...base.map((item) => item.href)]);
  const pushUnique = (item: RelatedPublicItem) => {
    const href = canonicalHref(item.href);
    if (seen.has(href)) return;
    seen.add(href);
    base.push({ ...item, href });
  };
  for (const companion of TRACK_COMPANION_LINKS[slug] ?? []) {
    pushUnique(companion);
  }
  if (phase12?.kind === "PLANNING") {
    let added = 0;
    for (const candidateSlug of PLANNING_SIBLING_PRIORITY) {
      if (added >= 2) break;
      if (candidateSlug === slug || isMergedGuide(candidateSlug)) continue;
      const sibling = phase12PlanningPages.find((page) => page.slug === candidateSlug);
      if (!sibling) continue;
      const href = canonicalHref(`/guides/${sibling.slug}`);
      if (seen.has(href)) continue;
      seen.add(href);
      base.push({
        href,
        title: sibling.title,
        label: sibling.category,
        summary: sibling.description,
      });
      added += 1;
    }
  }
  return base;
}

export default async function GuidePage({ params: pendingParams }: { params: Promise<{ slug: string }> }) {
  const params = await pendingParams;
  // next.config.mjs answers these first; this keeps the merge if that layer is bypassed.
  if (isMergedGuide(params.slug)) permanentRedirect(canonicalHref(`/guides/${params.slug}`));
  const result = await loadGuide(params.slug);
  const phase12 = findPhase12Page(params.slug);
  if (result.article) {
    // An article reached here is redirected to /articles by middleware.ts; if
    // that list was stale, the page still shows it, with its own canonical.
    const [related, fallbackShareImage] = await Promise.all([
      relatedContent(result.article),
      loadGuideFallbackImage(result.article),
    ]);
    const view = (
      <PublicArticleView
        article={result.article}
        related={related}
        fallbackShareImage={fallbackShareImage}
        inferredSubjectCodes={effectiveArticleSubjectCodes(result.article)}
      />
    );
    return phase12 ? <div data-phase12="verified-guide">{view}</div> : view;
  }
  const baseGuide = findEditorialPage(params.slug) ?? findPhase12EditorialPage(params.slug);
  const staticGuide = baseGuide && withReview(baseGuide, (await loadGuideReviews(cached)).get(baseGuide.slug));
  if (!staticGuide || ![...guides, ...phase12EditorialPages].some((item) => item.slug === params.slug)) {
    if (result.unavailable) throw new Error("Public content service is unavailable");
    notFound();
  }
  const shareImage = guideShareImage(staticGuide.slug, await loadSubjectShareImages(), staticGuide.title);
  const view = (
    <EditorialPageView
      page={staticGuide}
      basePath="/guides"
      related={staticGuideRelated(staticGuide.slug, phase12)}
      showOfficialDisclaimer={!phase12 || phase12.kind === "OFFICIAL"}
      shareImage={shareImage}
    />
  );
  return phase12 ? <div data-phase12="verified-guide">{view}</div> : view;
}
