import Link from "next/link";
import { editorialDateIso, findSubject, type EditorialPage } from "../content/editorial";
import { absoluteUrl, articleModifiedTime, OWNER_PROFILE_SLUG, personReference, SHARE_IMAGE, type PageShareImage } from "../lib/seo";
import { toPersianDigits } from "../lib/format";
import { StructuredData } from "./StructuredData";
import { RelatedContentGrid, sectionNumberStyle, type RelatedPublicItem } from "./PublicContent";
import { NextSteps, readingNextSteps } from "./reading/NextSteps";
import { ExamToolsRail } from "./reading/ExamToolsRail";
import { ReadingHero } from "./reading/ReadingHero";
import { ReadingProgress } from "./reading/ReadingProgress";
import { RegistrationNotice, PreviousCalendar } from "./reading/RegistrationNotice";
import { priorSchedule, REGISTRATION_SLUG } from "../lib/registration-notice";
import { ReadingTools } from "./reading/ReadingTools";
import { OWNER_NAME, OwnerPhoto } from "./OwnerByline";
import { Glyph, SUBJECT_TONE, SubjectGlyph } from "./SubjectIcon";
import { RichText } from "./ContentBlocks";
import { faqSchemaFromPairs } from "../lib/faq-schema";
import { canonicalHref } from "../lib/merged-pages";

/**
 * The answer-first line. A page without a written quick answer used to fall
 * back to its own deck, so the reader saw the same sentence twice; the first
 * section's key points say something the deck does not.
 */
function quickAnswer(page: EditorialPage) {
  if (page.quickAnswer) return page.quickAnswer;
  const first = page.sections[0];
  if (first?.paragraphs?.[0]) return first.paragraphs[0];
  if (first?.bullets?.length) return `${first.title}: ${first.bullets.join("، ")}.`;
  return page.description;
}

