import { cache } from "react";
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
import { PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "../../../lib/api";
import { articles as allArticles, editorialDateIso, findEditorialPage, subjects as editorialSubjects } from "../../../content/editorial";
import { canonicalHref, isMergedArticle, withoutMergedArticles } from "../../../lib/merged-pages";
import { readingSeries } from "../../../lib/reading-series";
import { pageMetadata } from "../../../lib/seo";
import { relatedArticleItems, type RelatedArticleCandidate } from "../../../lib/related-articles";
import { relatedTaxonomyItems } from "../../../lib/related-taxonomy";
import {
  articleFallbackShareImage,
  loadSubjectShareImages,
  resolveArticleFallbackShareImage,
} from "../../../lib/subject-share-image";
import {
  effectiveArticleSubjectCodes,
  relatedTopicItemsForArticle,
  syllabusSubjectsForArticle,
  withEffectiveArticleTaxonomy,
  type SubjectChapterStats,
} from "../../../lib/topic-hub";

const articles = withoutMergedArticles(allArticles);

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

const examAnalysisLinks: RelatedPublicItem[] = [
  {
    href: "/guides/master-computer-engineering-1406",
    title: "کنکور ارشد کامپیوتر ۱۴۰۶؛ راهنمای جامع دروس، ضرایب و منابع",
    label: "راهنمای مرجع ۱۴۰۶",
    summary: "ببین دروس، ضرایب و ساختار مجموعهٔ ۱۲۷۷ در سال ۱۴۰۶ نسبت به ادوار گذشته چه تغییری کرده‌اند.",
  },
  {
    href: "/budget",
    title: "بودجه‌بندی کنکور ارشد کامپیوتر ۱۴۰۶ (۱۳۸۹ تا ۱۴۰۵)",
    label: "بودجه‌بندی",
    summary: "مقایسهٔ تعداد تست هر درس در دفترچه‌های سال‌های گذشته و میانهٔ درصدها در هر بازهٔ رتبه.",
  },
  {
    href: "/questions/subjects",
    title: "بانک تست فصل‌به‌فصل کنکور کامپیوتر با پاسخ تشریحی",
    label: "بانک سؤال",
    summary: "تست‌های کنکور سال‌های گذشته را به تفکیک درس و فصل‌های ۱۴۰۶ تمرین کن.",
  },
  {
    href: "/guides/booklets-and-answer-keys",
    title: "دفترچه و کلید کنکور کامپیوتر",
    label: "دفترچه‌های آزمون",
    summary: "دفترچهٔ سؤال و کلید هر سال را با کد مجموعهٔ امتحانی پیدا کن.",
  },
];

const MASTER_PILLAR_ARTICLE_SLUGS = new Set([
  "exam-1400-analysis",
  "exam-1401-analysis",
  "exam-1402-analysis",
  "exam-1403-analysis",
  "exam-1404-analysis",
  "exam-1405-analysis",
  "master-computer-orientations",
]);

const loadArticle = cache(async (slug: string) => {
  try {
    return { article: await apiGetPublic<PublicArticleRecord>(`/articles/${encodeURIComponent(slug)}`, cached), unavailable: false };
  } catch {
    return { article: null, unavailable: true };
  }
});

const subjectTitleBySlug = new Map(editorialSubjects.map((item) => [item.slug, item.title]));

const ARTICLE_SEO_OVERRIDES: Record<string, { seoTitle: string; seoDescription: string }> = {
  "master-computer-admitted-ranks-full-table": {
    seoTitle: "رتبه قبولی ارشد کامپیوتر به تفکیک دانشگاه و گرایش | جدول",
    seoDescription: "میانهٔ رتبه‌های قبولی روزانهٔ ارشد کامپیوتر را به تفکیک دانشگاه و گرایش مقایسه کن. جدول بر اساس کارنامه‌های ۱۴۰۰ تا ۱۴۰۴ تهیه شده و حد نصاب قطعی نیست.",
  },
  "small-orientations-bioinformatics-algorithms-data-science": {
    seoTitle: "رتبه قبولی بیوانفورماتیک، الگوریتم و علم داده ارشد کامپیوتر",
    seoDescription: "برای قبولی ارشد بیوانفورماتیک چه رتبه‌ای ثبت شده؟ رتبه، درصد و معدل پذیرفته‌شدگان سه گرایش را در نمونهٔ کارنامه‌های ۱۴۰۰ تا ۱۴۰۴ مقایسه کن.",
  },
  "exam-1405-analysis": {
    seoTitle: "تحلیل کنکور ارشد کامپیوتر ۱۴۰۵ | تعداد سؤالات، کلید و درصدها",
    seoDescription: "از هر درس کنکور ارشد کامپیوتر ۱۴۰۵ چند سؤال آمد؟ کلید و سطح دشواری درس‌ها را با ۱۴۰۴ مقایسه کن و درصدهای رتبه‌های زیر ۱۰۰ و ۵۰۰ را ببین.",
  },
  "exam-1404-analysis": {
    seoTitle: "تحلیل آزمون ارشد کامپیوتر ۱۴۰۴ | کلید، بودجه و درصدها",
    seoDescription: "تحلیل کامل آزمون ارشد مهندسی کامپیوتر ۱۴۰۴: کلید رسمی، تعداد سؤالات هر درس، سطح دشواری و درصد لازم برای رتبه‌های برتر از روی کارنامه‌ها.",
  },
  "exam-1403-analysis": {
    seoTitle: "تحلیل آزمون ارشد کامپیوتر ۱۴۰۳ | کلید، بودجه و درصدها",
    seoDescription: "تحلیل کامل آزمون ارشد مهندسی کامپیوتر ۱۴۰۳: کلید رسمی، تعداد سؤالات هر درس، سطح دشواری و درصد لازم برای رتبه‌های برتر از روی کارنامه‌ها.",
  },
  "exam-1402-analysis": {
    seoTitle: "تحلیل آزمون ارشد کامپیوتر ۱۴۰۲ | کلید، بودجه و درصدها",
    seoDescription: "تحلیل کامل آزمون ارشد مهندسی کامپیوتر ۱۴۰۲ بر پایهٔ ۱۷۸ کارنامه: کلید رسمی، تعداد سؤالات هر درس و درصد لازم برای هر بازهٔ رتبه.",
  },
  "exam-1401-analysis": {
    seoTitle: "تحلیل آزمون ارشد کامپیوتر ۱۴۰۱ | کلید، بودجه و درصدها",
    seoDescription: "تحلیل کامل آزمون ارشد مهندسی کامپیوتر ۱۴۰۱ بر پایهٔ ۲۰۷ کارنامه: کلید رسمی، تعداد سؤالات هر درس و درصد لازم برای هر بازهٔ رتبه.",
  },
  "exam-1400-analysis": {
    seoTitle: "تحلیل آزمون ارشد کامپیوتر ۱۴۰۰ | کلید، بودجه و درصدها",
    seoDescription: "تحلیل کامل آزمون ارشد مهندسی کامپیوتر ۱۴۰۰ بر پایهٔ ۱۹۳ کارنامه: کلید رسمی، تعداد سؤالات هر درس و درصد لازم برای هر بازهٔ رتبه.",
  },
  "master-computer-orientations": {
    seoTitle: "گرایش‌های ارشد کامپیوتر؛ معرفی، ظرفیت و رتبهٔ قبولی",
    seoDescription: "معرفی گرایش‌های ارشد مهندسی کامپیوتر از هوش مصنوعی و نرم‌افزار تا شبکه و امنیت، مقایسه با IT و علوم کامپیوتر و رتبهٔ قبولی هر گرایش.",
  },
};

function withArticleSeoOverride(article: PublicArticleRecord): PublicArticleRecord {
  const override = ARTICLE_SEO_OVERRIDES[article.slug];
  return override ? { ...article, ...override } : article;
}

async function loadArticleFallbackImage(article: PublicArticleRecord) {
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
  const result = await loadArticle(params.slug);
  if (result.article) {
    const article = withArticleSeoOverride(result.article);
    const fallbackImage = await loadArticleFallbackImage(article);
    return pageMetadata({
      title: article.seoTitle ?? article.title,
      description: article.seoDescription ?? article.summary,
      path: publicArticlePath(article),
      type: "article",
      publishedTime: article.publishedAt,
      modifiedTime: article.reviewedAt,
      image: articleShareImage(article) ?? fallbackImage,
    });
  }
  const legacy = findEditorialPage(params.slug);
  if (legacy && articles.some((item) => item.slug === params.slug)) {
    return pageMetadata({
      title: legacy.title,
      description: legacy.description,
      path: `/articles/${legacy.slug}`,
      type: "article",
      publishedTime: editorialDateIso(legacy.publishedAt),
      modifiedTime: legacy.reviewer === "در انتظار بازبینی انسانی" ? undefined : (legacy.reviewedAtIso ?? editorialDateIso(legacy.reviewedAt)),
    });
  }
  return {};
}

async function relatedContent(article: PublicArticleRecord, editorialLinks: RelatedPublicItem[]) {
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
  const topicHubs = relatedTopicItemsForArticle(enrichedArticle, new Map(statsEntries), 4);
  const combined: RelatedPublicItem[] = [
    ...editorialLinks,
    ...relatedTaxonomyItems(enrichedArticle, subjects ?? [], topics ?? []),
    ...topicHubs,
    ...relatedArticleItems(enrichedArticle, enrichedCatalog, 4),
  ];
  const seen = new Set<string>();
  return {
    related: combined.filter((item) => !seen.has(item.href) && Boolean(seen.add(item.href))),
    series: readingSeries(article.slug, withoutMergedArticles(catalog ?? [])),
  };
}

export default async function ArticlePage({ params: pendingParams }: { params: Promise<{ slug: string }> }) {
  const params = await pendingParams;
  // next.config.mjs answers these first; this keeps the merge if that layer is bypassed.
  if (isMergedArticle(params.slug)) permanentRedirect(canonicalHref(`/articles/${params.slug}`));
  const result = await loadArticle(params.slug);
  const editorialLinks = MASTER_PILLAR_ARTICLE_SLUGS.has(params.slug) ? examAnalysisLinks : [];
  if (result.article) {
    // A guide reached here is redirected to /guides by middleware.ts; if that
    // list was stale, the page still shows it, with /guides as its canonical.
    const article = withArticleSeoOverride(result.article);
    const [{ related, series }, fallbackShareImage] = await Promise.all([
      relatedContent(article, editorialLinks),
      loadArticleFallbackImage(article),
    ]);
    return (
      <PublicArticleView
        article={article}
        related={related}
        series={series}
        fallbackShareImage={fallbackShareImage}
        inferredSubjectCodes={effectiveArticleSubjectCodes(article)}
      />
    );
  }
  const legacy = findEditorialPage(params.slug);
  if (!legacy || !articles.some((item) => item.slug === params.slug)) {
    if (result.unavailable) throw new Error("Public content service is unavailable");
    notFound();
  }
  return <EditorialPageView page={legacy} basePath="/articles" related={editorialLinks} />;
}
