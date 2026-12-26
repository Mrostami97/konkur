import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "../../lib/api";
import { ComingSoon } from "../../components/ComingSoon";
import { ExamCatalog, type CatalogExam } from "./ExamCatalog";
import "./exams.css";
import { StructuredData } from "../../components/StructuredData";
import { EmptyState } from "../../components/ui";
import { Glyph, type GlyphName } from "../../components/SubjectIcon";
import { toPersianDigits } from "../../lib/format";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { absoluteUrl, pageMetadata } from "../../lib/seo";

// Cached like the article pages: rendered once, served from cache for a minute, and dropped at
// once by /internal/revalidate after an edit or a deploy. Rendering this page on every request
// made it slow under crawler bursts (2026-10-29).
export const revalidate = 300;

const loadExams = cache(async () => {
  try {
    return await apiGetPublic<CatalogExam[]>("/exams", { revalidate: PUBLIC_PAGE_REVALIDATE });
  } catch {
    return null;
  }
});

const EXAMS_TITLE = "آزمون آزمایشی رایگان کنکور ارشد کامپیوتر ۱۴۰۶ (شبیه‌ساز)";
const EXAMS_DESCRIPTION =
  "آزمون آزمایشی و شبیه‌ساز کنکور ارشد کامپیوتر ۱۴۰۶ با سؤال‌های واقعی سنجش: زمان‌بندی استاندارد، کارنامه و تخمین رتبه؛ اول رایگان امتحان کن، بعد خرید کم‌هزینه.";

const EXAMS_FAQS = [
  {
    question: "سؤالات آزمون آزمایشی کنکور ارشد کامپیوتر این صفحه از کجا می‌آیند؟",
    answer:
      "سؤالات شبیه‌ساز از دفترچه‌های رسمی کنکور ارشد و دکتری مهندسی کامپیوتر سازمان سنجش با کلید نهایی و پاسخ تشریحی استخراج شده‌اند تا سطح دشواری و تیپ تست‌ها دقیقاً منطبق با جلسهٔ واقعی باشد.",
  },
  {
    question: "آیا می‌توانم پیش از خرید، آزمون آزمایشی و بانک تست را رایگان امتحان کنم؟",
    answer:
      "بله؛ در کنکور کامپیوتر اول تست‌های نمونه، آزمون روزانه (/daily)، ۱۶ فیلم آموزشی و ابزارهای تخمین رتبه را کاملاً رایگان امتحان می‌کنی و تنها در صورت رضایت با حداقل هزینه بانک کامل ۸٬۱۲۳ تست یا تک‌درس را از صفحهٔ محصولات (/products) تهیه می‌کنی.",
  },
  {
    question: "چطور درصد آزمون آزمایشی را به رتبهٔ تخمینی کنکور ارشد ۱۴۰۶ تبدیل کنم؟",
    answer:
      "پس از پایان آزمون و دیدن درصد زبان، ریاضیات و بستهٔ تخصصی، اعدادت را در ابزار رایگان تخمین رتبه (/rank-calculator/master-computer-engineering) وارد کن تا با ضرایب ۱-۲-۴ و ۱٬۹۸۲ کارنامهٔ واقعی مقایسه شود.",
  },
  {
    question: "اگر فقط چند فصل را خوانده‌ام، آیا می‌توانم آزمون مبحثی زمان‌دار بسازم؟",
    answer:
      "بله؛ از بخش «ساختن آزمون شخصی» (/questions/build) یا بانک فصل‌به‌فصل (/questions/subjects) می‌توانی دقیقاً از همان فصل‌هایی که خوانده‌ای یک آزمون زمان‌دار بسازی.",
  },
] as const;

export async function generateMetadata(): Promise<Metadata> {
  const exams = await loadExams();
  return pageMetadata({
    title: EXAMS_TITLE,
    description: EXAMS_DESCRIPTION,
    path: "/exams",
    // Until an exam is published this is a "coming soon" page, not one to rank.
    noIndex: exams === null || exams.length === 0,
  });
}