export function EditorialPageView({
  page,
  basePath,
  related = [],
  showOfficialDisclaimer = basePath === "/guides",
  shareImage,
}: {
  page: EditorialPage;
  basePath: "/articles" | "/guides";
  related?: RelatedPublicItem[];
  showOfficialDisclaimer?: boolean;
  shareImage?: PageShareImage;
}) {
  const path = `${basePath}/${page.slug}`;
  const calendar = page.slug === REGISTRATION_SLUG && priorSchedule(page.slug, page.quickAnswer ?? "");
  const resolvedImage = shareImage
    ? {
        "@type": "ImageObject",
        url: shareImage.url.startsWith("http") ? shareImage.url : absoluteUrl(shareImage.url),
        ...(shareImage.width ? { width: shareImage.width } : {}),
        ...(shareImage.height ? { height: shareImage.height } : {}),
      }
    : {
        "@type": "ImageObject",
        url: absoluteUrl(SHARE_IMAGE.url),
        width: SHARE_IMAGE.width,
        height: SHARE_IMAGE.height,
      };
  const relatedSubjects = (page.relatedSubjects ?? []).flatMap((slug) => {
    const subject = findSubject(slug);
    return subject ? [subject] : [];
  });
  const breadcrumbs = [
    { name: "خانه", item: absoluteUrl("/") },
    { name: basePath === "/guides" ? "راهنماها" : "مقاله‌ها", item: absoluteUrl(basePath) },
    { name: page.title, item: absoluteUrl(path) },
  ];
  const lead = relatedSubjects[0];
  const tone = lead ? SUBJECT_TONE[lead.slug] ?? "blue" : basePath === "/guides" ? "teal" : "blue";
  const authorIsOwner = page.author === OWNER_NAME;
  const reviewPending = page.reviewer === "در انتظار بازبینی انسانی";
  const publishedAt = editorialDateIso(page.publishedAt);
  const modifiedAt = reviewPending ? undefined : articleModifiedTime(publishedAt, page.reviewedAtIso ?? editorialDateIso(page.reviewedAt));
  const faq = page.faq ?? [];
  const faqSchema = faqSchemaFromPairs(faq, absoluteUrl(path));
  const wordCount = [
    page.quickAnswer ?? "",
    ...page.sections.flatMap((section) => [
      section.title,
      ...(section.paragraphs ?? []),
      ...(section.bullets ?? []),
      ...(section.table ? [...section.table.headers, ...section.table.rows.flat()] : []),
      section.note ?? "",
    ]),
    ...faq.flatMap((item) => [item.question, item.answer]),
  ].join(" ").trim().split(/\s+/).filter(Boolean).length;

  const contents = page.sections.length > 0 || faq.length > 0 ? (
    <nav aria-label="فهرست مطالب">{page.sections.map((section, index) => <a key={section.title} href={`#section-${index + 1}`}><RichText text={section.title} /></a>)}{faq.length > 0 && <a href="#faq">پرسش‌های رایج</a>}</nav>
  ) : null;

  return (
    <main className="rd-page">
      <ReadingProgress />
      <StructuredData
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Article",
            "@id": `${absoluteUrl(path)}#article`,
            url: absoluteUrl(path),
            headline: page.title,
            description: page.description,
            image: [resolvedImage],
            inLanguage: "fa-IR",
            articleSection: basePath === "/guides" ? "راهنماها" : "مقاله‌ها",
            isPartOf: { "@id": `${absoluteUrl(basePath)}#webpage` },
            ...(wordCount > 0 ? { wordCount } : {}),
            author: authorIsOwner
              ? personReference({ slug: OWNER_PROFILE_SLUG, displayName: OWNER_NAME })
              : { "@type": "Organization", name: page.author, url: absoluteUrl("/") },
            datePublished: publishedAt,
            ...(modifiedAt ? { dateModified: modifiedAt } : {}),
            mainEntityOfPage: { "@id": `${absoluteUrl(path)}#webpage` },
            isAccessibleForFree: true,
            publisher: { "@id": absoluteUrl("/#organization") },
            ...(page.sources.length > 0 ? { citation: page.sources.map((source) => source.url) } : {}),
            about: [
              ...relatedSubjects.map((subject) => ({
                "@type": "DefinedTerm",
                "@id": `${absoluteUrl(`/subjects/${subject.slug}`)}#term`,
                name: subject.title,
                url: absoluteUrl(`/subjects/${subject.slug}`),
              })),
              page.degree,
              page.field,
              "کنکور تحصیلات تکمیلی",
            ],
          },
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            "@id": `${absoluteUrl(path)}#webpage`,
            url: absoluteUrl(path),
            name: page.title,
            description: page.description,
            primaryImageOfPage: resolvedImage,
            mainEntity: { "@id": `${absoluteUrl(path)}#article` },
            isPartOf: { "@id": absoluteUrl("/#website") },
            breadcrumb: { "@id": `${absoluteUrl(path)}#breadcrumb` },
            inLanguage: "fa-IR",
            datePublished: publishedAt,
            ...(modifiedAt ? { dateModified: modifiedAt } : {}),
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            "@id": `${absoluteUrl(path)}#breadcrumb`,
            itemListElement: breadcrumbs.map((item, index) => ({ "@type": "ListItem", position: index + 1, ...item })),
          },
          ...(faqSchema ? [faqSchema] : []),
        ]}
      />

      <ReadingHero
        tone={tone}
        crumbs={breadcrumbs.map((item, index) => ({
          name: item.name,
          href: index === breadcrumbs.length - 1 ? undefined : new URL(item.item).pathname,
        }))}
        chips={[page.category, page.degree, page.field]}
        title={page.title}
        deck={page.description}
        meta={[
          <span key="reviewed"><Glyph name="shield" />{reviewPending ? "تاریخ ثبت" : "آخرین بررسی"} <b>{page.reviewedAt}</b></span>,
          <span key="minutes"><Glyph name="pace" /><b>{toPersianDigits(page.readingMinutes)}</b> دقیقه مطالعه</span>,
          <span key="sources"><Glyph name="list" /><b>{toPersianDigits(page.sources.length)}</b> منبع</span>,
        ]}
        art={lead ? <SubjectGlyph slug={lead.slug} /> : <Glyph name={basePath === "/guides" ? "compass" : "book"} />}
      />

      <div className="rd-wrap rd-layout">
        <article className="rd-main">
          <ReadingTools key={path} path={path} title={page.title}>{contents}</ReadingTools>
          {showOfficialDisclaimer && (
            <aside className="official-disclaimer editorial-disclaimer">
              <strong>اعتبار اطلاعات ۱۴۰۶</strong>
              <p>{reviewPending
                ? "برای نام مجموعه، ضرایب و شرایط ثبت‌نام، آخرین دفترچه و اصلاحیهٔ سازمان سنجش ملاک نهایی است."
                : `این راهنما تا ${page.reviewedAt} به‌روز است؛ برای نام مجموعه، ضرایب و شرایط ثبت‌نام، آخرین دفترچه و اصلاحیهٔ سازمان سنجش ملاک نهایی است.`}</p>
            </aside>
          )}

          {calendar ? <RegistrationNotice calendar /> : <div className="answer-first">
            <strong>پاسخ سریع</strong>
            <p><RichText text={quickAnswer(page)} /></p>
          </div>}

          <div className="editorial-body">
            {page.sections.map((section, index) => (
              calendar && section.table ? (
                <section id={`section-${index + 1}`} key={section.title}>
                  <h2>{section.title}</h2>
                  <PreviousCalendar>
                    {section.table.rows.map((row) => <p key={row[0]}>{row.join(" · ")}</p>)}
                  </PreviousCalendar>
                </section>
              ) : <section id={`section-${index + 1}`} key={section.title} style={sectionNumberStyle(index + 1)}>
                <h2><RichText text={section.title} /></h2>
                {section.image && (
                  <figure className="cb-figure cb-figure-wide">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={section.image.src}
                      alt={section.image.alt}
                      width={section.image.width ?? 1200}
                      height={section.image.height ?? 675}
                      loading={index === 0 ? "eager" : "lazy"}
                      fetchPriority={index === 0 ? "high" : undefined}
                      decoding="async"
                    />
                    {section.image.caption && <figcaption><RichText text={section.image.caption} /></figcaption>}
                  </figure>
                )}
                {section.paragraphs?.map((paragraph) => <p key={paragraph}><RichText text={paragraph} /></p>)}
                {section.bullets && <ul>{section.bullets.map((bullet) => <li key={bullet}><RichText text={bullet} /></li>)}</ul>}
                {section.table && (
                  <div className="responsive-table">
                    <table>
                      <thead>
                        <tr>{section.table.headers.map((header) => <th key={header}><RichText text={header} /></th>)}</tr>
                      </thead>
                      <tbody>
                        {section.table.rows.map((row) => (
                          <tr key={row.join("-")}>{row.map((cell, cellIndex) => <td key={`${cellIndex}-${cell}`}><RichText text={cell} /></td>)}</tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                {section.note && <aside className="editorial-note"><strong>نکتهٔ مهم</strong><p><RichText text={section.note} /></p></aside>}
                {section.links && section.links.length > 0 && (
                  <p className="editorial-links">
                    <span>بیشتر بخوان:</span>
                    {section.links.map((link) => <Link key={link.href} href={canonicalHref(link.href)}>{link.label}</Link>)}
                  </p>
                )}
              </section>
            ))}
            {faq.length > 0 && (
              <section id="faq" className="editorial-faq" style={sectionNumberStyle(page.sections.length + 1)}>
                <h2>پرسش‌های رایج</h2>
                {faq.map((item) => (
                  <div key={item.question}>
                    <h3><RichText text={item.question} /></h3>
                    <p><RichText text={item.answer} /></p>
                  </div>
                ))}
              </section>
            )}
          </div>

          {relatedSubjects.length > 0 && (
            <section className="rd-block" aria-labelledby="guide-subjects-title">
              <div className="rd-block-head">
                <span className="eyebrow">از جدول آزمون تا برنامهٔ مطالعه</span>
                <h2 id="guide-subjects-title">صفحهٔ اختصاصی درس‌های این مسیر</h2>
                <p>وضعیت ۱۴۰۶، سرفصل مرجع، پیش‌نیازها و ترتیب شروع هر درس را جداگانه ببین.</p>
              </div>
              <div className="subject-grid">
                {relatedSubjects.map((subject) => (
                  <Link className="subject-card" href={`/subjects/${subject.slug}`} key={subject.slug}>
                    <div className="subject-monogram"><SubjectGlyph slug={subject.slug} className="rd-mono-glyph" /></div>
                    <div>
                      <span className="subject-status">{subject.status1406}</span>
                      <h3>{subject.title}</h3>
                      <p>{subject.description}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* One writer, no "reviewer" line: a writer/reviewer pair reads as "a machine wrote it,
              a person checked it" (owner, 2026-10-24). */}
          <section className="rd-author" aria-label="نویسنده">
            {authorIsOwner ? <OwnerPhoto /> : <span className="rd-author-mark" aria-hidden="true">ک</span>}
            <div>
              <strong>
                نوشتهٔ {authorIsOwner ? <Link href={`/authors/${OWNER_PROFILE_SLUG}`}>{page.author}</Link> : page.author}
              </strong>
              <p>منابع این مطلب پایین صفحه آمده‌اند.</p>
            </div>
          </section>

          <section className="sources-box" aria-labelledby="sources-title">
            <div><span>منابع و اعتبارسنجی</span><h2 id="sources-title">این مطلب بر چه اساسی نوشته شده؟</h2></div>
            <ol>{page.sources.map((source) => <li key={source.url + source.title}><a href={source.url} target="_blank" rel="noreferrer"><strong>{source.title}</strong><span>{source.publisher}{source.publishedAt ? ` • انتشار ${source.publishedAt}` : ""}{" • بررسی "}{source.checkedAt}</span></a></li>)}</ol>
            <p>اگر دفترچه یا اصلاحیهٔ رسمی جدیدی منتشر شود، تاریخ بازبینی و متن همین صفحه به‌روزرسانی می‌شود.</p>
          </section>

          <RelatedContentGrid
            items={related}
            title="ادامهٔ همین مسیر"
            description="این پیوندها بخشی از مسیر همین راهنما هستند؛ از هر کدام می‌توانی مطالعه را ادامه بدهی."
          />

          <NextSteps
            lead="خواندن کافی نیست؛ از همین‌جا مطالعه را شروع کن."
            steps={readingNextSteps(lead ? { slug: lead.slug, shortTitle: lead.shortTitle } : undefined)}
          />
        </article>

        <aside className="rd-aside" aria-label="راهنمای صفحه">
          <div className="rd-toc">
            <strong>در این صفحه</strong>
            {contents}
          </div>
          <ExamToolsRail />
          <div className="rd-side-cta">
            <strong>خبرها و اصلاحیه‌های کنکور را از دست نده</strong>
            <p>خبرهای رسمی، تحلیل‌ها و اصلاحیه‌ها در کانال رسمی کنکور کامپیوتر منتشر می‌شوند؛ اول ابزارها و نمونه‌ها را رایگان امتحان کن و بعد با حداقل هزینه خرید کن.</p>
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
