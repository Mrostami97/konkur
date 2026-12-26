import type { Metadata } from "next";
import Link from "next/link";
import { RichText } from "../../components/ContentBlocks";
import type { PublicArticleRecord } from "../../components/PublicContent";
import { StructuredData } from "../../components/StructuredData";
import { Glyph } from "../../components/SubjectIcon";
import { EmptyState } from "../../components/ui";
import { subjects } from "../../content/editorial";
import { PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "../../lib/api";
import { toPersianDigits } from "../../lib/format";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { isLessonNote, LESSON_NOTE_TAGS, LESSON_NOTES_LABEL, LESSON_NOTES_PATH, readingMinutes } from "../../lib/lesson-notes";
import { absoluteUrl, pageMetadata } from "../../lib/seo";
import { effectiveArticleSubjectCodes } from "../../lib/topic-hub";
import "../articles/articles.css";
import { NotesExplorer } from "./NotesExplorer";
import "./lesson-notes.css";

// Cached like the article pages: rendered once, served from cache for a minute, and dropped at
// once by /internal/revalidate after an edit or a deploy. Rendering this page on every request
// made it slow under crawler bursts (2026-10-29).
export const revalidate = 300;

const LESSON_NOTES_TITLE = "درس‌نامه‌های رایگان کنکور ارشد کامپیوتر ۱۴۰۶ (درس‌به‌درس)";
const LESSON_NOTES_DESCRIPTION =
  "درس‌نامه‌های رایگان کنکور ارشد و دکتری کامپیوتر ۱۴۰۶ (ساختمان داده، الگوریتم، نظریه زبان‌ها و سیستم‌عامل) با مثال و تست کنکور؛ اول رایگان بخوان، بعد کم‌هزینه.";

const LESSON_NOTES_FAQS = [
  {
    question: "درس‌نامه‌های کنکور ارشد کامپیوتر این صفحه شامل چه درس‌هایی هستند؟",
    answer:
      "درس‌نامه‌ها به‌صورت مبحث‌به‌مبحث و منطبق بر سرفصل رسمی ۱۴۰۶ (مجموعه ۱۲۷۷) برای دروس هسته‌ای مثل داده‌ساختارها و الگوریتم‌ها، نظریهٔ زبان‌ها و ماشین‌ها، سیستم‌های عامل، مدار منطقی، معماری و هوش مصنوعی همراه با مثال و تست کنکور منتشر می‌شوند.",
  },
  {
    question: "آیا مطالعهٔ همهٔ درس‌نامه‌ها و حل مثال‌ها رایگان و بدون ثبت‌نام است؟",
    answer:
      "بله؛ تمام درس‌نامه‌های این صفحه کاملاً رایگان و بدون نیاز به ثبت‌نام قابل مطالعه‌اند. سیاست کنکور کامپیوتر این است که اول رایگان بخوانی و امتحان کنی و تنها در صورت رضایت با حداقل هزینه تک‌درس یا جزوهٔ کامل را از /products تهیه کنی.",
  },
  {
    question: "بعد از خواندن هر درس‌نامه چطور تست‌های کنکور همان مبحث را بزنم؟",
    answer:
      "در پایان هر درس‌نامه لینک مستقیم به مبحث متناظر در بانک تست ۸٬۱۲۳ سؤالی (/questions/subjects) و نقشهٔ ۱۳۷ مبحث پرتکرار (/topics) قرار دارد تا بلافاصله تست‌های واقعی سال‌های قبل را با پاسخ تشریحی حل کنی.",
  },
  {
    question: "تفاوت درس‌نامه‌های متنی با دوره‌های ویدیویی و جزوه‌های کامل چیست؟",
    answer:
      "درس‌نامه‌های متنی برای مرور سریع، رفع اشکال مفهومی و یادگیری رایگان مبحثی عالی‌اند؛ دوره‌های ویدیویی (/courses) و جزوه‌های کامل (/resources) پوشش ۱۰۰٪ فصل‌به‌فصل، حل تشریحی کامل تست‌های ۱۳۸۶ تا ۱۴۰۵ و مسیر منظم تا روز آزمون را ارائه می‌دهند.",
  },
] as const;

export const metadata: Metadata = pageMetadata({
  title: LESSON_NOTES_TITLE,
  description: LESSON_NOTES_DESCRIPTION,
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

  const notesFaqSchema = faqSchemaFromPairs([...LESSON_NOTES_FAQS], absoluteUrl(LESSON_NOTES_PATH));
  const listSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${absoluteUrl(LESSON_NOTES_PATH)}#webpage`,
    name: LESSON_NOTES_TITLE,
    description: LESSON_NOTES_DESCRIPTION,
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
            یک مبحث را جست‌وجو کن یا از فهرست درس‌ها شروع کن. کنار هر درس‌نامه، زمان تقریبی مطالعه را می‌بینی.
          </p>
          {notes.length > 0 && <p className="al-total">{toPersianDigits(notes.length)} درس‌نامه در {toPersianDigits(shelves.length)} گروه</p>}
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

        {shelves.length > 0 && <NotesExplorer shelves={shelves.map((shelf) => ({
          slug: shelf.slug,
          title: shelf.title,
          notes: shelf.notes.map((note, index) => ({
            slug: note.slug,
            title: note.title,
            keywords: [note.summary, ...note.topics].join(" "),
            minutes: note.minutes,
            card: (
              <Link href={`/articles/${note.slug}`} className="al-card ln-card" prefetch={false}>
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
            ),
          })),
        }))} />}

        <section className="ln-subject" aria-labelledby="ln-companions-title">
          <header className="ln-subject-head">
            <span className="ln-subject-icon"><Glyph name="book" /></span>
            <div>
              <h2 id="ln-companions-title">جزوه‌های کامل و بانک تست همراه درس‌نامه‌ها</h2>
              <p>اول درس‌نامه‌ها و نمونه‌ها را رایگان بخوان، بعد در صورت رضایت با حداقل هزینه جزوه یا دورهٔ کامل را تهیه کن.</p>
            </div>
            <span className="ln-subject-links">
              <Link href="/resources/automata-theory-handouts">جزوهٔ نظریهٔ زبان‌ها و ماشین‌ها</Link>
              <Link href="/resources/operating-systems-handout">جزوهٔ سیستم‌عامل</Link>
              <Link href="/questions/subjects">بانک تست فصل‌به‌فصل همهٔ درس‌ها</Link>
              <Link href="/products">محصولات کنکور کامپیوتر (شروع رایگان)</Link>
            </span>
          </header>
        </section>

        <section className="ln-subject" aria-labelledby="ln-faq-title">
          {notesFaqSchema && <StructuredData data={notesFaqSchema} />}
          <h2 id="ln-faq-title" style={{ marginBottom: "0.75rem" }}>پرسش‌های پرتکرار درس‌نامه‌های کنکور ارشد کامپیوتر ۱۴۰۶</h2>
          <div className="faq-list">
            {LESSON_NOTES_FAQS.map((item) => (
              <details key={item.question} className="faq-item">
                <summary>{item.question}</summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
