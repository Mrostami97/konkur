import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ContentBlocks } from "../../../components/ContentBlocks";
import { DocumentReader } from "../../../components/DocumentReader";
import { ResourceAccess } from "../../../components/ResourceAccess";
import { ResourceStudyActions } from "../../../components/ResourceStudyActions";
import {
  PublicSourceList,
  accessModeLabel,
  degreeLabel,
  formatPublicDate,
  resourceKindLabel,
  sectionNumberStyle,
  type PublicResourceRecord,
} from "../../../components/PublicContent";
import { NextSteps, readingNextSteps } from "../../../components/reading/NextSteps";
import { ReadingHero } from "../../../components/reading/ReadingHero";
import { StructuredData } from "../../../components/StructuredData";
import { Glyph, SUBJECT_TONE, SubjectGlyph } from "../../../components/SubjectIcon";
import { findSubject } from "../../../content/editorial";
import { API_URL, PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "../../../lib/api";
import { BOOKLET_ARCHIVE_PATH, isBookletArchiveResource } from "../../../lib/booklet-archive-routes";
import { faqSchemaFromPairs } from "../../../lib/faq-schema";
import { canonicalHref } from "../../../lib/merged-pages";
import { toPersianDigits } from "../../../lib/format";
import { parseResourceDescription, splitResourceTitle } from "../../../lib/resource-description";
import { absoluteUrl, articleModifiedTime, pageMetadata, personReference, SITE_URL } from "../../../lib/seo";
import {
  inferResourceSubjectSlug,
  loadCourseCoverMap,
  loadSubjectShareImages,
  resourceShareImage,
} from "../../../lib/subject-share-image";
import { SYLLABUS } from "../../../lib/syllabus";
import { indexableSubjectTopics, type SubjectChapterStats } from "../../../lib/topic-hub";
import "../resources.css";

export const revalidate = 300;
export function generateStaticParams() {
  return [];
}
const cached = { revalidate: PUBLIC_PAGE_REVALIDATE };

const loadResource = cache(async (slug: string) => {
  try {
    const resource = await apiGetPublic<PublicResourceRecord>(`/resources/${encodeURIComponent(slug)}`, cached);
    return { resource, unavailable: false };
  } catch {
    return { resource: null, unavailable: true };
  }
});

const RESOURCE_SEO_OVERRIDES: Record<string, { title: string; description: string }> = {
  "atoumata-theory-test": {
    title: "جزوه حل تست نظریه زبان‌ها و ماشین‌ها ۱۴۰۶ (ارشد و دکتری)",
    description:
      "جزوهٔ جامع حل تست نظریهٔ زبان‌ها و ماشین‌ها ویژهٔ کنکور ارشد و دکتری ۱۴۰۶ (ضریب ۴): تست‌های طبقه‌بندی‌شده با پاسخ تشریحی؛ اول نمونهٔ رایگان را ببین.",
  },
  "logic-circuits-handout": {
    title: "جزوه مدار منطقی کنکور ارشد کامپیوتر ۱۴۰۶؛ سرفصل کامل ضریب ۴",
    description:
      "جزوهٔ کامل مدارهای منطقی کنکور ارشد کامپیوتر ۱۴۰۶ (سیستم‌های اعداد، کارنو، مدار ترکیبی و ترتیبی): اول فصل اول را رایگان بخوان و سپس با حداقل هزینه بخر.",
  },
  "ds-da-handouts-tests": {
    title: "جزوه حل تست ساختمان داده و الگوریتم ۱۴۰۶ (ارشد و دکتری)",
    description:
      "جزوهٔ جامع حل تست داده‌ساختارها و طراحی الگوریتم ویژهٔ کنکور ارشد و دکتری ۱۴۰۶ (ضریب ۴): تست‌های کلیدی فصل‌به‌فصل با پاسخ تشریحی و نکات حل سریع.",
  },
  "operating-systems-handout-chapter-2": {
    title: "جزوه رایگان فصل ۲ سیستم‌عامل کنکور ارشد؛ ساختار سیستم‌عامل",
    description:
      "دانلود و مطالعهٔ رایگان فصل ۲ جزوهٔ سیستم‌های عامل کنکور ارشد کامپیوتر ۱۴۰۶ (ساختارهای سیستم‌عامل و فراخوانی سیستم) به‌همراه مثال و تست‌های کنکور.",
  },
  "logic-circuits-handout-chapter-1": {
    title: "جزوه رایگان فصل ۱ مدار منطقی ارشد؛ سیستم‌های اعداد و مبنا",
    description:
      "دانلود و مطالعهٔ رایگان فصل ۱ جزوهٔ مدارهای منطقی کنکور ارشد کامپیوتر ۱۴۰۶ (سیستم‌های اعداد، تبدیل مبنا، مکمل ۲ و کدها) به‌عنوان نمونهٔ کامل پیش از خرید.",
  },
};

export async function generateMetadata({ params: pendingParams }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await pendingParams;
  const { resource } = await loadResource(params.slug);
  if (!resource) return {};
  const isBooklet = isBookletArchiveResource(resource);
  const name = splitResourceTitle(resource.title).name;
  const override = RESOURCE_SEO_OVERRIDES[resource.slug];
  const shareImage = isBooklet
    ? undefined
    : resourceShareImage(
        resource,
        await loadSubjectShareImages(),
        await loadCourseCoverMap(),
        name,
      );
  // The summary is the short search snippet; the description is the page's
  // full public text, often several paragraphs for a sold handout.
  return pageMetadata({
    title: override?.title ?? name,
    description: override?.description ?? resource.summary,
    path: `/resources/${resource.slug}`,
    noIndex: isBooklet,
    image: shareImage,
  });
}

export default async function ResourcePage({ params: pendingParams }: { params: Promise<{ slug: string }> }) {
  const params = await pendingParams;
  const result = await loadResource(params.slug);
  if (!result.resource) {
    if (result.unavailable) throw new Error("Public resource service is unavailable");
    notFound();
  }
  const resource = result.resource;
  const isBooklet = isBookletArchiveResource(resource);
  const path = `/resources/${resource.slug}`;
  const { name, tagline } = splitResourceTitle(resource.title);
  const inferredSubjectCode = !isBooklet ? inferResourceSubjectSlug(resource) : null;
  const effectiveSubjectCodes = resource.subjectCodes.length > 0
    ? resource.subjectCodes
    : inferredSubjectCode
      ? [inferredSubjectCode]
      : [];
  const relatedSubjects = effectiveSubjectCodes.flatMap((code) => {
    const subject = findSubject(code);
    return subject ? [subject] : [];
  });
  const lead = relatedSubjects[0];
  const [subjectImages, courseCovers, leadChapterStats] = isBooklet
    ? [new Map(), new Map(), null]
    : await Promise.all([
        loadSubjectShareImages(),
        loadCourseCoverMap(),
        lead && SYLLABUS[lead.slug]
          ? apiGetPublic<SubjectChapterStats>(`/questions/chapter-stats?subjectCode=${encodeURIComponent(lead.slug)}`, cached).catch(() => null)
          : Promise.resolve(null),
      ]);
  const shareImage = isBooklet ? undefined : resourceShareImage(resource, subjectImages, courseCovers, name);
  const subjectTopics = lead
    ? indexableSubjectTopics(lead.slug, leadChapterStats).sort((a, b) => b.count - a.count).slice(0, 6)
    : [];
  const about = parseResourceDescription(resource.description);
  const breadcrumbs = [{ name: "خانه", href: "/" }, { name: "منابع", href: "/resources" }, { name }];
  const relatedGuides = resource.catalogProfile?.relatedGuideSlugs ?? [];
  // One name, no "reviewer" line (owner, 2026-10-24).
  const writer = resource.authorProfile ?? resource.reviewerProfile;
  // A handout's "source" is often the handout itself; a link back to this very
  // site says nothing, so only outside sources are listed.
  const outsideSources = (resource.sources ?? []).filter((item) => !(item.source.deepUrl ?? item.source.canonicalUrl).startsWith(SITE_URL));
  // A plain paragraph between two titled parts reads on under the part before it.
  const sections: { title: string; text: string }[] = [];
  for (const part of about.sections) {
    const previous = sections[sections.length - 1];
    if (!part.title && previous) previous.text = `${previous.text}\n${part.text}`;
    else sections.push({ ...part });
  }
  const publishedAt = formatPublicDate(resource.publishedAt);
  const reviewedAt = formatPublicDate(resource.reviewedAt);
  const displayFaqs =
    !isBooklet && about.faq.length < 2
      ? [
          ...about.faq,
          {
            question: `آیا قبل از تهیهٔ ${name} می‌توانم نمونهٔ رایگان آن را ببینم؟`,
            answer:
              "بله؛ سیاست کنکور کامپیوتر «اول کاملاً رایگان استفاده و امتحان کن، بعد اگر راضی بودی با حداقل هزینه بخر» است. فصل‌های نمونهٔ رایگان، ۱۶ فیلم آموزشی رایگان (/free-videos) و بانک تست فصل‌به‌فصل پیش از هر خریدی باز هستند.",
          },
          {
            question: `آیا ${name} با سرفصل و ضرایب ۱-۲-۴ کنکور ۱۴۰۶ سازگار است؟`,
            answer: `بله؛ این منبع برای پوشش مفاهیم کلیدی ${lead?.title ?? "کنکور ارشد و دکتری کامپیوتر"} مطابق آخرین سرفصل ۱۴۰۶ تنظیم شده است و همراه با تست‌های فصل‌به‌فصل بانک سؤال قابل مطالعه است.`,
          },
          {
            question: "تفاوت تهیهٔ تک‌جزوه در کنکور کامپیوتر با پکیج‌های گران‌قیمت چیست؟",
            answer:
              "به‌جای خرید اجباری پکیج‌های پرهزینه، در صفحهٔ محصولات (/products) می‌توانی پس از بررسی نمونه‌های رایگان، دقیقاً همین تک‌جزوه یا تک‌درس مورد نیازت را با حداقل هزینه تهیه کنی.",
          },
        ]
      : about.faq;
  const faqSchema = faqSchemaFromPairs(displayFaqs, absoluteUrl(path));
  const genuineModifiedTime = articleModifiedTime(resource.publishedAt, resource.reviewedAt);
  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${absoluteUrl(path)}#webpage`,
      name,
      description: resource.summary,
      url: absoluteUrl(path),
      inLanguage: "fa-IR",
      isPartOf: { "@id": absoluteUrl("/resources#webpage") },
      mainEntity: { "@id": `${absoluteUrl(path)}#resource` },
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
      ...(resource.publishedAt ? { datePublished: resource.publishedAt } : {}),
      ...(genuineModifiedTime ? { dateModified: genuineModifiedTime } : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "LearningResource",
      "@id": `${absoluteUrl(path)}#resource`,
      name,
      ...(tagline ? { alternativeHeadline: tagline } : {}),
      description: resource.summary,
      url: absoluteUrl(path),
      ...(shareImage ? { image: shareImage.url } : {}),
      inLanguage: "fa-IR",
      isPartOf: { "@id": absoluteUrl("/#website") },
      educationalLevel: "تحصیلات تکمیلی",
      learningResourceType: resourceKindLabel(resource.kind),
      ...(resource.hostingMode === "HOSTED_PDF" || resource.kind === "PDF" ? { encodingFormat: "application/pdf" } : {}),
      isAccessibleForFree: resource.accessMode !== "ENTITLEMENT",
      provider: { "@id": absoluteUrl("/#organization") },
      author: resource.authorProfile ? personReference(resource.authorProfile) : { "@id": absoluteUrl("/#organization") },
      ...(relatedSubjects.length > 0
        ? {
            about: relatedSubjects.map((subject) => ({
              "@type": "DefinedTerm",
              "@id": `${absoluteUrl(`/subjects/${subject.slug}`)}#term`,
              name: subject.title,
              url: absoluteUrl(`/subjects/${subject.slug}`),
            })),
          }
        : {}),
      ...(resource.publishedAt ? { datePublished: resource.publishedAt } : {}),
      ...(genuineModifiedTime ? { dateModified: genuineModifiedTime } : {}),
      ...(resource.sources.length > 0 ? { citation: resource.sources.map((item) => item.source.deepUrl ?? item.source.canonicalUrl) } : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item.name, item: absoluteUrl(item.href ?? path) })),
    },
    ...(faqSchema ? [faqSchema] : []),
  ];
  const toc = [
    ...sections.flatMap((section, index) => (section.title ? [{ id: `part-${index + 1}`, title: section.title }] : [])),
    ...(displayFaqs.length > 0 ? [{ id: "faq", title: "پرسش‌های پرتکرار" }] : []),
  ];

  return (
    <main className="rd-page rs-page">
      <StructuredData data={schemas} />
      <ReadingHero
        tone={lead ? SUBJECT_TONE[lead.slug] ?? "teal" : "teal"}
        crumbs={breadcrumbs}
        chips={[
          resourceKindLabel(resource.kind),
          accessModeLabel(resource.accessMode),
          ...resource.taxonomyDegrees.map((degree) => degreeLabel(degree)),
        ]}
        title={name}
        deck={resource.summary}
        meta={[
          ...(writer ? [<span key="writer"><Glyph name="note" />تهیهٔ <Link href={`/authors/${writer.slug}`}><b>{writer.displayName}</b></Link></span>] : []),
          ...(publishedAt ? [<span key="published"><Glyph name="calendar" />انتشار <b>{publishedAt}</b></span>] : []),
          ...(reviewedAt && reviewedAt !== publishedAt ? [<span key="reviewed"><Glyph name="shield" />آخرین بررسی <b>{reviewedAt}</b></span>] : []),
        ]}
        art={lead ? <SubjectGlyph slug={lead.slug} /> : <Glyph name="book" />}
      >
        {tagline && <p className="rs-tagline">{tagline}</p>}
      </ReadingHero>

      <div className="rd-wrap rd-layout">
        <article className="rd-main">
          {isBookletArchiveResource(resource) ? (
            <>
              <section className="answer-first" aria-labelledby="resource-access-title">
                <strong id="resource-access-title">مشاهده و دانلود فایل</strong>
                <div className="resource-actions">
                  <a
                    className="button button-primary"
                    href={`${API_URL}/resources/${encodeURIComponent(resource.slug)}/content?download=1`}
                    download
                  >
                    دانلود PDF ↓
                  </a>
                  <Link className="button button-secondary" href={BOOKLET_ARCHIVE_PATH}>
                    بازگشت به آرشیو دفترچه‌ها ←
                  </Link>
                </div>
              </section>
              <DocumentReader slug={resource.slug} title={name} variant="booklet" />
            </>
          ) : (
            <ResourceAccess initial={{ slug: resource.slug, accessMode: resource.accessMode, hostingMode: resource.hostingMode, canAccess: resource.canAccess, externalUrl: resource.externalUrl, courses: resource.courses, sample: resource.sample, sampleFor: resource.sampleFor }} />
          )}
          <ResourceStudyActions slug={resource.slug} />

          {(about.intro || sections.length > 0) && (
            <div className="editorial-body rs-about" aria-label="دربارهٔ این منبع">
              {/* Public, server-rendered: lines starting with «•» or «۱.» become lists. */}
              {about.intro && <ContentBlocks blocks={[{ type: "text", text: about.intro }]} />}
              {sections.map((section, index) => (
                <section key={`${section.title}-${index}`} id={`part-${index + 1}`} style={sectionNumberStyle(index + 1)}>
                  {section.title && <h2>{section.title}</h2>}
                  <ContentBlocks blocks={[{ type: "text", text: section.text }]} />
                </section>
              ))}
            </div>
          )}

          {displayFaqs.length > 0 && (
            <section className="rd-block rs-faq" id="faq" aria-labelledby="resource-faq-title">
              <div className="rd-block-head">
                <span className="eyebrow">قبل از تهیه</span>
                <h2 id="resource-faq-title">پرسش‌های پرتکرار</h2>
              </div>
              <div className="rs-faq-list">
                {displayFaqs.map((item, index) => (
                  <details key={item.question} open={index === 0}>
                    <summary>{item.question}</summary>
                    <p>{item.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          )}

          {resource.catalogProfile && (
            <section className="rd-block" aria-labelledby="resource-fit-title">
              <div className="rd-block-head"><span className="eyebrow">تناسب منبع</span><h2 id="resource-fit-title">قبل از شروع، این مشخصات را ببین</h2></div>
              <dl className="rs-facts">
                {([
                  ["نوع یادگیری", resource.catalogProfile.learningType],
                  ["سطح شروع", resource.catalogProfile.startLevel],
                  ["پوشش", resource.catalogProfile.coverage],
                  ["حجم", resource.catalogProfile.volume],
                  ["نمونه", resource.catalogProfile.sampleLabel],
                  ["هزینه", resource.catalogProfile.costLabel ?? accessModeLabel(resource.accessMode)],
                ] as const).flatMap(([label, value]) => (value ? [<div key={label}><dt>{label}</dt><dd>{value}</dd></div>] : []))}
              </dl>
            </section>
          )}

          {subjectTopics.length > 0 && lead && (
            <section className="rd-block" aria-labelledby="resource-topics-title">
              <div className="rd-block-head">
                <span className="eyebrow">تمرین مبحث‌به‌مبحث</span>
                <h2 id="resource-topics-title">مباحث پرتکرار {lead.shortTitle} در بانک سؤال</h2>
                <p>
                  پس از مطالعهٔ هر فصل از این منبع، تست‌های کنکور ادوار گذشتهٔ همان مبحث را همراه با روند سال‌به‌سال و پاسخ تشریحی مرور کن:
                </p>
              </div>
              <div className="article-grid">
                {subjectTopics.map((topic) => (
                  <Link className="article-card" href={`/topics/${topic.slug}`} key={topic.code}>
                    <span className="article-meta">
                      {topic.chapterTitle} · {toPersianDigits(topic.count)} تست کنکور
                    </span>
                    <h3>{topic.title}</h3>
                    <p>
                      {toPersianDigits(topic.solved)} تست با پاسخ تشریحی
                      {topic.recent > 0 ? ` · ${toPersianDigits(topic.recent)} تست در ۵ سال اخیر` : ""}
                    </p>
                    <span className="text-link">آمار و تمرین مبحث ←</span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {(relatedSubjects.length > 0 || relatedGuides.length > 0) && (
            <section className="rd-block" aria-labelledby="resource-next-step-title">
              <div className="rd-block-head">
                <span className="eyebrow">قدم بعدی</span>
                <h2 id="resource-next-step-title">این منبع کجای مسیر مطالعه است؟</h2>
                <p>صفحهٔ درس، سرفصل و ترتیب خواندن را نشان می‌دهد؛ راهنما کمک می‌کند منبع را با برنامه‌ات جور کنی.</p>
              </div>
              <div className="rs-links">
                {relatedSubjects.map((subject) => <Link href={`/subjects/${subject.slug}`} key={subject.slug}><SubjectGlyph slug={subject.slug} />صفحهٔ درس {subject.shortTitle}</Link>)}
                {relatedSubjects.map((subject) => <Link href={`/questions/subjects/${subject.slug}`} key={`bank-${subject.slug}`}><Glyph name="target" />تست‌های {subject.shortTitle}</Link>)}
                {relatedGuides.map((slug) => <Link href={canonicalHref(`/guides/${slug}`)} key={slug}><Glyph name="compass" />راهنمای انتخاب منبع</Link>)}
                <Link href="/products"><Glyph name="spark" />همهٔ محصولات آموزشی</Link>
              </div>
            </section>
          )}

          <PublicSourceList sources={outsideSources} />
          <NextSteps
            lead="جزوه را که خواندی، با تست و کلاس همان درس جلو برو."
            steps={readingNextSteps(lead ? { slug: lead.slug, shortTitle: lead.shortTitle } : undefined)}
          />
        </article>

        <aside className="rd-aside" aria-label="راهنمای صفحه">
          {toc.length > 1 && (
            <div className="rd-toc">
              <strong>در این صفحه</strong>
              <nav aria-label="فهرست مطالب">{toc.map((item) => <a key={item.id} href={`#${item.id}`}>{item.title}</a>)}</nav>
            </div>
          )}
          <div className="rd-side-cta">
            <strong>کانال رسمی کنکور کامپیوتر</strong>
            <p>نسخه‌های تازه و اصلاحیه‌های جزوه‌ها در کانال اعلام می‌شوند؛ اول ابزارها و نمونه‌ها را رایگان امتحان کن و بعد در صورت رضایت با حداقل هزینه تهیه کن.</p>
            <a href="https://t.me/kunkurcomputer" target="_blank" rel="noreferrer">عضویت در @kunkurcomputer</a>
            <Link href="/resources">همهٔ جزوه‌ها و منابع</Link>
            <Link href="/products">محصولات (شروع رایگان)</Link>
            <Link href="/">مرجع کنکور ارشد کامپیوتر ۱۴۰۶</Link>
          </div>
        </aside>
      </div>
    </main>
  );
}
