import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  PublicBreadcrumbs,
  RelatedContentGrid,
  accessModeLabel,
  contentTypeLabel,
  resourceKindLabel,
  type PublicArticleRecord,
  type RelatedPublicItem,
} from "../../../components/PublicContent";
import { coefficientLabel, officialPlacements, Phase11SubjectEditorial } from "../../../components/Phase11SubjectEditorial";
import { ReadingHero } from "../../../components/reading/ReadingHero";
import { ReadingProgress } from "../../../components/reading/ReadingProgress";
import { StructuredData } from "../../../components/StructuredData";
import { Glyph, SUBJECT_TONE, SubjectGlyph } from "../../../components/SubjectIcon";
import { articles, findSubject, guides, type SubjectPage as EditorialSubject } from "../../../content/editorial";
import { withoutMergedArticles } from "../../../lib/merged-pages";
import {
  phase11SubjectContent,
  type Phase11SubjectContent,
  type Phase11SubjectSlug,
} from "../../../content/phase11";
import { PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "../../../lib/api";
import { loadSamples, SubjectSamples, type SampleQuestion } from "../../../components/samples/SubjectSamples";
import { toPersianDigits } from "../../../lib/format";
import { absoluteUrl, pageMetadata, type PageShareImage } from "../../../lib/seo";
import { buildSubjectFaq, type SubjectFaqItem } from "../../../lib/subject-faq";
import { loadSubjectShareImages, subjectShareImageFor } from "../../../lib/subject-share-image";
import { SYLLABUS } from "../../../lib/syllabus";
import { indexableSubjectTopics, type SubjectChapterStats } from "../../../lib/topic-hub";

// Cached like the article pages: rendered once, served from cache for a minute, and dropped at
// once by /internal/revalidate after an edit or a deploy. Rendering this page on every request
// made it slow under crawler bursts (2026-10-29).
export const revalidate = 60;

interface TaxonomyReference {
  code: string;
  slug: string;
  title: string;
  description: string | null;
}

interface RelatedArticle extends Pick<PublicArticleRecord, "slug" | "title" | "summary" | "contentType" | "quickAnswer" | "publishedAt"> {
  href: string;
}

interface RelatedResource {
  slug: string;
  title: string;
  summary: string;
  kind: string;
  accessMode: string;
  publishedAt: string | null;
  href: string;
}

interface RelatedCourse {
  slug: string;
  title: string;
  description: string;
  accessMode: string;
  degreeTargets: string[];
  fieldTargets: string[];
  href: string;
}

interface PublicSubjectDetail extends TaxonomyReference {
  order: number;
  metadata: Record<string, unknown>;
  prerequisites: TaxonomyReference[];
  topics: (TaxonomyReference & { order: number })[];
  relatedContent: {
    articles: RelatedArticle[];
    resources: RelatedResource[];
    courses: RelatedCourse[];
  };
}

interface FreeLecture {
  slug: string;
  title: string;
  summary: string;
  externalUrl: string | null;
  sources?: { source?: { publisher?: string } }[];
}

interface CatalogueCourse {
  slug: string;
  title: string;
  description: string;
  subject?: { slug: string } | null;
}

interface SubjectLearning {
  slug: string;
  video: FreeLecture | null;
  course: CatalogueCourse | null;
  /** Past konkur questions with worked solutions, flagged as this subject's public samples. */
  samples: SampleQuestion[];
}

/** The free lecture and the paid course for a subject, for the "learn this"
 * block. Either lookup failing just leaves that card out. */
async function loadLearning(slug: string): Promise<SubjectLearning> {
  const editorial = findSubject(slug);
  const [videos, courses, samples] = await Promise.all([
    apiGetPublic<FreeLecture[]>(`/resources?kind=VIDEO&subject=${encodeURIComponent(slug)}`, { revalidate: PUBLIC_PAGE_REVALIDATE }).catch(() => null),
    apiGetPublic<CatalogueCourse[]>("/courses", { revalidate: PUBLIC_PAGE_REVALIDATE }).catch(() => null),
    loadSamples(slug),
  ]);
  const titles = editorial ? [editorial.shortTitle, editorial.title] : [];
  const course =
    (courses ?? []).find((item) => item.subject?.slug === slug) ??
    (courses ?? []).find((item) => titles.some((title) => item.title.includes(title))) ??
    null;
  return { slug, video: (videos ?? []).find((item) => item.externalUrl) ?? null, course, samples };
}

function lectureInstructor(title: string) {
  return title.split("—")[1]?.trim() ?? null;
}

const TOC = [
  { href: "#quick-answer", label: "پاسخ سریع" },
  { href: "#exam-status", label: "جایگاه در کنکور ۱۴۰۶" },
  { href: "#syllabus", label: "سرفصل و مباحث" },
  { href: "#study-path", label: "از کجا شروع کنم؟" },
  { href: "#learn", label: "یادگیری این درس" },
  { href: "#faq", label: "پرسش‌های پرتکرار" },
  { href: "#sources", label: "منابع" },
];

function SubjectFaqSection({ items }: { items: SubjectFaqItem[] }) {
  if (items.length < 2) return null;
  return (
    <section id="faq" className="rd-block editorial-faq" aria-labelledby="subject-faq-title">
      <div className="rd-block-head">
        <span className="eyebrow">پرسش‌های پرتکرار</span>
        <h2 id="subject-faq-title">پرسش‌های پرتکرار</h2>
      </div>
      {items.map((item) => (
        <div key={item.question}>
          <h3>{item.question}</h3>
          <p>{item.answer}</p>
        </div>
      ))}
    </section>
  );
}

/** Start here: the free lecture, the full course and a consultant, side by side. */
function LearnBlock({ title, learning }: { title: string; learning: SubjectLearning }) {
  const publisher = learning.video?.sources?.[0]?.source?.publisher;
  return (
    <>
    <SubjectSamples subjectSlug={learning.slug} subjectTitle={title} samples={learning.samples} />
    <section id="learn" className="rd-block" aria-labelledby="learn-title">
      <div className="rd-block-head">
        <span className="eyebrow">یادگیری در کنکور کامپیوتر</span>
        <h2 id="learn-title">{title} را از همین‌جا یاد بگیر</h2>
        <p>از کلاس رایگان برای ساختن پایه، تا دورهٔ کنکوری و برنامهٔ هفتگی با مشاور.</p>
      </div>
      <div className="rd-learn">
        {learning.video?.externalUrl && (
          <a className="rd-learn-card rd-learn-free" href={learning.video.externalUrl} target="_blank" rel="noopener noreferrer">
            <span className="rd-learn-icon"><Glyph name="play" /></span>
            <small>رایگان · {publisher ?? "سایت ناشر"}</small>
            <strong>کلاس ضبط‌شدهٔ {lectureInstructor(learning.video.title) ?? title}</strong>
            <p>{learning.video.summary}</p>
            <span className="rd-learn-go">تماشا در سایت ناشر ↗</span>
          </a>
        )}
        {learning.course && (
          <Link className="rd-learn-card rd-learn-course" href={`/courses/${learning.course.slug}`}>
            <span className="rd-learn-icon"><Glyph name="trophy" /></span>
            <small>دورهٔ کنکوری</small>
            <strong>{learning.course.title}</strong>
            <p>{learning.course.description}</p>
            <span className="rd-learn-go">مشاهدهٔ دوره ←</span>
          </Link>
        )}
        <Link className="rd-learn-card rd-learn-consult" href="/consultations">
          <span className="rd-learn-icon"><Glyph name="chat" /></span>
          <small>با مدرس</small>
          <strong>برنامهٔ هفتگی و رفع اشکال</strong>
          <p>مشاورت برایت برنامه می‌چیند و انجام هر کار را در پنلت می‌بیند.</p>
          <span className="rd-learn-go">مشاوره ←</span>
        </Link>
      </div>
    </section>
    </>
  );
}

function SubjectAside({ learning, hasTopics = false }: { learning: SubjectLearning; hasTopics?: boolean }) {
  const hasBank = Boolean(SYLLABUS[learning.slug]);
  const tocItems = hasTopics
    ? [
        ...TOC.slice(0, 3),
        { href: "#topics-title", label: "مباحث پرتکرار" },
        ...TOC.slice(3),
      ]
    : TOC;
  return (
    <aside className="rd-aside" aria-label="راهنمای صفحه">
      <div className="rd-toc">
        <strong>در این صفحه</strong>
        <nav aria-label="فهرست مطالب">{tocItems.map((item) => <a key={item.href} href={item.href}>{item.label}</a>)}</nav>
      </div>
      <div className="rd-side-cta">
        <strong>همین امروز شروع کن</strong>
        <p>اولین جلسهٔ این درس را ببین؛ بعد با تست و دوره جلو برو.</p>
        {hasBank && <Link href={`/questions/subjects/${learning.slug}`}>بانک تست فصل‌به‌فصل این درس</Link>}
        {learning.video?.externalUrl ? (
          <a href={learning.video.externalUrl} target="_blank" rel="noopener noreferrer">ویدیوی رایگان این درس ↗</a>
        ) : (
          <Link href="/free-videos">ویدیوهای رایگان</Link>
        )}
        {learning.course ? <Link href={`/courses/${learning.course.slug}`}>دورهٔ کامل این درس</Link> : <Link href="/courses">دوره‌ها</Link>}
      </div>
    </aside>
  );
}

function heroFacts(editorial: EditorialSubject | undefined) {
  if (!editorial) return [];
  const facts = [];
  const phase11 = getPhase11Content(editorial.slug);
  const placement = phase11 ? officialPlacements(phase11.slug)[0] : undefined;
  if (placement) {
    facts.push(
      <span key="weight"><Glyph name="target" /><b>{coefficientLabel(placement.bundle)}</b> در مجموعهٔ {toPersianDigits(placement.track.collectionCode)}</span>,
    );
  }
  if (editorial.syllabus?.length) {
    facts.push(<span key="chapters"><Glyph name="list" /><b>{toPersianDigits(editorial.syllabus.length)}</b> فصل در سرفصل</span>);
  }
  if (editorial.prerequisites.length) {
    facts.push(<span key="pre"><Glyph name="flow" /><b>{toPersianDigits(editorial.prerequisites.length)}</b> پیش‌نیاز</span>);
  }
  return facts;
}

function HeroActions({ learning }: { learning: SubjectLearning }) {
  const hasBank = Boolean(SYLLABUS[learning.slug]);
  return (
    <div className="rd-cta">
      {learning.video?.externalUrl && (
        <a className="rd-btn rd-btn-light" href={learning.video.externalUrl} target="_blank" rel="noopener noreferrer">
          <Glyph name="play" />
          شروع با ویدیوی رایگان
        </a>
      )}
      {learning.course && (
        <Link className={`rd-btn ${learning.video ? "rd-btn-glass" : "rd-btn-light"}`} href={`/courses/${learning.course.slug}`}>
          <Glyph name="trophy" />
          دورهٔ کامل این درس
        </Link>
      )}
      {hasBank && (
        <Link className="rd-btn rd-btn-glass" href={`/questions/subjects/${learning.slug}`}>
          <Glyph name="target" />
          بانک تست فصل‌به‌فصل
        </Link>
      )}
      <a className="rd-btn rd-btn-glass" href="#syllabus">
        <Glyph name="list" />
        سرفصل درس
      </a>
    </div>
  );
}

// Rendered on a page's first request and then served from cache for 60s.
// Returning [] avoids prerendering offline API fallbacks during Docker build
// (when the API is not running), so the first live request immediately serves
// sample questions, courses, FAQs and the bespoke 1200x675 og:image.
export function generateStaticParams() {
  return [];
}

const loadSubject = cache(async (slug: string) => {
  try {
    return { subject: await apiGetPublic<PublicSubjectDetail>(`/subjects/${encodeURIComponent(slug)}`, { revalidate: PUBLIC_PAGE_REVALIDATE }), unavailable: false };
  } catch {
    return { subject: null, unavailable: true };
  }
});

const loadSubjectChapterStats = cache(async (slug: string): Promise<SubjectChapterStats | null> => {
  if (!SYLLABUS[slug]) return null;
  try {
    return await apiGetPublic<SubjectChapterStats>(
      `/questions/chapter-stats?subjectCode=${encodeURIComponent(slug)}`,
      { revalidate: PUBLIC_PAGE_REVALIDATE },
    );
  } catch {
    return null;
  }
});

type IndexedSyllabusTopic = ReturnType<typeof indexableSubjectTopics>[number];

function SubjectTopicsSection({
  subjectTitle,
  dbTopics,
  syllabusTopics,
}: {
  subjectTitle: string;
  dbTopics?: (TaxonomyReference & { order: number })[];
  syllabusTopics: IndexedSyllabusTopic[];
}) {
  if (dbTopics && dbTopics.length > 0) {
    return (
      <section className="syllabus-panel" aria-labelledby="topics-title">
        <div className="section-heading"><div><h2 id="topics-title">مباحث {subjectTitle}</h2><p>هر مبحث صفحهٔ خودش را دارد، با توضیح و ترتیب خواندن.</p></div></div>
        <div className="article-grid">
          {dbTopics.map((topic, index) => (
            <Link className="article-card" href={`/topics/${topic.slug}`} key={topic.code}>
              <span className="article-meta">مبحث {toPersianDigits(index + 1)}</span>
              <h3>{topic.title}</h3>
              {topic.description && <p>{topic.description}</p>}
              <span className="text-link">مشاهدهٔ مسیر مبحث ←</span>
            </Link>
          ))}
        </div>
      </section>
    );
  }
  if (syllabusTopics.length === 0) return null;
  return (
    <section className="syllabus-panel" aria-labelledby="topics-title">
      <div className="section-heading">
        <div>
          <h2 id="topics-title">مباحث پرتکرار {subjectTitle}</h2>
          <p>صفحهٔ اختصاصی هر مبحث با تعداد تست کنکور، روند سال‌به‌سال، درس‌نامهٔ مرتبط و لینک تمرین مستقیم.</p>
        </div>
      </div>
      <div className="article-grid">
        {syllabusTopics.map((topic) => (
          <Link className="article-card" href={`/topics/${topic.slug}`} key={topic.code}>
            <span className="article-meta">{topic.chapterTitle} · {toPersianDigits(topic.count)} تست</span>
            <h3>{topic.title}</h3>
            <p>
              {toPersianDigits(topic.solved)} پاسخ تشریحی
              {topic.recent > 0 ? ` · ${toPersianDigits(topic.recent)} تست در ۵ کنکور اخیر` : ""}
            </p>
            <span className="text-link">آمار و تمرین مبحث ←</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function getPhase11Content(slug: string): Phase11SubjectContent | null {
  return Object.hasOwn(phase11SubjectContent, slug)
    ? phase11SubjectContent[slug as Phase11SubjectSlug]
    : null;
}

/**
 * The search snippet of a subject page. A subject's own description is one
 * short line (about 55 characters), which left most of the snippet to chance;
 * this adds what the page actually holds.
 */
/**
 * The meta description: the subject's own lead, then what the page offers. A
 * search result shows about 160 characters, and 15 of the 17 subject pages ran
 * past it (up to 205, measured 2026-11-14), so a long lead gets the short tail
 * and a lead that cannot fit gives way to the tail alone.
 */
const SNIPPET_MAX = 160;
function subjectSnippet(title: string, description?: string | null) {
  const lead = description?.trim().replace(/[.؛،\s]+$/, "");
  const tail = `سرفصل ۱۴۰۶، ضریب و جایگاه ${title} در کنکور ارشد و دکتری کامپیوتر، همراه با منابع و تست‌های پاسخ‌تشریحی.`;
  if (!lead) return tail;
  for (const candidate of [`${lead}. ${tail}`, `${lead}. تست‌های کنکور ${title} با پاسخ تشریحی و سرفصل ۱۴۰۶.`]) {
    if (candidate.length <= SNIPPET_MAX) return candidate;
  }
  return tail;
}

export async function generateMetadata({ params: pendingParams }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await pendingParams;
  const [result, shareImages] = await Promise.all([loadSubject(params.slug), loadSubjectShareImages()]);
  if (result.subject) {
    return pageMetadata({
      title: `${result.subject.title} برای کنکور کامپیوتر`,
      description: subjectSnippet(result.subject.title, result.subject.description),
      path: `/subjects/${result.subject.slug}`,
      image: subjectShareImageFor(shareImages, result.subject.slug, result.subject.title),
    });
  }
  const legacy = findSubject(params.slug);
  if (legacy) {
    return pageMetadata({
      title: `${legacy.title} برای کنکور کامپیوتر`,
      description: subjectSnippet(legacy.title, legacy.description),
      path: `/subjects/${legacy.slug}`,
      image: subjectShareImageFor(shareImages, legacy.slug, legacy.title),
    });
  }
  return {};
}

function toRelatedItems(subject: PublicSubjectDetail): RelatedPublicItem[] {
  return [
    ...subject.relatedContent.articles.map((item) => ({ href: item.href, title: item.title, summary: item.summary, label: contentTypeLabel(item.contentType) })),
    ...subject.relatedContent.resources.map((item) => ({ href: item.href, title: item.title, summary: item.summary, label: `${resourceKindLabel(item.kind)} · ${accessModeLabel(item.accessMode)}` })),
    ...subject.relatedContent.courses.map((item) => ({ href: item.href, title: item.title, summary: item.description, label: `دوره · ${accessModeLabel(item.accessMode)}` })),
  ];
}

function placementSummaryLines(slug: Phase11SubjectSlug): string[] {
  return officialPlacements(slug).map(
    ({ track, bundle }) =>
      `مجموعهٔ ${toPersianDigits(track.collectionCode)} (${track.officialName}) در بستهٔ «${bundle.title}» با ${coefficientLabel(bundle)}`,
  );
}

function CanonicalSubjectPage({
  subject,
  learning,
  shareImage,
  syllabusTopics,
}: {
  subject: PublicSubjectDetail;
  learning: SubjectLearning;
  shareImage?: PageShareImage;
  syllabusTopics: IndexedSyllabusTopic[];
}) {
  const path = `/subjects/${subject.slug}`;
  const legacy = findSubject(subject.slug);
  const phase11 = getPhase11Content(subject.slug);
  const breadcrumbs = [{ name: "خانه", href: "/" }, { name: "درس‌ها", href: "/subjects" }, { name: subject.title }];
  const faq = buildSubjectFaq({
    title: subject.title,
    quickAnswer: phase11?.quickAnswer ?? subject.description,
    placementSummaries: phase11 ? placementSummaryLines(phase11.slug) : [],
    syllabusTitles: (legacy?.syllabus ?? []).map((item) => item.title),
    prerequisiteTitles: subject.prerequisites.length > 0
      ? subject.prerequisites.map((item) => item.title)
      : (legacy?.prerequisites ?? []).map(findSubject).filter(Boolean).map((item) => item!.title),
    sampleCount: learning.samples.length,
    hasBank: Boolean(SYLLABUS[subject.slug]),
  });
  const schemas: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${absoluteUrl(path)}#webpage`,
      name: `${subject.title} برای کنکور کامپیوتر`,
      description: subject.description ?? phase11?.quickAnswer ?? `${subject.title} در کنکور ارشد و دکتری کامپیوتر: سرفصل ۱۴۰۶، ضرایب، منابع و نمونه تست‌ها.`,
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
      ...(subject.relatedContent.courses.length > 0
        ? { relatedLink: subject.relatedContent.courses.map((course) => absoluteUrl(course.href)) }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "DefinedTerm",
      "@id": `${absoluteUrl(path)}#term`,
      name: subject.title,
      description: subject.description ?? undefined,
      termCode: subject.code,
      url: absoluteUrl(path),
      inLanguage: "fa-IR",
      inDefinedTermSet: { "@type": "DefinedTermSet", name: "نقشهٔ دروس کنکور کامپیوتر", url: absoluteUrl("/subjects") },
      ...(phase11 ? { citation: phase11.sources.map((source) => source.url) } : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: absoluteUrl(item.href ?? path) })),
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

  // Topics, the learn block, related content and FAQs sit above the sources, so
  // the page ends on its citations whichever renderer draws the rest.
  const hasTopics = subject.topics.length > 0 || syllabusTopics.length > 0;
  const extras = (
    <>
      <SubjectTopicsSection subjectTitle={subject.title} dbTopics={subject.topics} syllabusTopics={syllabusTopics} />
      <LearnBlock title={subject.title} learning={learning} />
      <RelatedContentGrid
        title="آموزش و محتوای مرتبط"
        description="دوره‌ها، مقاله‌ها و منابعی که برای همین درس آماده کرده‌ایم."
        items={toRelatedItems(subject)}
      />
      <SubjectFaqSection items={faq} />
    </>
  );
  const tone = SUBJECT_TONE[subject.slug] ?? "blue";

  return (
    <main className="rd-page">
      <ReadingProgress />
      <StructuredData data={schemas} />
      <ReadingHero
        tone={tone}
        crumbs={breadcrumbs}
        chips={legacy ? [legacy.status1406, ...legacy.tracks] : ["درس مرجع"]}
        title={subject.title}
        deck={subject.description ?? legacy?.description}
        meta={heroFacts(legacy)}
        art={<SubjectGlyph slug={subject.slug} />}
      >
        <HeroActions learning={learning} />
      </ReadingHero>

      <div className="rd-wrap rd-layout">
        <div className="rd-main">
          {subject.prerequisites.length > 0 && (
            <nav className="prerequisite-strip" aria-label="پیش‌نیازهای درس">
              <strong>پیش‌نیازهای ثبت‌شده</strong>
              {subject.prerequisites.map((item) => <Link href={`/subjects/${item.slug}`} key={item.code}>{item.title} ←</Link>)}
            </nav>
          )}

          {legacy && phase11 ? (
            <Phase11SubjectEditorial subject={legacy} content={phase11} beforeSources={extras} />
          ) : (
            extras
          )}
        </div>
        <SubjectAside learning={learning} hasTopics={hasTopics} />
      </div>
    </main>
  );
}

function LegacySubjectPage({
  slug,
  apiUnavailable,
  learning,
  shareImage,
  syllabusTopics,
}: {
  slug: string;
  apiUnavailable: boolean;
  learning: SubjectLearning;
  shareImage?: PageShareImage;
  syllabusTopics: IndexedSyllabusTopic[];
}) {
  const subject = findSubject(slug);
  if (!subject) notFound();
  const phase11 = getPhase11Content(slug);
  if (!phase11) notFound();
  const prerequisites = subject.prerequisites.map(findSubject).filter(Boolean);
  const related = [...guides, ...withoutMergedArticles(articles)].filter((page) => page.relatedSubjects?.includes(subject.slug)).slice(0, 4);
  const path = `/subjects/${subject.slug}`;
  const breadcrumbs = [
    { name: "خانه", item: absoluteUrl("/") },
    { name: "درس‌ها", item: absoluteUrl("/subjects") },
    { name: subject.title, item: absoluteUrl(path) },
  ];
  const faq = buildSubjectFaq({
    title: subject.title,
    quickAnswer: phase11.quickAnswer,
    placementSummaries: placementSummaryLines(phase11.slug),
    syllabusTitles: (subject.syllabus ?? []).map((item) => item.title),
    prerequisiteTitles: prerequisites.map((item) => item!.title),
    sampleCount: learning.samples.length,
    hasBank: Boolean(SYLLABUS[subject.slug]),
  });
  const schemas: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${absoluteUrl(path)}#webpage`,
      name: `${subject.title} برای کنکور کامپیوتر`,
      description: subject.description ?? phase11?.quickAnswer ?? `${subject.title} در کنکور ارشد و دکتری کامپیوتر: سرفصل ۱۴۰۶، ضرایب، منابع و نمونه تست‌ها.`,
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
    },
    {
      "@context": "https://schema.org",
      "@type": "DefinedTerm",
      "@id": `${absoluteUrl(path)}#term`,
      name: subject.title,
      description: phase11.quickAnswer,
      url: absoluteUrl(path),
      inLanguage: "fa-IR",
      inDefinedTermSet: { "@type": "DefinedTermSet", name: "نقشهٔ دروس کنکور کامپیوتر", url: absoluteUrl("/subjects") },
      citation: phase11.sources.map((source) => source.url),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map((item, index) => ({ "@type": "ListItem", position: index + 1, ...item })),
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
  return (
    <main className="rd-page">
      <ReadingProgress />
      <StructuredData data={schemas} />
      <ReadingHero
        tone={SUBJECT_TONE[subject.slug] ?? "blue"}
        crumbs={[{ name: "خانه", href: "/" }, { name: "درس‌ها", href: "/subjects" }, { name: subject.shortTitle }]}
        chips={[subject.status1406, ...subject.tracks]}
        title={subject.title}
        deck={subject.description}
        meta={heroFacts(subject)}
        art={<SubjectGlyph slug={subject.slug} />}
      >
        <HeroActions learning={learning} />
      </ReadingHero>

      <div className="rd-wrap rd-layout">
        <div className="rd-main">
          {apiUnavailable && <aside className="official-disclaimer"><strong>نسخهٔ پایدار</strong><p>اتصال زندهٔ نقشهٔ دانش برقرار نیست؛ محتوای منبع‌دار و آخرین نسخهٔ ثابت این درس همچنان در دسترس است.</p></aside>}
          {prerequisites.length > 0 && <nav className="prerequisite-strip" aria-label="پیش‌نیازها"><strong>پیش‌نیازهای پیشنهادی</strong>{prerequisites.map((item) => item && <Link href={`/subjects/${item.slug}`} key={item.slug}>{item.shortTitle} ←</Link>)}</nav>}
          <Phase11SubjectEditorial
            subject={subject}
            content={phase11}
            beforeSources={(
              <>
                <SubjectTopicsSection subjectTitle={subject.title} syllabusTopics={syllabusTopics} />
                <LearnBlock title={subject.title} learning={learning} />
                <SubjectFaqSection items={faq} />
              </>
            )}
          />
          {related.length > 0 && (
            <section className="rd-block" aria-labelledby="related-guides-title">
              <div className="rd-block-head"><h2 id="related-guides-title">راهنماهای مرتبط</h2><p>راهنمای رشته‌هایی که این درس در آن‌ها می‌آید.</p></div>
              <div className="article-grid">{related.map((page) => <Link className="article-card" href={`${guides.includes(page) ? "/guides" : "/articles"}/${page.slug}`} key={page.slug}><span className="article-meta">{page.category}</span><h3>{page.title}</h3><p>{page.description}</p><span className="text-link">خواندن راهنما ←</span></Link>)}</div>
            </section>
          )}
        </div>
        <SubjectAside learning={learning} hasTopics={syllabusTopics.length > 0} />
      </div>
    </main>
  );
}

export default async function SubjectPage({ params: pendingParams }: { params: Promise<{ slug: string }> }) {
  const params = await pendingParams;
  if (findSubject(params.slug)) {
    const [result, learning, shareImages, chapterStats] = await Promise.all([
      loadSubject(params.slug),
      loadLearning(params.slug),
      loadSubjectShareImages(),
      loadSubjectChapterStats(params.slug),
    ]);
    const syllabusTopics = indexableSubjectTopics(params.slug, chapterStats);
    if (result.subject) {
      return (
        <CanonicalSubjectPage
          subject={result.subject}
          learning={learning}
          shareImage={subjectShareImageFor(shareImages, result.subject.slug, result.subject.title)}
          syllabusTopics={syllabusTopics}
        />
      );
    }
    const legacy = findSubject(params.slug);
    return (
      <LegacySubjectPage
        slug={params.slug}
        apiUnavailable={result.unavailable}
        learning={learning}
        shareImage={legacy ? subjectShareImageFor(shareImages, legacy.slug, legacy.title) : undefined}
        syllabusTopics={syllabusTopics}
      />
    );
  }
  const [result, shareImages, chapterStats] = await Promise.all([
    loadSubject(params.slug),
    loadSubjectShareImages(),
    loadSubjectChapterStats(params.slug),
  ]);
  const syllabusTopics = indexableSubjectTopics(params.slug, chapterStats);
  if (result.subject) {
    return (
      <CanonicalSubjectPage
        subject={result.subject}
        learning={await loadLearning(params.slug)}
        shareImage={subjectShareImageFor(shareImages, result.subject.slug, result.subject.title)}
        syllabusTopics={syllabusTopics}
      />
    );
  }
  if (result.unavailable) throw new Error("Public subject service is unavailable");
  notFound();
}