/** What an exam here gives, beyond a list of questions. */
const PROMISES: { icon: GlyphName; title: string; text: string }[] = [
  { icon: "pace", title: "مثل جلسهٔ کنکور", text: "زمان‌دار، با همان ترتیب و همان بخش‌های دفترچه." },
  { icon: "trophy", title: "کارنامهٔ واقعی", text: "درصد کنکوری، تراز و رتبه بین شرکت‌کنندگان." },
  { icon: "hint", title: "تحلیل بعد از آزمون", text: "زمانی که گذاشتی، سؤال‌های آسانِ ازدست‌رفته و راه‌حل هر سؤال." },
];

export default async function ExamsPage() {
  const exams = await loadExams();
  const questions = (exams ?? []).reduce((sum, exam) => sum + (exam.itemCount ?? 0), 0);
  const years = new Set((exams ?? []).map((exam) => exam.simulatesYear).filter(Boolean)).size;
  const examsFaqSchema = faqSchemaFromPairs([...EXAMS_FAQS], absoluteUrl("/exams"));
  const structured = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${absoluteUrl("/exams")}#webpage`,
      name: EXAMS_TITLE,
      description: EXAMS_DESCRIPTION,
      url: absoluteUrl("/exams"),
      inLanguage: "fa-IR",
      isPartOf: { "@id": absoluteUrl("/#website") },
      ...(exams && exams.length > 0
        ? {
            mainEntity: {
              "@type": "ItemList",
              name: "آزمون‌های آزمایشی و شبیه‌ساز کنکور کامپیوتر",
              numberOfItems: exams.length,
              itemListElement: exams.map((exam, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: exam.title,
                url: absoluteUrl(`/exams#${exam.id}`),
              })),
            },
          }
        : {}),
    },
    ...(examsFaqSchema ? [examsFaqSchema] : []),
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "خانه", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "آزمون و شبیه‌ساز", item: absoluteUrl("/exams") },
      ],
    },
  ];

  return (
    <main className="pg">
      <StructuredData data={structured} />
      <div className="pg-hero-wrap">
        <div className="pg-shell pg-hero">
          <p className="pg-eyebrow">سنجش آمادگی</p>
          <h1>آزمون آزمایشی و شبیه‌ساز کنکور کامپیوتر</h1>
          <p className="pg-lede">با سؤال‌های واقعی کنکور و در زمان استاندارد آزمون بده؛ بعد ببین کجا ایستاده‌ای و قدم بعدی‌ات چیست.</p>
          <p><Link className="text-link" href="/guides/booklets-and-answer-keys">دفترچه و کلید کنکور کامپیوتر سال‌های قبل</Link></p>
          {exams && exams.length > 0 && (
            <dl className="xc-hero-stats">
              <div><dt>آزمون</dt><dd className="tnum">{toPersianDigits(exams.length)}</dd></div>
              {questions > 0 && <div><dt>سؤال کنکور</dt><dd className="tnum">{toPersianDigits(questions)}</dd></div>}
              {years > 0 && <div><dt>سال کنکور</dt><dd className="tnum">{toPersianDigits(years)}</dd></div>}
            </dl>
          )}
        </div>
      </div>

      {exams && exams.length > 0 && (
        <div className="pg-shell">
          <ul className="xc-promise">
            {PROMISES.map((item) => (
              <li key={item.title}>
                <span className="xc-promise-icon" aria-hidden="true"><Glyph name={item.icon} /></span>
                <div><strong>{item.title}</strong><p>{item.text}</p></div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <section className="pg-shell pg-sec">
        {!exams ? (
          <EmptyState
            title="فهرست آزمون‌ها در دسترس نیست"
            description="اتصال به سرویس آزمون برقرار نشد؛ بعداً دوباره امتحان کن."
          />
        ) : exams.length === 0 ? (
          <ComingSoon
            icon="target"
            title="آزمون‌های آزمایشی به‌زودی"
            text="آزمون‌های زمان‌دار با کارنامه، درصد کنکوری و رتبه بین شرکت‌کنندگان در حال آماده‌سازی است. بعد از انتشار، از همین صفحه و از پنل خودت شرکت می‌کنی."
            alternatives={[
              { href: "/guides/exam-time-management", label: "مدیریت زمان سر جلسه" },
              { href: "/subjects", label: "نقشهٔ درس‌ها" },
            ]}
          />
        ) : (
          <ExamCatalog exams={exams} />
        )}
      </section>

      {exams && exams.length > 0 && (
        <section className="pg-shell xc-own-wrap">
          <div className="xc-own">
          <div>
            <h2>آزمون خودت را بساز</h2>
            <p>هنوز همهٔ درس‌ها را نخوانده‌ای؟ از همان فصل‌هایی که خوانده‌ای، با تست‌های کنکور، یک آزمون زمان‌دار بساز.</p>
          </div>
          <div className="xc-own-actions">
            <Link className="button button-primary" href="/questions/build">ساختن آزمون شخصی</Link>
            <Link className="button button-secondary" href="/questions/subjects">بانک تست، فصل‌به‌فصل</Link>
          </div>
          </div>
        </section>
      )}

      <section className="pg-shell pg-sec" aria-labelledby="exams-method-title">
        <div className="section-heading">
          <div>
            <h2 id="exams-method-title">چطور از هر آزمون آزمایشی بیشترین رشد درصد را بگیری؟</h2>
            <p>ارزش واقعی شبیه‌ساز کنکور در تحلیل همان روز پس از آزمون و تبدیل خطاها به تمرین مبحثی است.</p>
          </div>
        </div>
        <div className="article-grid">
          <article className="article-card">
            <span className="article-meta">۱ · شرایط واقعی دفترچه</span>
            <h3>زمان‌بندی دقیق و رعایت نمرهٔ منفی</h3>
            <p>
              آزمون را یک‌تکه و بدون توقف با زمان استاندارد دفترچه حل کن؛ سؤال‌های وقت‌گیر را علامت بزن تا در دور دوم برگردی و عادت حدس زدن بدون پشتوانه را پیش از کنکور ۱۴۰۶ کنترل کنی.
            </p>
            <Link className="text-link" href="/guides/exam-time-management">راهنمای مدیریت زمان سر جلسه ←</Link>
          </article>
          <article className="article-card">
            <span className="article-meta">۲ · تفکیک سه دسته خطا</span>
            <h3>تبدیل کارنامه به تمرین مبحثی</h3>
            <p>
              غلط‌ها و نزده‌ها را به سه سبد «نخوانده»، «بی‌دقتی محاسباتی» و «کمبود زمان» تقسیم کن و همان هفته تست‌های پرتکرار مباحث ضعیف‌تر را از بانک سؤال فصل‌به‌فصل مرور کن.
            </p>
            <Link className="text-link" href="/budget">بودجه‌بندی هوشمند دروس ←</Link>
          </article>
          <article className="article-card">
            <span className="article-meta">۳ · مقایسه با سال‌های قبل</span>
            <h3>تبدیل درصدها به بازهٔ رتبه</h3>
            <p>
              درصد زبان، ریاضیات و دروس تخصصی را وارد کن تا میانگینت را با ضرایب ۱۴۰۶ ببینی. برای تخمین رتبه هم می‌توانی نتیجه‌ات را با کارنامه‌های سال‌های قبل مقایسه کنی.
            </p>
            <Link className="text-link" href="/rank-calculator/master-computer-engineering">تخمین رتبه از روی درصدها ←</Link>
          </article>
        </div>
      </section>

      <section className="pg-shell pg-sec" aria-labelledby="exams-faq-title">
        <div className="section-heading">
          <div>
            <h2 id="exams-faq-title">پرسش‌های متداول آزمون آزمایشی و شبیه‌ساز کنکور ارشد کامپیوتر</h2>
            <p>
              اول آزمون‌ها و تست‌های نمونه را کاملاً رایگان امتحان کن و در صورت رضایت با حداقل هزینه بانک کامل ۸٬۱۲۳ تست یا تک‌درس را از{" "}
              <Link className="text-link" href="/products">محصولات کنکور کامپیوتر</Link> تهیه کن.
            </p>
          </div>
        </div>
        <div className="faq-list">
          {EXAMS_FAQS.map((item) => (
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
