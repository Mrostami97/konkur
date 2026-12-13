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
import { editorialDateIso, findEditorialPage, guides, subjects as editorialSubjects, type EditorialPage } from "../../../content/editorial";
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

/**
 * Differentiates DB-published sibling guides so they reinforce (never compete with)
 * the canonical Master 1406 pillar (/guides/master-computer-engineering-1406) on
 * the head query «کنکور ارشد کامپیوتر», while matching each guide's exact intent.
 */
const DB_GUIDE_SEO_OVERRIDES: Record<string, { seoTitle: string; seoDescription: string }> = {
  "master-computer-exam-years-guide": {
    seoTitle: "تحلیل سال‌به‌سال آزمون‌های ارشد کامپیوتر ۱۴۰۰ تا ۱۴۰۵",
    seoDescription:
      "مقایسهٔ سطح دشواری، درصد لازم برای هر رتبه و روند تغییرات آزمون‌های ارشد کامپیوتر از ۱۴۰۰ تا ۱۴۰۵ بر پایهٔ کارنامه‌های واقعی و کلید رسمی.",
  },
  "master-computer-1406-preparation-guide": {
    seoTitle: "برنامهٔ جامع مطالعه و آمادگی ارشد کامپیوتر ۱۴۰۶",
    seoDescription:
      "نقشهٔ قدم‌به‌قدم مطالعهٔ ارشد کامپیوتر ۱۴۰۶: تقسیم‌بندی زمان تا اردیبهشت، اولویت درس‌های ضریب ۴، برنامهٔ مرور و تست‌زنی فصل‌به‌فصل.",
  },
  "master-computer-subjects-and-coefficients-guide": {
    seoTitle: "ارزش و ضرایب هر درس در ارشد مهندسی کامپیوتر ۱۴۰۶",
    seoDescription:
      "تحلیل اثر هر درس در رتبهٔ نهایی ارشد کامپیوتر ۱۴۰۶: مقایسهٔ ضرایب جدید (زبان ۱، ریاضی ۲، تخصصی ۴) با بازده مطالعه و درصد رتبه‌های برتر.",
  },
  "master-computer-admissions-guide": {
    seoTitle: "رتبه و درصد قبولی دانشگاه‌ها و گرایش‌های ارشد کامپیوتر",
    seoDescription:
      "جدول و تحلیل رتبه و درصد قبولی روزانه و شبانه در شریف، تهران، امیرکبیر، علم و صنعت و دانشگاه‌های برتر کشور به تفکیک گرایش‌های ارشد کامپیوتر.",
  },
  "computer-engineering-master-specializations": {
    seoTitle: "مقایسهٔ گرایش‌های ارشد کامپیوتر ۱۴۰۶؛ چارت، پژوهش و بازار",
    seoDescription:
      "مقایسهٔ عملی هوش مصنوعی، نرم‌افزار، معماری، شبکه، رایانش امن و الگوریتم در ارشد کامپیوتر بر پایهٔ چارت رسمی، ظرفیت پذیرش و مسیر پژوهشی.",
  },
  "phd-computer-engineering-1406": {
    seoTitle: "کنکور دکتری کامپیوتر ۱۴۰۶؛ آزمون ۱۶ بهمن، دروس و منابع",
    seoDescription:
      "راهنمای کامل دکتری مهندسی و علم کامپیوتر ۱۴۰۶ (کد ۲۳۵۴): تاریخ آزمون ۱۶ بهمن ۱۴۰۵، مواد و ضرایب رسمی، رشته‌های کارشناسی ارشد مجاز و منابع.",
  },
};

function withGuideSeoOverride(article: PublicArticleRecord): PublicArticleRecord {
  const override = DB_GUIDE_SEO_OVERRIDES[article.slug];
  return override ? { ...article, ...override } : article;
}

const MASTER_PILLAR_UPWARD_LINKS: RelatedPublicItem[] = [
  {
    href: "/guides/master-computer-engineering-1406",
    title: "کنکور ارشد کامپیوتر ۱۴۰۶؛ راهنمای جامع دروس، ضرایب، منابع و گرایش‌ها",
    label: "راهنمای مرجع ۱۴۰۶",
    summary: "نمای کامل مجموعهٔ ۱۲۷۷، جدول ۱۱ درس، تغییرات ۱۴۰۶ نسبت به ۱۴۰۵، منابع و ظرفیت پذیرش.",
  },
  {
    href: "/questions/subjects",
    title: "بانک تست فصل‌به‌فصل کنکور ارشد و دکتری کامپیوتر",
    label: "بانک سؤال",
    summary: "بیش از ۶٬۶۰۰ تست کنکور با پاسخ تشریحی به تفکیک درس و فصل‌های سرفصل ۱۴۰۶.",
  },
  {
    href: "/rank-calculator/master-computer-engineering",
    title: "تخمین رتبه کنکور ارشد کامپیوتر ۱۴۰۶ با درصد و معدل",
    label: "تخمین رتبه",
    summary: "محاسبهٔ میانگین وزنی با ضرایب ۱۴۰۶ و مقایسه با ۱٬۹۲۸ کارنامهٔ واقعی.",
  },
  {
    href: "/budget",
    title: "بودجه‌بندی کنکور ارشد کامپیوتر ۱۴۰۶ (۱۳۸۹ تا ۱۴۰۵)",
    label: "بودجه‌بندی",
    summary: "تعداد سؤالات هر درس در ادوار گذشته و میانهٔ درصدها در هر بازهٔ رتبه.",
  },
];

