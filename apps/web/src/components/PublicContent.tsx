import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ContentBlocks, RichText } from "./ContentBlocks";
import { StructuredData } from "./StructuredData";
import { EmptyState } from "./ui";
import { NextSteps, readingNextSteps } from "./reading/NextSteps";
import { ReadingHero } from "./reading/ReadingHero";
import { ReadingProgress } from "./reading/ReadingProgress";
import { OWNER_NAME, OwnerByline, OwnerPhoto } from "./OwnerByline";
import { Glyph, SUBJECT_TONE, SubjectGlyph } from "./SubjectIcon";
import { findSubject } from "../content/editorial";
import { faqPageSchema, groupFaqSections } from "../lib/faq-schema";
import { absoluteUrl, articleModifiedTime, personReference, type PageShareImage } from "../lib/seo";
import { toPersianDigits } from "../lib/format";
import { isLessonNote, LESSON_NOTES_LABEL, LESSON_NOTES_PATH } from "../lib/lesson-notes";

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
    VIDEO: "ویدئو",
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

export function PublicBreadcrumbs({ items }: { items: { name: string; href?: string }[] }) {
  return (
    <nav className="breadcrumbs" aria-label="مسیر صفحه">
      {items.map((item, index) => (
        <span key={`${item.name}-${index}`}>
          {index > 0 && <i aria-hidden="true">/</i>}
          {item.href ? <Link href={item.href}>{item.name}</Link> : <span aria-current="page">{item.name}</span>}
        </span>
      ))}
    </nav>
  );
}

