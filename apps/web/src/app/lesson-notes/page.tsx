import type { Metadata } from "next";
import Link from "next/link";
import { RichText } from "../../components/ContentBlocks";
import type { PublicArticleRecord } from "../../components/PublicContent";
import { StructuredData } from "../../components/StructuredData";
import { Glyph, SUBJECT_TONE, SubjectGlyph } from "../../components/SubjectIcon";
import { EmptyState } from "../../components/ui";
import { subjects } from "../../content/editorial";
import { PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "../../lib/api";
import { toPersianDigits } from "../../lib/format";
import { isLessonNote, LESSON_NOTE_TAGS, LESSON_NOTES_LABEL, LESSON_NOTES_PATH, readingMinutes } from "../../lib/lesson-notes";
import { absoluteUrl, pageMetadata } from "../../lib/seo";
import { effectiveArticleSubjectCodes } from "../../lib/topic-hub";
import "../articles/articles.css";
import "./lesson-notes.css";

// Cached like the article pages: rendered once, served from cache for a minute, and dropped at
// once by /internal/revalidate after an edit or a deploy. Rendering this page on every request
// made it slow under crawler bursts (2026-10-29).
export const revalidate = 60;

export const metadata: Metadata = pageMetadata({
  title: "درس‌نامه‌های کنکور ارشد کامپیوتر، درس‌به‌درس",
  description: "درس‌نامه‌های داده‌ساختارها و الگوریتم‌ها، نظریهٔ زبان‌ها و ماشین‌ها و سیستم‌عامل؛ هر مبحث با مثال، تست کنکور و پاسخ تشریحی.",
  path: LESSON_NOTES_PATH,
});

interface NoteCard {
  slug: string;
  title: string;
  summary: string;
  topics: string[];
  minutes: number;
}

interface SubjectShelf {
  slug: string;
  title: string;
  notes: NoteCard[];
}

/**
 * Lesson notes grouped by subject, in the order the subject map lists the
 * subjects. The notes keep their /articles addresses; only the listing moved
 * here, out of the general article library.
 */
export default async function LessonNotesPage() {
  let unavailable = false;
  let published: PublicArticleRecord[] = [];
  try {
    published = (await apiGetPublic<PublicArticleRecord[]>("/articles?view=summary", { revalidate: PUBLIC_PAGE_REVALIDATE })) ?? [];
  } catch {
    unavailable = true;
  }

  const notes = published
    .filter(isLessonNote)
    .sort((a, b) => (a.publishedAt ?? "").localeCompare(b.publishedAt ?? ""));
  const subjectTitles = new Set(subjects.map((subject) => subject.title));
  const card = (article: PublicArticleRecord): NoteCard => ({
    slug: article.slug,
    title: article.title,
    summary: article.summary,
    // The topic words only: not the «درس‌نامه» tag or the subject's own name.
    topics: article.taxonomyTags.filter((tag) => !LESSON_NOTE_TAGS.includes(tag) && !subjectTitles.has(tag)).slice(0, 3),
    minutes: article.readingMinutes ?? readingMinutes(article.contentBlocks),
  });

  const leadSubjectOf = (note: PublicArticleRecord) => effectiveArticleSubjectCodes(note)[0] ?? "";
  const shelves: SubjectShelf[] = subjects
    .map((subject) => ({
      slug: subject.slug,
      title: subject.title,
      notes: notes.filter((note) => leadSubjectOf(note) === subject.slug).map(card),
    }))
    .filter((shelf) => shelf.notes.length > 0);
  const known = new Set(shelves.map((shelf) => shelf.slug));
  const other = notes.filter((note) => !known.has(leadSubjectOf(note))).map(card);
  if (other.length > 0) shelves.push({ slug: "other", title: "درس‌های دیگر", notes: other });

  const listSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${absoluteUrl(LESSON_NOTES_PATH)}#webpage`,
    name: LESSON_NOTES_LABEL,
    description: "درس‌نامه‌های رایگان و موضوعی کنکور ارشد و دکتری کامپیوتر با فرمول‌ها، مثال‌های حل‌شده و تست‌های کنکور به تفکیک هر درس.",
    url: absoluteUrl(LESSON_NOTES_PATH),
    inLanguage: "fa-IR",
    isPartOf: { "@id": absoluteUrl("/#website") },
    mainEntity: {
      "@type": "ItemList",
      name: LESSON_NOTES_LABEL,
      numberOfItems: notes.length,
      itemListElement: notes.map((note, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: note.title,
        url: absoluteUrl(`/articles/${note.slug}`),
      })),
    },
  };

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "خانه", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: LESSON_NOTES_LABEL, item: absoluteUrl(LESSON_NOTES_PATH) },
    ],
  };

  return (
    <main className="al ln">
      <StructuredData data={notes.length > 0 ? [listSchema, breadcrumbSchema] : [breadcrumbSchema]} />
      <header className="al-hero">
        <div className="al-wrap">
          <nav className="ln-crumbs" aria-label="مسیر صفحه">
            <Link href="/">خانه</Link>
            <span aria-hidden>/</span>
            <span>{LESSON_NOTES_LABEL}</span>
          </nav>
          <p className="al-kicker">درس‌به‌درس، مبحث‌به‌مبحث</p>
          <h1>درس‌نامه‌ها</h1>
          <p className="al-lede">
            هر درس‌نامه یک مبحث را از تعریف تا تست کنکور پیش می‌برد: مفهوم، مثال حل‌شده، دام‌های رایج و چند تست واقعی با پاسخ تشریحی.
            درس را انتخاب کن و از اولین مبحث شروع کن.
          </p>
          {shelves.length > 0 && (
            <nav className="ln-jump" aria-label="پرش به درس‌نامه‌های هر درس">
              {shelves.map((shelf) => (
                <a href={`#${shelf.slug}`} key={shelf.slug} data-tone={SUBJECT_TONE[shelf.slug] ?? "teal"}>
                  <SubjectGlyph slug={shelf.slug} />
                  {shelf.title}
                  <span>{toPersianDigits(shelf.notes.length)}</span>
                </a>
              ))}
            </nav>
          )}
        </div>
      </header>

      <div className="al-wrap ln-body">
        {unavailable && (
          <div className="ds-alert ds-alert-warning">
            <span>
              <strong>درس‌نامه‌ها فعلاً در دسترس نیستند.</strong> چند دقیقهٔ دیگر دوباره سر بزن.
            </span>
          </div>
        )}

        {!unavailable && shelves.length === 0 && (
          <EmptyState
            title="هنوز درس‌نامه‌ای اینجا نیست"
            description="تا آن زمان، تست‌های هر مبحث در بانک سؤال در دسترس است."
            action={<Link className="ds-btn ds-btn-primary" href="/questions/subjects">رفتن به بانک سؤال</Link>}
          />
        )}

        {shelves.map((shelf) => (
          <section className="ln-subject" id={shelf.slug} key={shelf.slug} data-tone={SUBJECT_TONE[shelf.slug] ?? "teal"} aria-labelledby={`${shelf.slug}-title`}>
            <header className="ln-subject-head">
              <span className="ln-subject-icon"><SubjectGlyph slug={shelf.slug} /></span>
              <div>
                <h2 id={`${shelf.slug}-title`}>{shelf.title}</h2>
                <p>{toPersianDigits(shelf.notes.length)} درس‌نامه</p>
              </div>
              {shelf.slug !== "other" && (
                <span className="ln-subject-links">
                  <Link href={`/subjects/${shelf.slug}`}>صفحهٔ درس</Link>
                  <Link href={`/questions/subjects/${shelf.slug}`}>تست‌های این درس</Link>
                </span>
              )}
            </header>
            <ol className="ln-list">
              {shelf.notes.map((note, index) => (
                <li key={note.slug}>
                  <Link href={`/articles/${note.slug}`} className="al-card ln-card">
                    <span className="ln-card-step">{toPersianDigits(index + 1)}</span>
                    <h3 className="al-card-title"><RichText text={note.title} /></h3>
                    <p className="al-card-summary"><RichText text={note.summary} /></p>
                    {note.topics.length > 0 && (
                      <ul className="al-card-tags">
                        {note.topics.map((topic) => <li key={topic}>{topic}</li>)}
                      </ul>
                    )}
                    <span className="al-card-meta">
                      <span>خواندن درس‌نامه ←</span>
                      <span className="al-card-time">
                        <Glyph name="pace" />
                        {toPersianDigits(note.minutes)} دقیقه
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        ))}

        <section className="ln-subject" aria-labelledby="ln-companions-title">
          <header className="ln-subject-head">
            <span className="ln-subject-icon"><Glyph name="book" /></span>
            <div>
              <h2 id="ln-companions-title">جزوه‌های کامل و بانک تست همراه درس‌نامه‌ها</h2>
              <p>برای مرور عمیق‌تر هر درس و تمرین فصل‌به‌فصل تست‌های کنکور</p>
            </div>
            <span className="ln-subject-links">
              <Link href="/resources/automata-theory-handouts">جزوهٔ نظریهٔ زبان‌ها و ماشین‌ها</Link>
              <Link href="/resources/operating-systems-handout">جزوهٔ سیستم‌عامل</Link>
              <Link href="/questions/subjects">بانک تست فصل‌به‌فصل همهٔ درس‌ها</Link>
            </span>
          </header>
        </section>
      </div>
    </main>
  );
}
