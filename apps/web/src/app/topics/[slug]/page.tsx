import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  PublicBreadcrumbs,
  RelatedContentGrid,
  type RelatedPublicItem,
} from "../../../components/PublicContent";
import { StructuredData } from "../../../components/StructuredData";
import { ExamToolsRail } from "../../../components/reading/ExamToolsRail";
import { Glyph, SUBJECT_TONE, SubjectGlyph } from "../../../components/SubjectIcon";
import { PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "../../../lib/api";
import { toPersianDigits } from "../../../lib/format";
import { isMergedArticle, isMergedGuide } from "../../../lib/merged-pages";
import { contentTypeLabel } from "../../../lib/public-content-meta";
import { absoluteUrl, pageMetadata, type PageShareImage } from "../../../lib/seo";
import {
  buildSubjectShareImageMap,
  subjectShareImageFor,
  type SummaryArticleMedia,
} from "../../../lib/subject-share-image";
import {
  MIN_INDEXABLE_TOPIC_QUESTIONS,
  articlesForTopic,
  buildTopicFaq,
  findSyllabusTopic,
  formatPersianShare,
  indexableSubjectTopics,
  isIndexableSyllabusTopic,
  summarizeTopicStats,
  topicSeoDescription,
  topicSeoTitle,
  type SubjectChapterStats,
  type SyllabusTopicLocation,
  type TopicSummaryArticle,
} from "../../../lib/topic-hub";
import "../../questions/questions.css";
import "./topic.css";

export const revalidate = 300;
export function generateStaticParams() {
  return [];
}

const fa = (n: number) => toPersianDigits(n);

interface TaxonomyReference {
  code: string;
  slug: string;
  title: string;
  description: string | null;
}

interface RelatedArticle {
  slug: string;
  title: string;
  summary: string;
  contentType: string;
  quickAnswer: string | null;
  publishedAt: string | null;
  href: string;
}

interface PublicTopicDetail extends TaxonomyReference {
  order: number;
  metadata: Record<string, unknown>;
  subject: TaxonomyReference;
  prerequisites: (TaxonomyReference & { subject: Pick<TaxonomyReference, "code" | "slug" | "title"> })[];
  relatedContent: {
    articles: RelatedArticle[];
    resources: { slug: string; title: string; summary: string; kind: string; accessMode: string; publishedAt: string | null; href: string }[];
    courses: { slug: string; title: string; description: string; accessMode: string; degreeTargets: string[]; fieldTargets: string[]; href: string }[];
  };
}

interface TopicCourse {
  slug: string;
  title: string;
  description: string;
  accessMode: string;
  subject?: { slug: string } | null;
}

interface TopicResource {
  slug: string;
  title: string;
  summary: string;
  kind: string;
  accessMode: string;
  subjectCodes?: string[];
  externalUrl?: string | null;
}

type FullSummaryArticle = TopicSummaryArticle & SummaryArticleMedia;

const loadDbTopic = cache(async (slug: string) => {
  try {
    return {
      topic: await apiGetPublic<PublicTopicDetail>(`/topics/${encodeURIComponent(slug)}`, { revalidate: PUBLIC_PAGE_REVALIDATE }),
      unavailable: false,
    };
  } catch {
    return { topic: null, unavailable: true };
  }
});

const loadSubjectChapterStats = cache(async (subjectCode: string): Promise<SubjectChapterStats | null> => {
  try {
    return await apiGetPublic<SubjectChapterStats>(
      `/questions/chapter-stats?subjectCode=${encodeURIComponent(subjectCode)}`,
      { revalidate: PUBLIC_PAGE_REVALIDATE },
    );
  } catch {
    return null;
  }
});

const loadAllSummaryArticles = cache(async (): Promise<FullSummaryArticle[]> => {
  try {
    const listed = await apiGetPublic<FullSummaryArticle[] | { items: FullSummaryArticle[] }>(
      "/articles?view=summary",
      { revalidate: PUBLIC_PAGE_REVALIDATE },
    );
    return Array.isArray(listed) ? listed : listed?.items ?? [];
  } catch {
    return [];
  }
});

const loadSubjectCoursesAndResources = cache(async (subjectCode: string) => {
  const [courses, resources] = await Promise.all([
    apiGetPublic<TopicCourse[]>("/courses", { revalidate: PUBLIC_PAGE_REVALIDATE }).catch(() => []),
    apiGetPublic<TopicResource[]>(`/resources?subject=${encodeURIComponent(subjectCode)}`, { revalidate: PUBLIC_PAGE_REVALIDATE }).catch(() => []),
  ]);
  const matchedCourses = (courses ?? []).filter((course) => course.subject?.slug === subjectCode);
  const matchedResources = (resources ?? []).filter((res) => !res.slug.startsWith("booklet-") && res.kind !== "VIDEO");
  return { courses: matchedCourses, resources: matchedResources };
});

function accessModeLabel(mode: string) {
  if (mode === "PUBLIC") return "رایگان";
  if (mode === "REGISTERED_FREE") return "رایگان با عضویت";
  if (mode === "PAID") return "دورهٔ ثبت‌نامی";
  return "محتوای آموزشی";
}

function resourceKindLabel(kind: string) {
  if (kind === "PDF" || kind === "HANDOUT") return "جزوه و PDF";
  if (kind === "VIDEO") return "ویدیو";
  return "منبع آموزشی";
}

function safeContentTypeLabel(type?: string | null) {
  if (type === "GUIDE" || type === "NEWS" || type === "CASE_STUDY" || type === "ARTICLE") {
    return contentTypeLabel(type);
  }
  return contentTypeLabel("ARTICLE");
}

function dbRelatedItems(topic: PublicTopicDetail): RelatedPublicItem[] {
  return [
    ...topic.relatedContent.articles.map((item) => ({ href: item.href, title: item.title, summary: item.summary, label: safeContentTypeLabel(item.contentType) })),
    ...topic.relatedContent.resources.map((item) => ({ href: item.href, title: item.title, summary: item.summary, label: `${resourceKindLabel(item.kind)} · ${accessModeLabel(item.accessMode)}` })),
    ...topic.relatedContent.courses.map((item) => ({ href: item.href, title: item.title, summary: item.description, label: `دوره · ${accessModeLabel(item.accessMode)}` })),
  ];
}

export async function generateMetadata({ params: pendingParams }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await pendingParams;
  const syllabusLoc = findSyllabusTopic(params.slug);
  if (syllabusLoc) {
    const [stats, allArticles] = await Promise.all([
      loadSubjectChapterStats(syllabusLoc.subjectCode),
      loadAllSummaryArticles(),
    ]);
    const summary = summarizeTopicStats(stats, syllabusLoc.chapters, syllabusLoc.chapter.code, syllabusLoc.topic.code);
    const shareImage = subjectShareImageFor(
      buildSubjectShareImageMap(allArticles),
      syllabusLoc.subjectCode,
      syllabusLoc.subject.title,
    );
    const indexable = Boolean(summary && isIndexableSyllabusTopic(syllabusLoc.chapter, summary.total));
    return pageMetadata({
      title: topicSeoTitle(syllabusLoc.topic.title, syllabusLoc.subject.title),
      description: topicSeoDescription(syllabusLoc.topic.title, syllabusLoc.subject.title, syllabusLoc.chapter.title, summary),
      path: `/topics/${syllabusLoc.topic.code}`,
      image: shareImage,
      noIndex: !indexable,
    });
  }

  const result = await loadDbTopic(params.slug);
  // Keep metadata and HTTP status aligned with the page. This route has no
  // loading.tsx because its streaming fallback would commit HTTP 200 first.
  if (result.unavailable) throw new Error("Public content service is unavailable");
  if (!result.topic) notFound();
  return pageMetadata({
    title: `${result.topic.title}؛ آموزش و منابع کنکور`,
    description: result.topic.description ?? `پیش‌نیازها، درس‌نامه‌ها، منابع و آموزش‌های منتشرشده برای مبحث ${result.topic.title} در کنکور ارشد و دکتری کامپیوتر.`,
    path: `/topics/${result.topic.slug}`,
  });
}

function DbTopicView({ topic }: { topic: PublicTopicDetail }) {
  const path = `/topics/${topic.slug}`;
  const description = topic.description ?? `پیش‌نیازها، درس‌نامه‌ها، منابع و آموزش‌های منتشرشده برای مبحث ${topic.title} در کنکور ارشد و دکتری کامپیوتر.`;
  const breadcrumbs = [
    { name: "خانه", href: "/" },
    { name: "درس‌ها", href: "/subjects" },
    { name: topic.subject.title, href: `/subjects/${topic.subject.slug}` },
    { name: topic.title },
  ];
  const schemas: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${absoluteUrl(path)}#webpage`,
      name: `${topic.title}؛ آموزش و منابع کنکور`,
      description,
      url: absoluteUrl(path),
      inLanguage: "fa-IR",
      isPartOf: { "@id": absoluteUrl("/#website") },
      about: { "@id": `${absoluteUrl(path)}#term` },
      ...(topic.relatedContent.courses.length > 0
        ? { relatedLink: topic.relatedContent.courses.map((course) => absoluteUrl(course.href)) }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "DefinedTerm",
      "@id": `${absoluteUrl(path)}#term`,
      name: topic.title,
      description,
      termCode: topic.code,
      url: absoluteUrl(path),
      inLanguage: "fa-IR",
      inDefinedTermSet: { "@type": "DefinedTermSet", name: topic.subject.title, url: absoluteUrl(`/subjects/${topic.subject.slug}`) },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: absoluteUrl(item.href ?? path) })),
    },
  ];

  return (
    <main className="page-container subject-detail">
      <StructuredData data={schemas} />
      <PublicBreadcrumbs items={breadcrumbs} />
      <section className="subject-detail-hero">
        <div className="subject-monogram subject-monogram-large">{topic.code.slice(0, 3).toUpperCase()}</div>
        <div>
          <span className="eyebrow">مبحث از درس {topic.subject.title}</span>
          <h1>{topic.title}</h1>
          {topic.description && <p>{topic.description}</p>}
          <div className="subject-tags"><Link href={`/subjects/${topic.subject.slug}`}>بازگشت به درس {topic.subject.title} ←</Link></div>
        </div>
      </section>

      {topic.prerequisites.length > 0 && (
        <nav className="prerequisite-strip" aria-label="پیش‌نیازهای مبحث">
          <strong>پیش‌نیازهای ثبت‌شده</strong>
          {topic.prerequisites.map((item) => <Link href={`/topics/${item.slug}`} key={item.code}>{item.title} ←</Link>)}
        </nav>
      )}

      <RelatedContentGrid
        title="یادگیری و تمرین مرتبط"
        description="مطالبی که برای همین مبحث نوشته‌ایم."
        items={dbRelatedItems(topic)}
      />
      {dbRelatedItems(topic).length === 0 && (
        <div className="empty-state"><strong>هنوز برای این مبحث مطلبی منتشر نشده است.</strong></div>
      )}
    </main>
  );
}