export function RelatedContentGrid({
  title = "مطالب مرتبط",
  description,
  items,
}: {
  title?: string;
  description?: string;
  items: RelatedPublicItem[];
}) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="related-content-title">
      <div className="section-heading">
        <div>
          <h2 id="related-content-title">{title}</h2>
          {description && <p>{description}</p>}
        </div>
      </div>
      <div className="article-grid">
        {items.map((item) => (
          <Link className="article-card" href={item.href} key={`${item.href}-${item.title}`}>
            <span className="article-meta">{item.label}</span>
            <h3><RichText text={item.title} /></h3>
            {item.summary && <p><RichText text={item.summary} /></p>}
            <span className="text-link">مشاهده ←</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function PublicContentLoading({ label = "محتوا" }: { label?: string }) {
  return (
    <main className="page-container" aria-live="polite" aria-busy="true">
      <EmptyState title={`${label} در حال بارگذاری است`} description="چند لحظه صبر کنید." />
    </main>
  );
}

export function PublicServiceError({ label = "محتوا" }: { label?: string }) {
  return (
    <EmptyState
      title={`${label} فعلاً در دسترس نیست`}
      description="اتصال به سرویس محتوا برقرار نشد. کمی بعد دوباره امتحان کنید."
    />
  );
}

export interface ContentSection {
  id: string;
  title: string;
  /** 2 for a main section; deeper headings stay out of the page's contents list. */
  level: number;
  blocks: PublicContentBlock[];
}

export function splitPublicContentBlocks(blocks: PublicContentBlock[]) {
  const intro: PublicContentBlock[] = [];
  const sections: ContentSection[] = [];
  let current: ContentSection | null = null;

  for (const rawBlock of blocks) {
    const block = rawBlock.type === "heading"
      ? { ...rawBlock, level: Math.max(2, Number(rawBlock.level) || 2) }
      : rawBlock;
    if (block.type === "heading") {
      current = {
        id: `section-${sections.length + 1}`,
        title: String(block.text ?? `بخش ${toPersianDigits(sections.length + 1)}`),
        level: Number(block.level),
        blocks: [block],
      };
      sections.push(current);
    } else if (current) {
      current.blocks.push(block);
    } else {
      intro.push(block);
    }
  }
  return { intro, sections };
}

function articleFigureEntries(article: Pick<PublicArticleRecord, "contentBlocks" | "assets">) {
  const blocks = Array.isArray(article.contentBlocks) ? article.contentBlocks : [];
  const assets = article.assets ?? [];
  const entries: { block: PublicContentBlock; asset: PublicAsset; url: string }[] = [];
  for (const block of blocks) {
    if ((block.type === "image" || block.type === "chart") && typeof block.media_key === "string") {
      const asset = assets.find((item) => item.media_key === block.media_key);
      if (asset) {
        entries.push({
          block,
          asset,
          url: absoluteUrl(`/api/media/${asset.checksum.replace("sha256:", "")}`),
        });
      }
    }
  }
  return entries;
}

/**
 * The image an Article's structured data names: its own first wide figure
 * (1200x675 editorial chart when present, else its first figure served at
 * /api/media/<checksum>), or none. The site's logo or share picture is never
 * offered as an article's representative image (test/phase18-routing.mjs).
 */
export function articleImages(article: Pick<PublicArticleRecord, "contentBlocks" | "assets">): string[] {
  const entries = articleFigureEntries(article);
  if (entries.length === 0) return [];
  const wide = entries.find((entry) => (entry.asset.width ?? 0) >= 1000);
  return [(wide ?? entries[0]).url];
}

/**
 * High-resolution share image for Open Graph / Twitter / Google Discover:
 * only returned when the article has its own wide editorial figure (>= 1000px),
 * so small cropped exam diagrams do not distort large social cards.
 */
export function articleShareImage(
  article: Pick<PublicArticleRecord, "title" | "contentBlocks" | "assets">,
): PageShareImage | undefined {
  const wide = articleFigureEntries(article).find(
    (entry) => (entry.asset.width ?? 0) >= 1000 && (entry.asset.height ?? 0) >= 500,
  );
  if (!wide) return undefined;
  const alt =
    (typeof wide.block.alt === "string" && wide.block.alt.trim()) ||
    (typeof wide.block.caption === "string" && wide.block.caption.trim()) ||
    article.title;
  return {
    url: wide.url,
    alt,
    width: wide.asset.width,
    height: wide.asset.height,
  };
}


/**
 * The number an article section's heading shows, handed to CSS as a custom
 * property. A CSS counter cannot do it: each section is content-visibility:
 * auto, and that containment restarts counters inside every section.
 */
export function sectionNumberStyle(number: number | undefined): CSSProperties | undefined {
  return number ? ({ "--rd-n": `"${toPersianDigits(number)}"` } as CSSProperties) : undefined;
}

function ProfileLine({ profile, prefix }: { profile: PublicProfileReference; prefix: string }) {
  return (
    <span>
      {prefix}{" "}
      <Link href={`/authors/${profile.slug}`}>{profile.displayName}</Link>
      {profile.roleTitle ? ` · ${profile.roleTitle}` : ""}
    </span>
  );
}

export function PublicSourceList({ sources }: { sources: PublicSourceReference[] }) {
  if (sources.length === 0) return null;
  return (
    <section className="sources-box" aria-labelledby="sources-title">
      <div><span>منابع و اعتبارسنجی</span><h2 id="sources-title">منابع این مطلب</h2></div>
      <ol>
        {sources.map((link, index) => {
          const href = link.source.deepUrl ?? link.source.canonicalUrl;
          return (
            <li key={`${href}-${index}`}>
              <a href={href} target="_blank" rel="noreferrer">
                <strong>{link.source.title}</strong>
                <span>
                  {link.source.publisher}
                  {formatPublicDate(link.source.checkedAt) ? ` · بررسی ${formatPublicDate(link.source.checkedAt)}` : ""}
                  {link.locator ? ` · ${link.locator}` : ""}
                </span>
              </a>
              {/* claim and attributionText are provenance notes for reviewers ("not independently
                  verified", "publisher — title"); readers see them as machine-written (owner,
                  2026-10-24). Attribution stays only where a licence requires it. */}
              {link.source.licenseName && link.source.attributionText && <p>{link.source.attributionText}</p>}
              {link.source.licenseName && (
                <p>
                  مجوز: {link.source.licenseUrl
                    ? <a href={link.source.licenseUrl} target="_blank" rel="noreferrer">{link.source.licenseName}</a>
                    : link.source.licenseName}
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function blockWordCount(blocks: PublicContentBlock[]) {
  let words = 0;
  for (const block of blocks) {
    if (typeof block.text === "string") words += block.text.trim().split(/\s+/).filter(Boolean).length;
    if (Array.isArray(block.rows)) {
      for (const row of block.rows) {
        if (Array.isArray(row)) {
          for (const cell of row) words += String(cell).trim().split(/\s+/).filter(Boolean).length;
        }
      }
    }
  }
  return words;
}

export function PublicArticleView({
  article,
  related = [],
}: {
  article: PublicArticleRecord;
  related?: RelatedPublicItem[];
}) {
  const path = publicArticlePath(article);
  const lessonNote = isLessonNote(article);
  const collectionName = article.contentType === "GUIDE" ? "راهنماها" : lessonNote ? LESSON_NOTES_LABEL : "مقاله‌ها";
  const collectionPath = article.contentType === "GUIDE" ? "/guides" : lessonNote ? LESSON_NOTES_PATH : "/articles";
  const split = splitPublicContentBlocks(Array.isArray(article.contentBlocks) ? article.contentBlocks : []);
  const intro = split.intro;
  const sections = groupFaqSections(split.sections);
  // The first question block takes the #faq anchor the FAQPage data points at.
  const faqSectionId = sections.find((section) => section.faq?.length)?.id;
  const anchorOf = (section: { id: string }) => (section.id === faqSectionId ? "faq" : section.id);
  // Main (level 2) sections are numbered in the markup; see sectionNumberStyle.
  const mainSectionNumbers = new Map(sections.filter((section) => section.level <= 2).map((section, index) => [section.id, index + 1]));
  const publishedAt = formatPublicDate(article.publishedAt);
  const reviewedAt = formatPublicDate(article.reviewedAt ?? article.sourceValidatedAt ?? article.updatedAt);
  const reviewDueAt = formatPublicDate(article.reviewDueAt);
  const genuineModifiedTime = articleModifiedTime(article.publishedAt, article.reviewedAt);
  const wordCount = blockWordCount(Array.isArray(article.contentBlocks) ? article.contentBlocks : []);
  const matchedSubjects = article.subjectCodes.flatMap((code) => {
    const found = findSubject(code);
    return found ? [found] : [];
  });
  const articleSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${absoluteUrl(path)}#article`,
    url: absoluteUrl(path),
    headline: article.title,
    description: article.seoDescription ?? article.summary,
    inLanguage: "fa-IR",
    isAccessibleForFree: true,
    articleSection: collectionName,
    isPartOf: { "@id": `${absoluteUrl(collectionPath)}#webpage` },
    ...(wordCount > 0 ? { wordCount } : {}),
    ...(matchedSubjects.length > 0
      ? {
          about: matchedSubjects.map((subject) => ({
            "@type": "DefinedTerm",
            "@id": `${absoluteUrl(`/subjects/${subject.slug}`)}#term`,
            name: subject.title,
            url: absoluteUrl(`/subjects/${subject.slug}`),
          })),
        }
      : {}),
    mainEntityOfPage: { "@id": `${absoluteUrl(path)}#webpage` },
    publisher: { "@id": absoluteUrl("/#organization") },
  };
  // Google's Article guidelines recommend an image: the article's own first figure, when it has one.
  const ownImages = articleImages(article);
  if (ownImages.length > 0) articleSchema.image = ownImages;
  const webPageSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${absoluteUrl(path)}#webpage`,
    url: absoluteUrl(path),
    name: article.title,
    mainEntity: { "@id": `${absoluteUrl(path)}#article` },
    isPartOf: { "@id": absoluteUrl("/#website") },
    breadcrumb: { "@id": `${absoluteUrl(path)}#breadcrumb` },
    inLanguage: "fa-IR",
    ...(article.publishedAt ? { datePublished: article.publishedAt } : {}),
    ...(genuineModifiedTime ? { dateModified: genuineModifiedTime } : {}),
  };
  if (article.publishedAt) articleSchema.datePublished = article.publishedAt;
  if (genuineModifiedTime) articleSchema.dateModified = genuineModifiedTime;
  articleSchema.author = article.authorProfile
    ? personReference(article.authorProfile)
    : { "@id": absoluteUrl("/#organization") };
  if (article.reviewerProfile) webPageSchema.reviewedBy = personReference(article.reviewerProfile);
  if (article.sources.length > 0) {
    articleSchema.citation = article.sources.map((link) => link.source.deepUrl ?? link.source.canonicalUrl);
  }
  if (article.taxonomyTags.length > 0) articleSchema.keywords = article.taxonomyTags.join(", ");

  const breadcrumbItems = [
    { name: "خانه", href: "/" },
    { name: collectionName, href: collectionPath },
    { name: article.title },
  ];
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "@id": `${absoluteUrl(path)}#breadcrumb`,
    itemListElement: breadcrumbItems.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.href ?? path),
    })),
  };

  const faqSchema = faqPageSchema(Array.isArray(article.contentBlocks) ? article.contentBlocks : [], absoluteUrl(path));

  const leadSubject = article.subjectCodes.map((code) => findSubject(code)).find(Boolean);
  const tone = leadSubject ? SUBJECT_TONE[leadSubject.slug] ?? "blue" : article.contentType === "GUIDE" ? "teal" : "blue";

  return (
    <main className="rd-page">
      <ReadingProgress />
      <StructuredData data={faqSchema ? [articleSchema, webPageSchema, breadcrumbSchema, faqSchema] : [articleSchema, webPageSchema, breadcrumbSchema]} />
      <ReadingHero
        tone={tone}
        crumbs={breadcrumbItems}
        chips={[
          contentTypeLabel(article.contentType),
          ...article.taxonomyDegrees.map((degree) => degreeLabel(degree)),
          ...(article.validForYear ? [`ویژهٔ ${toPersianDigits(article.validForYear)}`] : []),
        ]}
        title={article.title}
        deck={article.summary}
        meta={[
          ...(reviewedAt ? [<span key="reviewed"><Glyph name="shield" />آخرین بررسی <b>{reviewedAt}</b></span>] : []),
          ...(publishedAt ? [<span key="published"><Glyph name="calendar" />انتشار <b>{publishedAt}</b></span>] : []),
          ...(article.sources.length > 0 ? [<span key="sources"><Glyph name="list" /><b>{toPersianDigits(article.sources.length)}</b> منبع</span>] : []),
        ]}
        art={leadSubject ? <SubjectGlyph slug={leadSubject.slug} /> : <Glyph name={article.contentType === "GUIDE" ? "compass" : "book"} />}
      />

      <div className="rd-wrap rd-layout">
        <article className="rd-main">
          {article.quickAnswer && (
            <aside className="answer-first" aria-labelledby="quick-answer-title">
              <strong id="quick-answer-title">پاسخ سریع</strong>
              <p><RichText text={article.quickAnswer} /></p>
            </aside>
          )}

          {reviewDueAt && (
            <aside className="official-disclaimer">
              <strong>تاریخ‌ها را با اطلاعیهٔ سنجش چک کن</strong>
              <p>دفترچه و اطلاعیه‌های تازهٔ سازمان سنجش ملاک نهایی است؛ این صفحه را هم با هر اطلاعیه به‌روز می‌کنیم.</p>
            </aside>
          )}

          {article.contentBlocks.length > 0 ? (
            <div className="editorial-body">
              {intro.length > 0 && <ContentBlocks blocks={intro} assets={article.assets ?? []} eagerFirstFigure />}
              {sections.map((section) => section.faq && section.faq.length > 0 ? (
                // id="faq" matches the FAQPage data's @id (#faq); each answer has its own anchor.
                <section id={anchorOf(section)} key={section.id} className="editorial-faq" style={sectionNumberStyle(mainSectionNumbers.get(section.id))}>
                  <ContentBlocks blocks={section.blocks} assets={article.assets ?? []} />
                  {section.faq.map((item, index) => (
                    <div key={item.id} id={`${anchorOf(section)}-${index + 1}`}>
                      <ContentBlocks blocks={item.blocks} assets={article.assets ?? []} />
                    </div>
                  ))}
                </section>
              ) : (
                <section id={section.id} key={section.id} style={sectionNumberStyle(mainSectionNumbers.get(section.id))}>
                  <ContentBlocks blocks={section.blocks} assets={article.assets ?? []} />
                </section>
              ))}
            </div>
          ) : (
            <EmptyState title="متن کامل هنوز در دسترس نیست" description="این صفحه فقط اطلاعات انتشارِ تأییدشده را نمایش می‌دهد." />
          )}

          {article.authorProfile || article.reviewerProfile ? (
            // One writer, no "reviewer" line: a writer/reviewer pair reads as "a machine wrote
            // it, a person checked it" (owner, 2026-10-24).
            <section className="rd-author" aria-label="نویسنده">
              {(article.authorProfile ?? article.reviewerProfile)?.displayName === OWNER_NAME ? (
                <OwnerPhoto />
              ) : (
                <span className="rd-author-mark" aria-hidden="true">{(article.authorProfile ?? article.reviewerProfile)?.displayName.slice(0, 1) ?? "م"}</span>
              )}
              <div>
                <strong>
                  <ProfileLine profile={(article.authorProfile ?? article.reviewerProfile)!} prefix="نوشتهٔ" />
                </strong>
              </div>
            </section>
          ) : (
            <OwnerByline />
          )}

          <PublicSourceList sources={article.sources ?? []} />
          <RelatedContentGrid items={related} description="پیوندهای تأییدشده بر اساس درس، مبحث و پروندهٔ همین محتوا." />
          <NextSteps
            lead="خواندن کافی نیست؛ از همین‌جا مطالعه را شروع کن."
            steps={readingNextSteps(leadSubject ? { slug: leadSubject.slug, shortTitle: leadSubject.shortTitle } : undefined)}
          />
        </article>

        <aside className="rd-aside" aria-label="راهنمای صفحه">
          {sections.length > 0 && (
            <div className="rd-toc">
              <strong>در این صفحه</strong>
              <nav aria-label="فهرست مطالب">
                {sections.filter((section) => section.level <= 2).map((section) => <a key={section.id} href={`#${anchorOf(section)}`}><RichText text={section.title} /></a>)}
              </nav>
            </div>
          )}
          <div className="rd-side-cta">
            <strong>کانال رسمی کنکور کامپیوتر</strong>
            <p>خبرها، آموزش‌ها و اصلاحیه‌های مطالب را از منبع رسمی دنبال کنید.</p>
            <a href="https://t.me/kunkurcomputer" target="_blank" rel="noreferrer">عضویت در @kunkurcomputer</a>
            <Link href="/free-videos">ویدیوی رایگان هر درس</Link>
          </div>
        </aside>
      </div>
    </main>
  );
}

export function DefinitionList({ children }: { children: ReactNode }) {
  return <dl className="surface-card">{children}</dl>;
}