const MASTER_CE_SIBLING_GUIDES = new Set([
  "master-computer-exam-years-guide",
  "master-computer-admissions-guide",
  "master-computer-subjects-and-coefficients-guide",
  "master-computer-1406-preparation-guide",
  "computer-engineering-master-specializations",
  "registration-calendar-1406",
]);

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
    const article = withGuideSeoOverride(result.article);
    const update = article.slug === REGISTRATION_SLUG && needsScheduleNotice(article);
    const fallbackImage = update ? undefined : await loadGuideFallbackImage(article);
    return pageMetadata({
      title: update ? REGISTRATION_NOTICE.title : article.seoTitle ?? article.title,
      description: update ? REGISTRATION_NOTICE.description : article.seoDescription ?? article.summary,
      path: publicArticlePath(article),
      type: "article",
      publishedTime: article.publishedAt,
      modifiedTime: article.reviewedAt,
      image: update ? undefined : articleShareImage(article) ?? fallbackImage,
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
  const pillarLinks = MASTER_CE_SIBLING_GUIDES.has(article.slug) ? MASTER_PILLAR_UPWARD_LINKS : [];
  const combined: RelatedPublicItem[] = [
    ...pillarLinks,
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
      href: "/questions/subjects",
      title: "بانک تست فصل‌به‌فصل کنکور ارشد و دکتری کامپیوتر",
      label: "بانک سؤال ۱۴۰۶",
      summary: "بیش از ۶٬۶۰۰ تست کنکور با پاسخ تشریحی به تفکیک درس و فصل‌های سرفصل ۱۴۰۶.",
    },
    {
      href: "/rank-calculator/master-computer-engineering",
      title: "تخمین رتبه کنکور ارشد کامپیوتر ۱۴۰۶ با درصد و معدل",
      label: "تخمین رتبه",
      summary: "محاسبهٔ میانگین وزنی با ضرایب ۱۴۰۶ و مقایسه با ۱٬۹۲۸ کارنامهٔ واقعی.",
    },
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

const MASTER_1406_SUBJECTS_SECTION: EditorialPage["sections"][number] = {
  title: "جدول ۱۱ درس کنکور ارشد کامپیوتر ۱۴۰۶ و لینک تمرین هر درس",
  paragraphs: [
    "برای مطالعهٔ هدفمند در مجموعهٔ ۱۲۷۷، بهتر است هر یک از ۱۱ درس رسمی ۱۴۰۶ را کنار جایگاه آن در سه بستهٔ ضریب‌دار ببینی و هم‌زمان پس از خواندن هر فصل، تست‌های کنکور همان فصل را حل کنی.",
  ],
  table: {
    headers: ["درس رسمی ۱۴۰۶", "بسته و ضریب", "وضعیت نسبت به ۱۴۰۵"],
    rows: [
      ["زبان عمومی و تخصصی انگلیسی", "زبان (ضریب ۱)", "تداوم از سال‌های قبل (۲۰ تا ۲۵ تست در ادوار گذشته)"],
      ["ریاضیات گسسته", "ریاضیات (ضریب ۲)", "مشترک با ۱۴۰۵؛ فصل‌های گراف و ترکیبیات پرتکرار"],
      ["آمار و احتمال مهندسی", "ریاضیات (ضریب ۲)", "مشترک با ۱۴۰۵؛ احتمال، متغیر تصادفی و آزمون فرض"],
      ["جبر خطی", "ریاضیات (ضریب ۲)", "جدید در ۱۴۰۶ (جایگزین ریاضی عمومی ۱ و ۲)"],
      ["مبانی کامپیوتر و برنامه‌سازی", "تخصصی (ضریب ۴)", "جدید در ۱۴۰۶ (متمرکز بر C/C++، اشاره‌گر و بازگشت)"],
      ["مدارهای منطقی", "تخصصی (ضریب ۴)", "مشترک؛ مدارهای ترکیبی و ترتیبی سنکرون"],
      ["معماری کامپیوتر", "تخصصی (ضریب ۴)", "مشترک؛ حافظهٔ نهان، پایپ‌لاین و محاسبات"],
      ["داده‌ساختارها و الگوریتم‌ها", "تخصصی (ضریب ۴)", "پرتست‌ترین محور تخصصی در ادوار گذشته (درخت، گراف، پیچیدگی و DP)"],
      ["نظریه زبان‌ها و ماشین‌ها", "تخصصی (ضریب ۴)", "مشترک؛ زبان‌های منظم، مستقل از متن و تورینگ"],
      ["سیستم‌های عامل", "تخصصی (ضریب ۴)", "مشترک؛ همگام‌سازی، زمان‌بندی CPU و مدیریت حافظه"],
      ["هوش مصنوعی", "تخصصی (ضریب ۴)", "مشترک؛ جست‌وجوی آگاهانه، CSP، منطق و یادگیری ماشین"],
    ],
  },
  links: [
    { label: "نقشهٔ کامل درس‌ها و پیش‌نیازها", href: "/subjects" },
    { label: "بانک تست فصل‌به‌فصل کنکور کامپیوتر", href: "/questions/subjects" },
    { label: "درس‌نامه‌ها و تمرین‌های حل‌شده", href: "/lesson-notes" },
    { label: "تخمین رتبه با ضرایب جدید ۱۴۰۶", href: "/rank-calculator/master-computer-engineering" },
    { label: "بودجه‌بندی کنکور ارشد کامپیوتر ۱۴۰۶", href: "/budget" },
    { label: "راهنمای انتخاب رشته و کارنامه‌ها", href: "/admissions" },
    { label: "دوره‌های ویدیویی و جزوه‌های تخصصی", href: "/products" },
  ],
};

const MASTER_1406_EXTRA_FAQS: NonNullable<EditorialPage["faq"]> = [
  {
    question: "تعداد سؤالات کنکور ارشد کامپیوتر ۱۴۰۶ چقدر است؟",
    answer:
      "تعداد قطعی سؤالات هر درس در فرمت جدید ۱۴۰۶ با انتشار دفترچهٔ آزمون مشخص می‌شود. در کنکور ۱۴۰۵ مهندسی کامپیوتر ۱۲۵ سؤال در بخش‌های زبان، ریاضی و تخصصی مطرح شد که جزئیات کامل ۱۳۸۹ تا ۱۴۰۵ در صفحهٔ بودجه‌بندی آمده است.",
  },
  {
    question: "بهترین منابع کنکور ارشد کامپیوتر ۱۴۰۶ چیست؟",
    answer:
      "برای هر درس یک کتاب مرجع استاندارد (مثل کورمن برای الگوریتم، پترسون برای معماری، سیلبرشاتز برای سیستم‌عامل، مانو برای مدار منطقی و روزن برای گسسته) یا جزوهٔ خلاصهٔ کنکوری را در کنار حل فصل‌به‌فصل تست‌های کنکور ۱۰ تا ۱۵ سال اخیر با پاسخ تشریحی انتخاب کن.",
  },
  {
    question: "تفاوت مجموعهٔ ۱۲۷۷ مهندسی کامپیوتر با IT (۱۲۷۶) و علوم کامپیوتر (۱۲۰۹) چیست؟",
    answer:
      "در سال ۱۴۰۶ مجموعهٔ ۱۲۷۷ شامل جبر خطی، مدار منطقی، معماری و نظریهٔ زبان‌هاست اما شبکه و پایگاه داده ندارد؛ در مقابل مجموعهٔ ۱۲۷۶ (فناوری اطلاعات) شبکه و پایگاه داده دارد و جبر خطی و معماری ندارد. مجموعهٔ ۱۲۰۹ (علوم کامپیوتر) دو کد ضریب مجزا و تمرکز ریاضی و نظری بالاتری دارد.",
  },
];

function withMaster1406PillarEnrichment(guide: EditorialPage): EditorialPage {
  if (guide.slug !== "master-computer-engineering-1406") return guide;
  return {
    ...guide,
    sections: [...guide.sections, MASTER_1406_SUBJECTS_SECTION],
    faq: [...(guide.faq ?? []), ...MASTER_1406_EXTRA_FAQS],
  };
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
    const article = withGuideSeoOverride(result.article);
    const [related, fallbackShareImage] = await Promise.all([
      relatedContent(article),
      loadGuideFallbackImage(article),
    ]);
    const view = (
      <PublicArticleView
        article={article}
        related={related}
        fallbackShareImage={fallbackShareImage}
        inferredSubjectCodes={effectiveArticleSubjectCodes(article)}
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
  const enrichedStaticGuide = withMaster1406PillarEnrichment(staticGuide);
  const shareImage = guideShareImage(enrichedStaticGuide.slug, await loadSubjectShareImages(), enrichedStaticGuide.title);
  const view = (
    <EditorialPageView
      page={enrichedStaticGuide}
      basePath="/guides"
      related={staticGuideRelated(enrichedStaticGuide.slug, phase12)}
      showOfficialDisclaimer={!phase12 || phase12.kind === "OFFICIAL"}
      shareImage={shareImage}
    />
  );
  return phase12 ? <div data-phase12="verified-guide">{view}</div> : view;
}
