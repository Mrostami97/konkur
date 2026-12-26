import type { ReadingSeries } from "../lib/reading-series";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { ContentBlocks, RichText } from "./ContentBlocks";
import { StructuredData } from "./StructuredData";
import { EmptyState } from "./ui";
import { NextSteps, readingNextSteps } from "./reading/NextSteps";
import { ExamToolsRail } from "./reading/ExamToolsRail";
import { ReadingHero } from "./reading/ReadingHero";
import { ReadingProgress } from "./reading/ReadingProgress";
import { RegistrationNotice, PreviousCalendar, RegistrationCalendarFaq } from "./reading/RegistrationNotice";
import { needsScheduleNotice, oldCalendarBlock, REGISTRATION_1406_FAQS, REGISTRATION_NOTICE, REGISTRATION_SLUG } from "../lib/registration-notice";
import { ReadingTools } from "./reading/ReadingTools";
import { OWNER_NAME, OwnerByline, OwnerPhoto } from "./OwnerByline";
import { Glyph, SUBJECT_TONE, SubjectGlyph } from "./SubjectIcon";
import { findSubject } from "../content/editorial";
import { faqPageSchema, faqSchemaFromPairs, groupFaqSections } from "../lib/faq-schema";
import { absoluteUrl, articleModifiedTime, personReference, type PageShareImage } from "../lib/seo";
import { toPersianDigits } from "../lib/format";
import { isLessonNote, LESSON_NOTES_LABEL, LESSON_NOTES_PATH } from "../lib/lesson-notes";
import {
  accessModeLabel,
  contentTypeLabel,
  degreeLabel,
  formatPublicDate,
  publicArticlePath,
  resourceKindLabel,
  type PublicArticleRecord,
  type PublicAsset,
  type PublicContentBlock,
  type PublicProfileReference,
  type PublicResourceRecord,
  type PublicSourceReference,
  type RelatedPublicItem,
} from "../lib/public-content-meta";

export {
  accessModeLabel,
  contentTypeLabel,
  degreeLabel,
  formatPublicDate,
  publicArticlePath,
  resourceKindLabel,
  type PublicArticleRecord,
  type PublicAsset,
  type PublicContentBlock,
  type PublicProfileReference,
  type PublicResourceRecord,
  type PublicSourceReference,
  type RelatedPublicItem,
};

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
      <EmptyState title={`${label} در حال بارگذاری است`} description="چند لحظه صبر کن." />
    </main>
  );
}