function SyllabusTopicView({
  loc,
  stats,
  allArticles,
  courses,
  resources,
  shareImage,
}: {
  loc: SyllabusTopicLocation;
  stats: SubjectChapterStats | null;
  allArticles: FullSummaryArticle[];
  courses: TopicCourse[];
  resources: TopicResource[];
  shareImage?: PageShareImage;
}) {
  const { subjectCode, subject, chapter, topic, siblings, chapters } = loc;
  const path = `/topics/${topic.code}`;
  const summary = summarizeTopicStats(stats, chapters, chapter.code, topic.code);
  const canonicalArticles = allArticles.filter((item) =>
    item.contentType === "GUIDE" ? !isMergedGuide(item.slug) : !isMergedArticle(item.slug),
  );
  const { direct, budget, subjectRelated } = articlesForTopic(canonicalArticles, topic.code, subjectCode);
  const indexableSiblings = siblings.filter((sibling) =>
    isIndexableSyllabusTopic(chapter, summary?.siblingCounts[sibling.code]?.n ?? 0),
  );
  const fallbackSubjectPeers =
    indexableSiblings.length === 0
      ? indexableSubjectTopics(subjectCode, stats)
          .filter((item) => item.code !== topic.code)
          .sort((a, b) => b.count - a.count)
          .slice(0, 6)
      : [];
  const faq = buildTopicFaq({
    topicTitle: topic.title,
    chapterTitle: chapter.title,
    subjectTitle: subject.title,
    summary,
    directReadingTitles: direct.map((item) => item.title),
  });

  const seoTitle = topicSeoTitle(topic.title, subject.title);
  const seoDesc = topicSeoDescription(topic.title, subject.title, chapter.title, summary);
  const breadcrumbs = [
    { name: "خانه", href: "/" },
    { name: "درس‌ها", href: "/subjects" },
    { name: subject.title, href: `/subjects/${subject.slug}` },
    { name: topic.title },
  ];

  const recentSet = new Set(summary?.recentYears ?? []);
  const relatedGridItems: RelatedPublicItem[] = [
    ...direct.map((item) => ({
      href: item.contentType === "GUIDE" ? `/guides/${item.slug}` : `/articles/${item.slug}`,
      title: item.title,
      summary: item.summary ?? "",
      label: (item.taxonomyTags ?? []).includes("درس‌نامه") ? "درس‌نامهٔ همین مبحث" : "حل تست همین مبحث",
    })),
    ...(budget
      ? [
          {
            href: `/articles/${budget.slug}`,
            title: budget.title,
            summary: budget.summary ?? `بودجه‌بندی سال‌به‌سال درس ${subject.title} در کنکور ارشد و دکتری.`,
            label: "بودجه‌بندی سالانه",
          },
        ]
      : []),
    ...courses.map((course) => ({
      href: `/courses/${course.slug}`,
      title: course.title,
      summary: course.description,
      label: `دوره · ${accessModeLabel(course.accessMode)}`,
    })),
    ...resources.slice(0, 2).map((res) => ({
      href: `/resources/${res.slug}`,
      title: res.title,
      summary: res.summary,
      label: `${resourceKindLabel(res.kind)} · ${accessModeLabel(res.accessMode)}`,
    })),
    ...subjectRelated.slice(0, 3).map((item) => ({
      href: item.contentType === "GUIDE" ? `/guides/${item.slug}` : `/articles/${item.slug}`,
      title: item.title,
      summary: item.summary ?? "",
      label: safeContentTypeLabel(item.contentType),
    })),
  ];

  const schemas: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${absoluteUrl(path)}#webpage`,
      name: seoTitle,
      description: seoDesc,
      url: absoluteUrl(path),
      inLanguage: "fa-IR",
      isPartOf: { "@id": absoluteUrl("/#website") },
      about: { "@id": `${absoluteUrl(path)}#term` },
      ...(shareImage
        ? {
            primaryImageOfPage: {
              "@type": "ImageObject",
              url: shareImage.url,
              ...(shareImage.width ? { width: shareImage.width } : {}),
              ...(shareImage.height ? { height: shareImage.height } : {}),
            },
          }
        : {}),
      ...(courses.length > 0 ? { relatedLink: courses.map((course) => absoluteUrl(`/courses/${course.slug}`)) } : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "DefinedTerm",
      "@id": `${absoluteUrl(path)}#term`,
      name: topic.title,
      description: seoDesc,
      termCode: topic.code,
      url: absoluteUrl(path),
      inLanguage: "fa-IR",
      inDefinedTermSet: {
        "@type": "DefinedTermSet",
        "@id": `${absoluteUrl(`/subjects/${subject.slug}`)}#term`,
        name: subject.title,
        url: absoluteUrl(`/subjects/${subject.slug}`),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        item: absoluteUrl(item.href ?? path),
      })),
    },
    ...(faq.length >= 2
      ? [
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "@id": `${absoluteUrl(path)}#faq`,
            isPartOf: { "@id": `${absoluteUrl(path)}#webpage` },
            inLanguage: "fa-IR",
            mainEntity: faq.map((item) => ({
              "@type": "Question",
              name: item.question,
              acceptedAnswer: { "@type": "Answer", text: item.answer },
            })),
          },
        ]
      : []),
  ];

  const practiceHref = `/questions?subject=${encodeURIComponent(subjectCode)}&topic=${encodeURIComponent(topic.code)}`;
  const chapterBankHref = `/questions/subjects/${subjectCode}#${chapter.code}`;
  const isLowVolume = !summary || summary.total < MIN_INDEXABLE_TOPIC_QUESTIONS;

  return (
    <main className="qb">
      <StructuredData data={schemas} />
      <header className="qb-top" data-tone={SUBJECT_TONE[subjectCode] ?? "teal"}>
        <div className="qb-wrap qb-top-grid">
          <div className="qb-top-copy">
            <p className="qb-kicker">
              <Link href="/">خانه</Link> › <Link href="/subjects">درس‌ها</Link> ›{" "}
              <Link href={`/subjects/${subject.slug}`}>{subject.title}</Link> › <span>{chapter.title}</span>
            </p>
            <div className="qb-top-title">
              <span className="qb-top-icon" aria-hidden="true"><SubjectGlyph slug={subjectCode} /></span>
              <h1>{topic.title} در کنکور کامپیوتر</h1>
            </div>
            <p>
              {summary && summary.total > 0 ? (
                <>
                  مبحث <strong>«{topic.title}»</strong> بخشی از فصل «{chapter.title}» در درس {subject.title} است. در بانک سؤال کنکور کامپیوتر{" "}
                  <strong>{fa(summary.total)} تست کنکور ارشد و دکتری</strong>
                  {summary.firstYear && summary.lastYear ? ` (${fa(summary.firstYear)} تا ${fa(summary.lastYear)})` : ""} با{" "}
                  <strong>{fa(summary.solved)} پاسخ تشریحی</strong> برای این مبحث ثبت شده است.
                </>
              ) : (
                <>
                  مبحث <strong>«{topic.title}»</strong> بخشی از فصل «{chapter.title}» در سرفصل ۱۴۰۶ درس {subject.title} است.
                </>
              )}
            </p>
            <div className="qb-top-actions">
              <Link className="ds-btn ds-btn-primary" href={practiceHref}>
                <Glyph name="list" />
                {summary && summary.total > 0 ? `تمرین ${fa(summary.total)} تست این مبحث` : "تست‌های این مبحث در بانک"}
              </Link>
              <Link className="ds-btn ds-btn-secondary" href={chapterBankHref}>
                <Glyph name="target" />
                فصل «{chapter.title}» در بانک سؤال
              </Link>
            </div>
          </div>

          {summary && summary.total > 0 && (
            <dl className="qb-board" aria-label={`آمار تست‌های مبحث ${topic.title}`}>
              <div>
                <dt>تست کنکور ثبت‌شده</dt>
                <dd className="tnum">{fa(summary.total)}</dd>
              </div>
              <div>
                <dt>با پاسخ تشریحی</dt>
                <dd className="tnum">
                  {fa(summary.solved)}
                  <span className="qb-ring" style={{ ["--p" as string]: summary.solvedShare }} aria-hidden="true">
                    <b>{fa(summary.solvedShare)}٪</b>
                  </span>
                </dd>
              </div>
              {summary.recentYears.length > 0 && (
                <div>
                  <dt>۵ سال اخیر ({fa(summary.recentYears[0])}–{fa(summary.recentYears[summary.recentYears.length - 1])})</dt>
                  <dd className="tnum">{fa(summary.recentTotal)}</dd>
                </div>
              )}
            </dl>
          )}
        </div>
      </header>

      <div className="tp-wrap tp-layout">
        <div className="tp-main">
          {isLowVolume && (
            <div className="tp-note-banner">
              تعداد تست‌های ثبت‌شدهٔ این مبحث در بانک فعلاً کمتر از {fa(MIN_INDEXABLE_TOPIC_QUESTIONS)} تست است؛ با تکمیل دفترچه‌های جدید، آمار سال‌به‌سال آن به‌صورت خودکار به‌روزرسانی می‌شود.
            </div>
          )}

          {summary && summary.total > 0 && (
            <section className="tp-card" aria-labelledby="tp-weight-title">
              <h2 id="tp-weight-title">جایگاه و سهم «{topic.title}» در درس {subject.title}</h2>
              <p className="tp-lead">
                در ساختار سرفصل ۱۴۰۶، این مبحث زیر فصل <strong>«{chapter.title}»</strong> قرار دارد و{" "}
                <strong>{fa(summary.chapterShare)}٪</strong> تست‌های این فصل ({fa(summary.total)} از {fa(summary.chapterTotal)} تست) و{" "}
                <strong>{formatPersianShare(summary.subjectShare)}٪</strong> کل {fa(summary.subjectTotal)} تست ثبت‌شدهٔ درس {subject.title} را به خود اختصاص داده است.
                {summary.rankInSubject
                  ? ` از نظر فراوانی تاریخی، این مبحث در رتبهٔ ${fa(summary.rankInSubject)} میان ${fa(summary.activeTopicsInSubject)} مبحث فعال ${subject.title} قرار می‌گیرد.`
                  : ""}
              </p>
              <dl className="tp-facts">
                <div className="tp-fact">
                  <dt>سهم از فصل «{chapter.title}»</dt>
                  <dd className="tnum">{fa(summary.chapterShare)}٪ ({fa(summary.total)} از {fa(summary.chapterTotal)})</dd>
                </div>
                <div className="tp-fact">
                  <dt>سهم از کل درس {subject.title}</dt>
                  <dd className="tnum">{formatPersianShare(summary.subjectShare)}٪</dd>
                </div>
                {summary.rankInSubject && (
                  <div className="tp-fact">
                    <dt>رتبهٔ فراوانی در درس</dt>
                    <dd className="tnum">رتبهٔ {fa(summary.rankInSubject)} از {fa(summary.activeTopicsInSubject)} مبحث</dd>
                  </div>
                )}
                {summary.firstYear && summary.lastYear && (
                  <div className="tp-fact">
                    <dt>بازهٔ سال‌های کنکور در بانک</dt>
                    <dd className="tnum">{fa(summary.firstYear)} تا {fa(summary.lastYear)} ({fa(summary.byYear.length)} سال)</dd>
                  </div>
                )}
              </dl>
            </section>
          )}

          {summary && summary.byYear.length > 0 && (
            <section className="tp-card" aria-labelledby="tp-years-title">
              <h2 id="tp-years-title">روند سال‌به‌سال تست‌های «{topic.title}» در کنکورهای گذشته</h2>
              <p className="tp-lead">
                تعداد تست‌های مبحث‌گذاری‌شده در دفترچه‌های کنکور ارشد و دکتری به تفکیک سال (سال‌های ۵ دورهٔ اخیر با رنگ فیروزه‌ای مشخص شده‌اند). آمار تاریخی راهنمای شناخت تکرارپذیری مبحث است و تضمین‌کنندهٔ تعداد سؤال قطعی سال ۱۴۰۶ نیست.
              </p>
              <div className="tp-year-grid">
                {summary.byYear.map((row) => (
                  <div className={`tp-year-cell${recentSet.has(row.year) ? " recent" : ""}`} key={row.year}>
                    <span className="tnum">کنکور {fa(row.year)}</span>
                    <strong className="tnum">{fa(row.count)} تست</strong>
                  </div>
                ))}
              </div>
            </section>
          )}

          {relatedGridItems.length > 0 && (
            <section className="tp-card" aria-label="منابع آموزشی و درس‌نامه‌های مرتبط">
              <RelatedContentGrid
                title={`درس‌نامه‌ها، تحلیل‌ها و منابع مرتبط با ${topic.title}`}
                description={`مطالب مستقیم این مبحث به همراه بودجه‌بندی، دوره‌ها و جزوه‌های درس ${subject.title}.`}
                items={relatedGridItems}
              />
            </section>
          )}

          {(indexableSiblings.length > 0 || fallbackSubjectPeers.length > 0) && (
            <section className="tp-card" aria-labelledby="tp-siblings-title">
              <h2 id="tp-siblings-title">
                {indexableSiblings.length > 0
                  ? `سایر مباحث فصل «${chapter.title}»`
                  : `سایر مباحث پرتکرار درس ${subject.title}`}
              </h2>
              <p className="tp-lead">
                {indexableSiblings.length > 0
                  ? "برای تسلط کامل بر این فصل، مباحث هم‌خانوادهٔ زیر را هم مرور و تمرین کن:"
                  : `دیگر مباحث پرتکرار درس ${subject.title} با آمار کنکور و لینک تمرین مستقیم:`}
              </p>
              <div className="tp-siblings">
                {indexableSiblings.length > 0
                  ? indexableSiblings.map((sibling) => {
                      const s = summary?.siblingCounts[sibling.code];
                      return (
                        <Link className="tp-sibling" href={`/topics/${sibling.code}`} key={sibling.code}>
                          <strong>{sibling.title}</strong>
                          <small className="tnum">
                            {s && s.n > 0
                              ? `${fa(s.n)} تست کنکور${s.recent > 0 ? ` · ${fa(s.recent)} تست در ۵ سال اخیر` : ""}`
                              : "مشاهدهٔ صفحهٔ مبحث"}
                          </small>
                        </Link>
                      );
                    })
                  : fallbackSubjectPeers.map((peer) => (
                      <Link className="tp-sibling" href={`/topics/${peer.slug}`} key={peer.code}>
                        <strong>{peer.title}</strong>
                        <small className="tnum">
                          {fa(peer.count)} تست کنکور
                          {peer.recent > 0 ? ` · ${fa(peer.recent)} تست در ۵ سال اخیر` : ` · ${peer.chapterTitle}`}
                        </small>
                      </Link>
                    ))}
              </div>
            </section>
          )}

          {faq.length >= 2 && (
            <section className="tp-card tp-faq" aria-labelledby="tp-faq-title">
              <h2 id="tp-faq-title">پرسش‌های پرتکرار دربارهٔ {topic.title}</h2>
              {faq.map((item) => (
                <details key={item.question} open={item === faq[0]}>
                  <summary><h3>{item.question}</h3></summary>
                  <p>{item.answer}</p>
                </details>
              ))}
            </section>
          )}
        </div>

        <aside className="tp-side" aria-label="مسیر ادامهٔ مطالعه">
          <div className="tp-card">
            <h2>شروع تمرین این مبحث</h2>
            <p className="tp-lead">
              بعد از مرور خلاصهٔ مفاهیم، تست‌های کنکور همین مبحث را حل کن و در پایان هفته یک آزمون زمان‌دار از کل فصل بزن.
            </p>
            <div className="tp-links">
              <Link href={practiceHref}>
                <span>تست‌های «{topic.title}»</span>
                <span>←</span>
              </Link>
              <Link href={chapterBankHref}>
                <span>فصل «{chapter.title}» در بانک سؤال</span>
                <span>←</span>
              </Link>
              <Link href={`/questions/build?subject=${encodeURIComponent(subjectCode)}`}>
                <span>آزمون‌ساز زمان‌دار {subject.title}</span>
                <span>←</span>
              </Link>
              <Link href={`/subjects/${subject.slug}`}>
                <span>صفحهٔ جامع درس {subject.title}</span>
                <span>←</span>
              </Link>
              {budget && (
                <Link href={`/articles/${budget.slug}`}>
                  <span>بودجه‌بندی سالانهٔ {subject.title}</span>
                  <span>←</span>
                </Link>
              )}
              {courses[0] && (
                <Link href={`/courses/${courses[0].slug}`}>
                  <span>{courses[0].title}</span>
                  <span>←</span>
                </Link>
              )}
              <Link href="/products">
                <span>اول رایگان، بعد با حداقل هزینه بخر</span>
                <span>←</span>
              </Link>
              <Link href="/">
                <span>مرجع کنکور ارشد کامپیوتر ۱۴۰۶</span>
                <span>←</span>
              </Link>
            </div>
          </div>
          <ExamToolsRail variant="topic" />
        </aside>
      </div>
    </main>
  );
}

export default async function TopicPage({ params: pendingParams }: { params: Promise<{ slug: string }> }) {
  const params = await pendingParams;
  const syllabusLoc = findSyllabusTopic(params.slug);
  if (syllabusLoc) {
    const [stats, allArticles, { courses, resources }] = await Promise.all([
      loadSubjectChapterStats(syllabusLoc.subjectCode),
      loadAllSummaryArticles(),
      loadSubjectCoursesAndResources(syllabusLoc.subjectCode),
    ]);
    const shareImage = subjectShareImageFor(
      buildSubjectShareImageMap(allArticles),
      syllabusLoc.subjectCode,
      syllabusLoc.subject.title,
    );
    return (
      <SyllabusTopicView
        loc={syllabusLoc}
        stats={stats}
        allArticles={allArticles}
        courses={courses}
        resources={resources}
        shareImage={shareImage}
      />
    );
  }

  const result = await loadDbTopic(params.slug);
  if (result.unavailable) throw new Error("Public content service is unavailable");
  if (!result.topic) notFound();
  return <DbTopicView topic={result.topic} />;
}
