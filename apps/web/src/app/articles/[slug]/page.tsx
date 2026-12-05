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
import { articles as allArticles, editorialDateIso, findEditorialPage } from "../../../content/editorial";
import { canonicalHref, isMergedArticle, withoutMergedArticles } from "../../../lib/merged-pages";

const articles = withoutMergedArticles(allArticles);
import { pageMetadata } from "../../../lib/seo";
import { relatedArticleItems, type RelatedArticleCandidate } from "../../../lib/related-articles";
import { relatedTaxonomyItems } from "../../../lib/related-taxonomy";
import { articleFallbackShareImage } from "../../../lib/subject-share-image";
import {
  effectiveArticleSubjectCodes,
  relatedTopicItemsForArticle,
  syllabusSubjectsForArticle,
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

const examAnalysisLinks: RelatedPublicItem[] = [
  {
    href: "/guides/master-computer-engineering-1406",
    title: "راهنمای کنکور ارشد کامپیوتر ۱۴۰۶",
    label: "دروس و ضرایب",
    summary: "ببین دروس و ضرایب ارشد مهندسی کامپیوتر نسبت به آزمون ۱۴۰۵ چه تغییری کرده‌اند.",
  },
  {
    href: "/guides/booklets-and-answer-keys",
    title: "دفترچه و کلید کنکور کامپیوتر",
    label: "دفترچه‌های آزمون",
    summary: "دفترچهٔ سؤال و کلید هر سال را با کد مجموعهٔ امتحانی پیدا کن.",
  },
];

const loadArticle = cache(async (slug: string) => {
  try {
    return { article: await apiGetPublic<PublicArticleRecord>(`/articles/${encodeURIComponent(slug)}`, cached), unavailable: false };
  } catch {
    return { article: null, unavailable: true };
  }
});

export async function generateMetadata({ params: pendingParams }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await pendingParams;
  const result = await loadArticle(params.slug);
  if (result.article) {
    return pageMetadata({
      title: result.article.seoTitle ?? result.article.title,
      description: result.article.seoDescription ?? result.article.summary,
      path: publicArticlePath(result.article),
      type: "article",
      publishedTime: result.article.publishedAt,
      modifiedTime: result.article.reviewedAt,
      image: articleShareImage(result.article) ?? articleFallbackShareImage(result.article.slug, result.article.title),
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

async function relatedContent(article: PublicArticleRecord, editorialLinks: RelatedPublicItem[]): Promise<RelatedPublicItem[]> {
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
  const effectiveSubjects = effectiveArticleSubjectCodes(article);
  const enrichedArticle = effectiveSubjects.length !== article.subjectCodes.length
    ? { ...article, subjectCodes: effectiveSubjects }
    : article;
  const topicHubs = relatedTopicItemsForArticle(enrichedArticle, new Map(statsEntries), 4);
  const combined: RelatedPublicItem[] = [
    ...editorialLinks,
    ...relatedTaxonomyItems(enrichedArticle, subjects ?? [], topics ?? []),
    ...topicHubs,
    ...relatedArticleItems(enrichedArticle, catalog ?? [], 4),
  ];
  const seen = new Set<string>();
  return combined.filter((item) => !seen.has(item.href) && Boolean(seen.add(item.href)));
}

export default async function ArticlePage({ params: pendingParams }: { params: Promise<{ slug: string }> }) {
  const params = await pendingParams;
  // next.config.mjs answers these first; this keeps the merge if that layer is bypassed.
  if (isMergedArticle(params.slug)) permanentRedirect(canonicalHref(`/articles/${params.slug}`));
  const result = await loadArticle(params.slug);
  const editorialLinks = params.slug === "exam-1405-analysis" ? examAnalysisLinks : [];
  if (result.article) {
    // A guide reached here is redirected to /guides by middleware.ts; if that
    // list was stale, the page still shows it, with /guides as its canonical.
    return (
      <PublicArticleView
        article={result.article}
        related={await relatedContent(result.article, editorialLinks)}
        fallbackShareImage={articleFallbackShareImage(result.article.slug, result.article.title)}
        inferredSubjectCodes={effectiveArticleSubjectCodes(result.article)}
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