export function PublicServiceError({ label = "محتوا" }: { label?: string }) {
  return (
    <EmptyState
      title={`${label} فعلاً در دسترس نیست`}
      description="اتصال به سرویس محتوا برقرار نشد. کمی بعد دوباره امتحان کن."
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

function hasFigureBlock(blocks: PublicContentBlock[]) {
  return blocks.some((b) => (b.type === "image" || b.type === "chart") && typeof b.media_key === "string");
}

export function PublicArticleView({
  article,
  related = [],
  series,
  fallbackShareImage,
  inferredSubjectCodes,
}: {
  article: PublicArticleRecord;
  related?: RelatedPublicItem[];
  series?: ReadingSeries | null;
  fallbackShareImage?: PageShareImage;
  inferredSubjectCodes?: string[];
}) {
  const path = publicArticlePath(article);
  const updated = needsScheduleNotice(article);
  const calendar = updated && article.slug === REGISTRATION_SLUG;
  const description = calendar ? REGISTRATION_NOTICE.description : article.seoDescription ?? article.summary;
  const lessonNote = isLessonNote(article);
  const collectionName = article.contentType === "GUIDE" ? "راهنماها" : lessonNote ? LESSON_NOTES_LABEL : "مقاله‌ها";
  const collectionPath = article.contentType === "GUIDE" ? "/guides" : lessonNote ? LESSON_NOTES_PATH : "/articles";
  const split = splitPublicContentBlocks(Array.isArray(article.contentBlocks) ? article.contentBlocks : []);
  const intro = split.intro;
  const sections = groupFaqSections(split.sections);
  const introHasFigure = hasFigureBlock(intro);
  const firstFigureSectionId = introHasFigure
    ? null
    : sections.find((sec) => hasFigureBlock(sec.blocks) || (sec.faq ?? []).some((item) => hasFigureBlock(item.blocks)))?.id ?? null;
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
  const effectiveSubjectCodes = article.subjectCodes.length > 0 ? article.subjectCodes : (inferredSubjectCodes ?? []);
  const matchedSubjects = effectiveSubjectCodes.flatMap((code) => {
    const found = findSubject(code);
    return found ? [found] : [];
  });
  const articleSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Article",
    "@id": `${absoluteUrl(path)}#article`,
    url: absoluteUrl(path),
    headline: article.title,
    description,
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
  // Google's Article guidelines recommend an image: the article's own first figure,
  // or its mapped bespoke 1200x675 editorial chart when imported without inline figures.
  const ownImages = calendar ? [] : articleImages(article);
  if (ownImages.length > 0) {
    articleSchema.image = ownImages;
  } else if (!calendar && fallbackShareImage) {
    articleSchema.image = [fallbackShareImage.url];
  }
  const primaryShare = calendar ? undefined : articleShareImage(article) ?? fallbackShareImage;
  const webPageSchema: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${absoluteUrl(path)}#webpage`,
    url: absoluteUrl(path),
    name: article.title,
    description,
    mainEntity: { "@id": `${absoluteUrl(path)}#article` },
    isPartOf: { "@id": absoluteUrl("/#website") },
    breadcrumb: { "@id": `${absoluteUrl(path)}#breadcrumb` },
    inLanguage: "fa-IR",
    ...(primaryShare
      ? {
          primaryImageOfPage: {
            "@type": "ImageObject",
            url: primaryShare.url,
            ...(primaryShare.width ? { width: primaryShare.width } : {}),
            ...(primaryShare.height ? { height: primaryShare.height } : {}),
          },
        }
      : {}),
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

  // Don't surface old answers about deadlines as current facts in search; on the
  // canonical 1406 calendar page, emit the verified revised-schedule FAQPage instead.
  const faqSchema = calendar
    ? faqSchemaFromPairs([...REGISTRATION_1406_FAQS], absoluteUrl(path))
    : updated
      ? null
      : faqPageSchema(Array.isArray(article.contentBlocks) ? article.contentBlocks : [], absoluteUrl(path));

  function renderBlocks(blocks: PublicArticleRecord["contentBlocks"], eagerFirstFigure = false) {
    if (!updated || !blocks.some(oldCalendarBlock)) {
      return <ContentBlocks blocks={blocks} assets={article.assets ?? []} eagerFirstFigure={eagerFirstFigure} />;
    }
    return blocks.map((block, index) => {
      const rendered = <ContentBlocks key={index} blocks={[block]} assets={article.assets ?? []} />;
      if (!oldCalendarBlock(block)) return rendered;
      return (
        <PreviousCalendar key={index} slug={article.slug} text={block.type === "text" && typeof block.text === "string" ? block.text : undefined}>
          {rendered}
        </PreviousCalendar>
      );
    });
  }

  const leadSubject = effectiveSubjectCodes.map((code) => findSubject(code)).find(Boolean);
  const tone = leadSubject ? SUBJECT_TONE[leadSubject.slug] ?? "blue" : article.contentType === "GUIDE" ? "teal" : "blue";

  const contents = mainSectionNumbers.size > 0 ? (
    <nav aria-label="فهرست مطالب">
      {sections.filter((section) => section.level <= 2).map((section) => <a key={section.id} href={`#${anchorOf(section)}`}><RichText text={section.title} /></a>)}
    </nav>
  ) : null;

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
        deck={calendar ? description : article.summary}
        meta={[
          ...(reviewedAt ? [<span key="reviewed"><Glyph name="shield" />آخرین بررسی <b>{reviewedAt}</b></span>] : []),
          ...(publishedAt ? [<span key="published"><Glyph name="calendar" />انتشار <b>{publishedAt}</b></span>] : []),
          ...(article.sources.length > 0 ? [<span key="sources"><Glyph name="list" /><b>{toPersianDigits(article.sources.length)}</b> منبع</span>] : []),
        ]}
        art={leadSubject ? <SubjectGlyph slug={leadSubject.slug} /> : <Glyph name={article.contentType === "GUIDE" ? "compass" : "book"} />}
      />

      <div className="rd-wrap rd-layout">
        <article className="rd-main">
          <ReadingTools key={path} path={path} title={article.title}>{contents}</ReadingTools>
          {updated && <RegistrationNotice calendar={calendar} />}
          {calendar && <RegistrationCalendarFaq />}
          {article.quickAnswer && !calendar && (
            <aside className="answer-first" aria-labelledby="quick-answer-title">
              <strong id="quick-answer-title">پاسخ سریع</strong>
              <p><RichText text={article.quickAnswer} /></p>
            </aside>
          )}

          {reviewDueAt && !updated && (
            <aside className="official-disclaimer">
              <strong>تاریخ‌ها را با اطلاعیهٔ سنجش تطبیق بده</strong>
              <p>دفترچه و اطلاعیه‌های تازهٔ سازمان سنجش ملاک نهایی است؛ این صفحه را هم با هر اطلاعیه به‌روز می‌کنیم.</p>
            </aside>
          )}

          {series && (
            <nav className="rd-series" aria-label={series.title}>
              <h2>{series.title}</h2>
              <p>{series.hint}</p>
              <ul>
                {series.links.map(({ href, label, current }) => (
                  <li key={href}>
                    {current ? <span aria-current="page">{label}</span> : <Link href={href} prefetch={false}>{label}</Link>}
                  </li>
                ))}
              </ul>
            </nav>
          )}

          {article.contentBlocks.length > 0 ? (
            <div className="editorial-body">
              {intro.length > 0 && renderBlocks(intro, introHasFigure)}
              {sections.map((section) => section.faq && section.faq.length > 0 ? (
                // id="faq" matches the FAQPage data's @id (#faq); each answer has its own anchor.
                <section id={anchorOf(section)} key={section.id} className="editorial-faq" style={sectionNumberStyle(mainSectionNumbers.get(section.id))}>
                  {renderBlocks(section.blocks, section.id === firstFigureSectionId)}
                  {section.faq.map((item, index) => (
                    <div key={item.id} id={`${anchorOf(section)}-${index + 1}`}>
                      {renderBlocks(item.blocks)}
                    </div>
                  ))}
                </section>
              ) : (
                <section id={section.id} key={section.id} style={sectionNumberStyle(mainSectionNumbers.get(section.id))}>
                  {renderBlocks(section.blocks, section.id === firstFigureSectionId)}
                </section>
              ))}
            </div>
          ) : (
            <EmptyState title="متن کامل هنوز در دسترس نیست" description="این صفحه فقط پس از تأیید نهایی متن کامل، منتشر می‌شود." />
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
          <RelatedContentGrid items={related} description="مطلب‌های مرتبط بر اساس همین درس و مبحث." />
          <NextSteps
            lead="خواندن کافی نیست؛ از همین‌جا مطالعه را شروع کن."
            steps={readingNextSteps(leadSubject ? { slug: leadSubject.slug, shortTitle: leadSubject.shortTitle } : undefined)}
          />
        </article>

        <aside className="rd-aside" aria-label="راهنمای صفحه">
          {contents && (
            <div className="rd-toc">
              <strong>در این صفحه</strong>
              {contents}
            </div>
          )}
          <ExamToolsRail />
          <div className="rd-side-cta">
            <strong>کانال رسمی کنکور کامپیوتر</strong>
            <p>خبرها، آموزش‌ها و اصلاحیه‌های کنکور را از کانال رسمی دنبال کن؛ اول ابزارها و ویدیوها را رایگان امتحان کن و بعد با حداقل هزینه خرید کن.</p>
            <a href="https://t.me/kunkurcomputer" target="_blank" rel="noreferrer">عضویت در @kunkurcomputer</a>
            <Link href="/free-videos">ویدیوی رایگان هر درس</Link>
            <Link href="/products">محصولات (اول رایگان، بعد حداقل هزینه)</Link>
            <Link href="/apply">پایگاه ۱٬۱۳۶ دادهٔ اپلای آمریکا و کانادا</Link>
            <Link href="/evidence#bahmani-michigan-tech">شواهد واقعی و ویس PhD میشیگان‌تک</Link>
          </div>
        </aside>
      </div>
    </main>
  );
}

export function DefinitionList({ children }: { children: ReactNode }) {
  return <dl className="surface-card">{children}</dl>;
}
