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
import { absoluteUrl, pageMetadata } from "../../lib/seo";

// Cached like the article pages: rendered once, served from cache for a minute, and dropped at
// once by /internal/revalidate after an edit or a deploy. Rendering this page on every request
// made it slow under crawler bursts (2026-10-29).
export const revalidate = 60;

const loadExams = cache(async () => {
  try {
    return await apiGetPublic<CatalogExam[]>("/exams", { revalidate: PUBLIC_PAGE_REVALIDATE });
  } catch {
    return null;
  }
});

export async function generateMetadata(): Promise<Metadata> {
  const exams = await loadExams();
  return pageMetadata({
    title: "آزمون آزمایشی و شبیه‌ساز کنکور ارشد کامپیوتر",
    description: "شبیه‌ساز کنکور ارشد کامپیوتر با سؤال‌های واقعی کنکور: آزمون زمان‌دار با ساختار دفترچه، کارنامه با درصد کنکوری، تراز و رتبه بین شرکت‌کنندگان.",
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
  const structured = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${absoluteUrl("/exams")}#webpage`,
      name: "آزمون آزمایشی و شبیه‌ساز کنکور ارشد کامپیوتر",
      description: "شبیه‌ساز کنکور ارشد کامپیوتر با سؤال‌های واقعی کنکور: آزمون زمان‌دار با ساختار دفترچه، کارنامه با درصد کنکوری، تراز و رتبه بین شرکت‌کنندگان.",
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
    </main>
  );
}
