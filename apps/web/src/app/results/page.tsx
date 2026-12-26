import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ComingSoon } from "../../components/ComingSoon";
import { StructuredData } from "../../components/StructuredData";
import { Glyph } from "../../components/SubjectIcon";
import { subjects } from "../../content/editorial";
import { API_URL, PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "../../lib/api";
import { toPersianDigits } from "../../lib/format";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { absoluteUrl, pageMetadata } from "../../lib/seo";
import { TELEGRAM_URL } from "../../lib/site-nav";
import "../home.css";
import "../landing.css";

interface Achievement {
  id: string;
  displayName: string;
  examYear: number;
  degree: "MASTER" | "PHD";
  field: string;
  rank: number;
  rankLabel: string | null;
  acceptedUniversity: string | null;
  acceptedProgram: string | null;
  quote: string | null;
  subjectSlugs: string[];
  videoUrl: string | null;
  sourceUrl: string | null;
  photoPath: string | null;
  course: { slug: string; title: string } | null;
}

interface Summary {
  total: number;
  under10: number;
  under100: number;
  under1000: number;
  bestRank: number | null;
  years: { examYear: number; count: number; bestRank: number }[];
}

type SearchParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

const load = cache(async <T,>(path: string): Promise<T | null> => {
  try {
    return await apiGetPublic<T>(path, { revalidate: PUBLIC_PAGE_REVALIDATE });
  } catch {
    return null;
  }
});

export async function generateMetadata({ searchParams: pendingSearchParams }: { searchParams: Promise<SearchParams> }): Promise<Metadata> {
  const searchParams = await pendingSearchParams;
  const summary = await load<Summary>("/achievements/summary");
  const filtered = Boolean(first(searchParams.year) || first(searchParams.subject));
  return pageMetadata({
    title: "نتایج و رتبه‌های شاگردان کلاس‌های کنکور کامپیوتر",
    description:
      "رتبه‌ها و قبولی‌های شاگردان کلاس‌های کنکور ارشد و دکتری کامپیوتر، به تفکیک سال و درس؛ هر نتیجه با رضایت خود شاگرد منتشر شده است.",
    path: "/results",
    // A filtered view repeats rows of the full list; only the full list is indexed.
    noIndex: filtered || summary === null || summary.total === 0,
  });
}

function degreeLabel(degree: Achievement["degree"]) {
  return degree === "PHD" ? "دکتری" : "ارشد";
}

function filterHref(year: string | undefined, subject: string | undefined) {
  const params = new URLSearchParams();
  if (year) params.set("year", year);
  if (subject) params.set("subject", subject);
  const query = params.toString();
  return query ? `/results?${query}` : "/results";
}

const RESULTS_FAQS = [
  {
    question: "صحت رتبه‌ها و نتایج شاگردان در کنکور کامپیوتر چطور تأیید می‌شود؟",
    answer:
      "تمام نتایج منتشرشده با رضایت مستقیم خود شاگرد و همراه با لینک پست اصلی، کارنامهٔ مستند یا پیام صوتی/ویدیویی (از جمله نمرهٔ A بالای ۹۴٪ دانشجوی دکتری میشیگان‌تک در /evidence#bahmani-michigan-tech) درج می‌شوند.",
  },
  {
    question: "آیا قبل از ثبت‌نام در دوره‌ها می‌توانم کیفیت تدریس را رایگان امتحان کنم؟",
    answer:
      "بله؛ اصل اصلی کنکور کامپیوتر شروع کاملاً رایگان است: اول ۱۶ فیلم رایگان، جلسه‌های نمونهٔ دوره‌ها، تست‌های رایگان و ۳۱۰ دفترچه PDF را امتحان کن و تنها در صورت رضایت با حداقل هزینه تک‌درس یا بانک تست را از /products بخر.",
  },
  {
    question: "آیا آمار بالای صفحه به‌صورت خودکار از رکوردهای ثبت‌شده محاسبه می‌شود؟",
    answer:
      "بله؛ تعداد کل نتایج، رتبه‌های زیر ۱۰۰ و زیر ۱۰۰۰ مستقیماً از رکوردهای دارای رضایت انتشار همین صفحه استخراج می‌شود و هیچ عدد دستی یا تبلیغاتی وارد نمی‌شود.",
  },
  {
    question: "اگر بخواهم کارنامهٔ خودم را با رتبه‌های واقعی ۱۴۰۴ و ۱۴۰۵ مقایسه کنم کجا بروم؟",
    answer:
      "می‌توانی بانک تجمیعی ۱٬۹۸۲ کارنامهٔ واقعی را در /report-cards ببینی و با ابزار رایگان تخمین رتبه ۱۴۰۶ (/rank-calculator/master-computer-engineering) جایگاه تقریبی خودت را حساب کنی.",
  },
] as const;

export default async function ResultsPage({ searchParams: pendingSearchParams }: { searchParams: Promise<SearchParams> }) {
  const searchParams = await pendingSearchParams;
  const [rows, summary] = await Promise.all([
    load<Achievement[]>("/achievements?limit=200"),
    load<Summary>("/achievements/summary"),
  ]);
  const all = rows ?? [];
  const year = first(searchParams.year);
  const subject = first(searchParams.subject);
  // Until a student publishes their own result, the documented results (with
  // the original scorecards) are what this page has to show.
  if (rows !== null && all.length === 0 && !year && !subject) redirect("/evidence");

  const shown = all.filter(
    (row) => (!year || String(row.examYear) === year) && (!subject || row.subjectSlugs.includes(subject)),
  );
  const years = [...new Set(shown.map((row) => row.examYear))].sort((a, b) => b - a);
  const subjectFilters = subjects.filter((item) => all.some((row) => row.subjectSlugs.includes(item.slug)));
  const resultsFaqSchema = faqSchemaFromPairs([...RESULTS_FAQS], absoluteUrl("/results"));
  const structured = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${absoluteUrl("/results")}#webpage`,
      name: "نتایج و رتبه‌های شاگردان کلاس‌های کنکور کامپیوتر",
      description: "رتبه‌ها و قبولی‌های شاگردان کلاس‌های کنکور ارشد و دکتری کامپیوتر، به تفکیک سال و درس؛ هر نتیجه با رضایت خود شاگرد منتشر شده است.",
      url: absoluteUrl("/results"),
      inLanguage: "fa-IR",
      isPartOf: { "@id": absoluteUrl("/#website") },
      ...(all.length > 0
        ? {
            mainEntity: {
              "@type": "ItemList",
              name: "نتایج و رتبه‌های شاگردان کلاس‌های کنکور کامپیوتر",
              numberOfItems: all.length,
              itemListElement: all.slice(0, 50).map((row, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: `${row.displayName} — رتبهٔ ${toPersianDigits(row.rank)} ${degreeLabel(row.degree)} ${row.field} ${toPersianDigits(row.examYear)}`,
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
        { "@type": "ListItem", position: 2, name: "نتایج شاگردان", item: absoluteUrl("/results") },
      ],
    },
    ...(resultsFaqSchema ? [resultsFaqSchema] : []),
  ];

  return (
    <main className="h">
      <StructuredData data={structured} />
      <section className="lp-hero lp-hero-gold">
        <div className="h-wrap">
          <nav className="lp-crumbs" aria-label="مسیر صفحه">
            <Link href="/">خانه</Link>
            <span aria-hidden="true">/</span>
            <span>نتایج شاگردان</span>
          </nav>
          <p className="h-kicker h-kicker-light">
            <Glyph name="trophy" className="lp-kicker-icon" /> نتایج شاگردان
          </p>
          <h1>رتبه‌هایی که از همین کلاس‌ها بیرون آمد</h1>
          <p className="lp-lede">
            هر کارت یک شاگرد واقعی است که خودش رضایت داده نام و نتیجه‌اش اینجا دیده شود. نتایج اول در کانال
            تلگرام منتشر شده‌اند و هر جا پست اصلی‌اش را داریم، کنار کارت لینک شده است.
          </p>
          {summary && summary.total > 0 && (
            <div className="lp-facts">
              {summary.bestRank !== null && <span><b>{toPersianDigits(summary.bestRank)}</b> بهترین رتبه</span>}
              {summary.under10 > 0 && <span><b>{toPersianDigits(summary.under10)}</b> رتبهٔ تک‌رقمی</span>}
              <span><b>{toPersianDigits(summary.under100)}</b> رتبهٔ زیر ۱۰۰</span>
              <span><b>{toPersianDigits(summary.under1000)}</b> رتبهٔ زیر ۱۰۰۰</span>
              <span><b>{toPersianDigits(summary.total)}</b> نتیجهٔ ثبت‌شده</span>
            </div>
          )}
        </div>
      </section>

      <div className="h-wrap lp-body">
        {rows === null ? (
          <div className="lp-empty">
            <h2>فهرست نتایج فعلاً در دسترس نیست</h2>
            <p>چند دقیقهٔ دیگر دوباره سر بزن.</p>
            <a className="h-btn h-btn-primary" href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
              کانال تلگرام ‎@kunkurcomputer
            </a>
          </div>
        ) : all.length === 0 ? (
          <ComingSoon
            icon="trophy"
            title="نتایج شاگردان به‌زودی اینجا منتشر می‌شود"
            text="نتیجهٔ هر شاگرد فقط بعد از رضایت خودش در سایت می‌آید. تا آن زمان، نتایج همراه با تصویر سند اصلی در صفحهٔ مستندات تدریس آمده‌اند."
            alternatives={[
              { href: "/evidence", label: "مستندات تدریس و نتایج" },
              { href: "/about", label: "دربارهٔ محمد رستمی" },
            ]}
          />
        ) : (
          <>
            {(summary?.years.length ?? 0) > 1 && (
              <nav className="lp-filters" aria-label="فیلتر سال">
                <span>سال کنکور:</span>
                <Link href={filterHref(undefined, subject)} className="lp-filter" aria-current={!year ? "page" : undefined}>
                  همهٔ سال‌ها
                </Link>
                {summary!.years.map((item) => (
                  <Link
                    key={item.examYear}
                    href={filterHref(String(item.examYear), subject)}
                    className="lp-filter"
                    aria-current={year === String(item.examYear) ? "page" : undefined}
                  >
                    {toPersianDigits(item.examYear)}
                  </Link>
                ))}
              </nav>
            )}

            {subjectFilters.length > 0 && (
              <nav className="lp-filters" aria-label="فیلتر درس">
                <span>درس:</span>
                <Link href={filterHref(year, undefined)} className="lp-filter" aria-current={!subject ? "page" : undefined}>
                  همهٔ درس‌ها
                </Link>
                {subjectFilters.map((item) => (
                  <Link
                    key={item.slug}
                    href={filterHref(year, item.slug)}
                    className="lp-filter"
                    aria-current={subject === item.slug ? "page" : undefined}
                  >
                    {item.shortTitle}
                  </Link>
                ))}
              </nav>
            )}

            {shown.length === 0 && (
              <div className="lp-empty">
                <h2>با این فیلتر نتیجه‌ای ثبت نشده</h2>
                <p>فیلتر را بردار تا همهٔ نتایج را ببینی.</p>
                <Link href="/results" className="h-btn h-btn-primary">همهٔ نتایج</Link>
              </div>
            )}

            {years.map((examYear) => {
              const inYear = shown.filter((row) => row.examYear === examYear).sort((a, b) => a.rank - b.rank);
              return (
                <section className="lp-year" key={examYear} aria-labelledby={`year-${examYear}`}>
                  <header className="lp-year-head">
                    <h2 id={`year-${examYear}`}>کنکور {toPersianDigits(examYear)}</h2>
                    <span>{toPersianDigits(inYear.length)} نتیجه</span>
                  </header>
                  <div className="lp-results">
                    {inYear.map((row) => (
                      <article className={`lp-result ${row.rank <= 10 ? "lp-rank-top" : ""}`} key={row.id}>
                        <div className="lp-result-photo">
                          {row.photoPath ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={`${API_URL}${row.photoPath}`} alt={row.displayName} width={96} height={96} loading="lazy" />
                          ) : (
                            <span className="lp-result-initial" aria-hidden="true">{row.displayName.trim().slice(0, 1)}</span>
                          )}
                          <span className="lp-result-rank">
                            <small>رتبهٔ</small>
                            <b>{toPersianDigits(row.rank)}</b>
                          </span>
                        </div>
                        <div className="lp-result-body">
                          <h3>{row.displayName}</h3>
                          <p className="lp-result-meta">
                            {degreeLabel(row.degree)} {row.field} · {toPersianDigits(row.examYear)}
                            {row.rankLabel ? ` · ${row.rankLabel}` : ""}
                          </p>
                          {row.acceptedUniversity && (
                            <p className="lp-result-uni">
                              <Glyph name="building" />
                              {row.acceptedUniversity}
                              {row.acceptedProgram ? `، ${row.acceptedProgram}` : ""}
                            </p>
                          )}
                          {row.quote && <blockquote>«{row.quote}»</blockquote>}
                          {(row.course || row.sourceUrl || row.videoUrl) && (
                            <div className="lp-result-links">
                              {row.course && <Link href={`/courses/${row.course.slug}`}>دورهٔ {row.course.title}</Link>}
                              {row.videoUrl && (
                                <a href={row.videoUrl} target="_blank" rel="noopener noreferrer">ویدیوی گفت‌وگو ↗</a>
                              )}
                              {row.sourceUrl && (
                                <a href={row.sourceUrl} target="_blank" rel="noopener noreferrer">پست اصلی ↗</a>
                              )}
                            </div>
                          )}
                        </div>
                      </article>
                    ))}
                  </div>
                </section>
              );
            })}

            <aside className="lp-note">
              <strong>این نتایج چطور منتشر می‌شوند؟</strong>
              <p>
                هر ردیف پس از ثبت رضایت خود شاگرد منتشر می‌شود و او هر زمان بخواهد می‌تواند درخواست حذفش را
                بدهد. آمار بالای صفحه از همین ردیف‌ها حساب می‌شود، نه عددی که دستی نوشته شده باشد. مستندات دیگر
                تدریس و <Link href="/evidence#bahmani-michigan-tech">نظر صوتی دانشجوی دکتری میشیگان‌تک و ویدیوی همایش اپلای</Link> را
                در <Link href="/evidence">صفحهٔ مستندات</Link> ببین؛ همچنین اول ابزارها و جلسه‌های نمونه را رایگان امتحان کن و بعد با حداقل هزینه از{" "}
                <Link href="/products">محصولات کنکور کامپیوتر</Link> استفاده کن.
              </p>
            </aside>

            <section className="lp-group" aria-labelledby="results-faq-title">
              <h2 id="results-faq-title">پرسش‌های پرتکرار دربارهٔ نتایج و مستندات شاگردان</h2>
              <div style={{ display: "grid", gap: "0.75rem" }}>
                {RESULTS_FAQS.map((item) => (
                  <details key={item.question} className="lp-note" open={item === RESULTS_FAQS[0]}>
                    <summary style={{ cursor: "pointer", fontWeight: 700 }}>{item.question}</summary>
                    <p style={{ marginTop: "0.5rem" }}>{item.answer}</p>
                  </details>
                ))}
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
}
