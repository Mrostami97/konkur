import { SavedReadings } from "../../components/reading/SavedReadings";
import type { Metadata } from "next";
import {
  formatPublicDate,
  type PublicArticleRecord,
} from "../../lib/public-content-meta";
import { articles as allLegacyArticles } from "../../content/editorial";
import { isMergedArticle, withoutMergedArticles } from "../../lib/merged-pages";

const legacyArticles = withoutMergedArticles(allLegacyArticles);
import { PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "../../lib/api";
import { toPersianDigits } from "../../lib/format";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { absoluteUrl, pageMetadata } from "../../lib/seo";
import { StructuredData } from "../../components/StructuredData";
import { OWNER_NAME } from "../../components/OwnerByline";
import { ArticlesExplorer, type ArticleRow } from "./ArticlesExplorer";
import { shelvesOf } from "./shelves";
import Link from "next/link";
import { isLessonNote, LESSON_NOTES_PATH, readingMinutes } from "../../lib/lesson-notes";
import "./articles.css";

const ARTICLES_HUB_TITLE = "مقاله‌های کنکور ارشد کامپیوتر ۱۴۰۶؛ کارنامه، درصد و منابع";
const ARTICLES_HUB_DESCRIPTION =
  "بیش از ۱۸۰ مقالهٔ تحلیلی کنکور ارشد و دکتری کامپیوتر ۱۴۰۶: تحلیل کارنامهٔ دانشگاه‌ها، پاسخ تشریحی ۱۴۰۵، بودجه‌بندی ۱۷ ساله و آموزش مفهومی دروس رایگان.";

const ARTICLES_HUB_FAQS = [
  {
    question: "کدام مقاله‌های کنکور کامپیوتر بیشترین کمک را به برنامه‌ریزی ۱۴۰۶ می‌کنند؟",
    answer:
      "مقاله‌های تحلیل کنکور ۱۴۰۵ (/articles/exam-1405-analysis)، منابع کنکور ارشد ۱۴۰۶ (/articles/master-computer-references-1406)، مقایسهٔ شریف و تهران و امیرکبیر (/articles/sharif-tehran-amirkabir-comparison) و جدول رتبه قبولی دانشگاه‌ها (/articles/admitted-ranks-by-university) پرتکرارترین نقطهٔ شروع داوطلبان هستند.",
  },
  {
    question: "آیا آمار درصد و رتبه قبولی در مقاله‌ها بر پایهٔ کارنامه‌های واقعی است؟",
    answer:
      "بله؛ تمامی جداول درصد و رتبهٔ قبولی از تحلیل ۱٬۹۸۲ کارنامهٔ واقعی کنکور ارشد کامپیوتر سال‌های ۱۴۰۰ تا ۱۴۰۵ و دفترچهٔ رسمی ۶۸۵ کدرشته‌محل سازمان سنجش استخراج شده‌اند.",
  },
  {
    question: "تفاوت بخش مقاله‌ها با بخش درس‌نامه‌ها و راهنماها چیست؟",
    answer:
      "مقاله‌ها تحلیل‌های داده‌محور (کارنامه، درصد، پاسخ تشریحی و حل تمرین) هستند؛ درس‌نامه‌ها (/lesson-notes) آموزش مبحث‌به‌مبحث دروس، و راهنماها (/guides) نقشه‌های جامع تصمیم‌گیری و مقررات ۱۴۰۶ را پوشش می‌دهند.",
  },
  {
    question: "آیا مطالعهٔ همهٔ مقاله‌ها و پاسخ‌های تشریحی رایگان است؟",
    answer:
      "بله؛ تمامی مقاله‌های تحلیلی، پاسخ‌های تشریحی و ابزارهای سایت بدون ثبت‌نام رایگان‌اند. سیاست ما این است که اول رایگان استفاده و امتحان کنی و تنها در صورت رضایت با حداقل هزینه تک‌درس یا بانک تست را از صفحهٔ محصولات (/products) تهیه کنی.",
  },
] as const;

export async function generateMetadata({ searchParams: pendingSearchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const searchParams = await pendingSearchParams;
  return pageMetadata({
    title: ARTICLES_HUB_TITLE,
    description: ARTICLES_HUB_DESCRIPTION,
    path: "/articles",
    noIndex: Object.keys(searchParams).length > 0,
  });
}

export default async function ArticlesPage() {
  let apiUnavailable = false;
  let published: PublicArticleRecord[] = [];
  try {
    published = (await apiGetPublic<PublicArticleRecord[]>("/articles?view=summary", { revalidate: PUBLIC_PAGE_REVALIDATE })) ?? [];
  } catch {
    apiUnavailable = true;
  }
  // Lesson notes have their own page (/lesson-notes), grouped by subject.
  const lessonNotes = published.filter(isLessonNote).length;
  const apiArticles = published
    .filter((item) => item.contentType !== "GUIDE" && !isLessonNote(item) && !isMergedArticle(item.slug))
    .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
  const publishedSlugs = new Set(published.map((article) => article.slug));
  const legacyOnly = legacyArticles.filter((article) => !publishedSlugs.has(article.slug));

  // Only what a card shows goes to the browser, not each article's body.
  const rows: ArticleRow[] = [
    ...apiArticles.map((article) => ({
      slug: article.slug,
      title: article.title,
      summary: article.summary,
      tags: article.taxonomyTags,
      shelves: shelvesOf(article.taxonomyTags),
      byline: article.authorProfile?.displayName ?? OWNER_NAME,
      date: article.publishedAt ? formatPublicDate(article.publishedAt) : null,
      minutes: article.readingMinutes ?? readingMinutes(article.contentBlocks),
    })),
    ...legacyOnly.map((article) => ({
      slug: article.slug,
      title: article.title,
      summary: article.description,
      tags: [article.category],
      shelves: shelvesOf([article.category]),
      byline: article.degree,
      date: null,
      minutes: article.readingMinutes,
    })),
  ];

  const articlesFaqSchema = faqSchemaFromPairs([...ARTICLES_HUB_FAQS], absoluteUrl("/articles"));
  const structured = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${absoluteUrl("/articles")}#webpage`,
      name: ARTICLES_HUB_TITLE,
      description: ARTICLES_HUB_DESCRIPTION,
      url: absoluteUrl("/articles"),
      inLanguage: "fa-IR",
      isPartOf: { "@id": absoluteUrl("/#website") },
      ...(rows.length > 0
        ? {
            mainEntity: {
              "@type": "ItemList",
              name: "مقاله‌های کنکور کامپیوتر",
              numberOfItems: rows.length,
              itemListElement: rows.slice(0, 50).map((row, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: row.title,
                url: absoluteUrl(`/articles/${row.slug}`),
              })),
            },
          }
        : {}),
    },
    ...(articlesFaqSchema ? [articlesFaqSchema] : []),
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "خانه", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "مقاله‌ها", item: absoluteUrl("/articles") },
      ],
    },
  ];

  return (
    <main className="al">
      <StructuredData data={structured} />
      <header className="al-hero">
        <div className="al-wrap">
          <p className="al-kicker">کتابخانهٔ کنکور کامپیوتر</p>
          <h1>مقاله‌های کنکور کامپیوتر</h1>
          <p className="al-lede">
            از برنامه‌ریزی تا انتخاب رشته، موضوعت را انتخاب کن یا بر اساس زمانی که برای مطالعه داری، مقاله پیدا کن.
          </p>
          {rows.length > 0 && <p className="al-total">{toPersianDigits(rows.length)} مقاله</p>}
        </div>
      </header>

      {apiUnavailable && (
        <div className="al-wrap al-offline">
          <div className="ds-alert ds-alert-warning">
            <span>
              <strong>بخشی از مطالب فعلاً در دسترس نیست.</strong> اکنون مطالب اصلی را می‌بینی؛ چند دقیقهٔ دیگر دوباره سر بزن.
            </span>
          </div>
        </div>
      )}

      <div id="reading-list"><SavedReadings /></div>
      <ArticlesExplorer
        rows={rows}
        notice={lessonNotes > 0 ? (
          <Link href={LESSON_NOTES_PATH} className="al-notes-link">
            <span>
              <strong>دنبال یک مبحث درسی هستی؟</strong> در درس‌نامه‌ها می‌توانی با نام درس یا مبحث جست‌وجو کنی.
            </span>
            <span className="al-notes-cta">{toPersianDigits(lessonNotes)} درس‌نامه ←</span>
          </Link>
        ) : null}
      />

      <section className="al-wrap" aria-labelledby="articles-faq-title" style={{ marginTop: "2rem", marginBottom: "2.5rem" }}>
        <h2 id="articles-faq-title">پرسش‌های پرتکرار کتابخانهٔ مقاله‌های کنکور کامپیوتر ۱۴۰۶</h2>
        <p>
          اول همهٔ مقاله‌ها، پاسخ‌های تشریحی و ابزارهای سایت را کاملاً رایگان استفاده کن و بعد در صورت رضایت با حداقل هزینه تک‌درس یا بانک تست را از{" "}
          <Link className="text-link" href="/products">محصولات کنکور کامپیوتر</Link> تهیه کن.
        </p>
        <div className="faq-list">
          {ARTICLES_HUB_FAQS.map((item) => (
            <details key={item.question} className="faq-item">
              <summary>{item.question}</summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
