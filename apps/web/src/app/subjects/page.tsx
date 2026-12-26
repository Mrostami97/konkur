import type { Metadata } from "next";
import Link from "next/link";
import { StructuredData } from "../../components/StructuredData";
import { findSubject, subjects as legacySubjects } from "../../content/editorial";
import { phase11MasterTracks } from "../../content/phase11";
import { PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "../../lib/api";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { toPersianDigits } from "../../lib/format";
import { absoluteUrl, pageMetadata } from "../../lib/seo";
import { SYLLABUS } from "../../lib/syllabus";

const title = "۱۱ درس کنکور ارشد کامپیوتر ۱۴۰۶؛ ضرایب ۱-۲-۴، سرفصل و تست";
const description = "فهرست کامل ۱۱ درس رسمی کنکور ارشد کامپیوتر ۱۴۰۶ (۱۲۷۷)، IT (۱۲۷۶) و علوم کامپیوتر (۱۲۰۹): ضریب ۱-۲-۴، حذف ۵ درس قدیمی، بودجه ۱۷ ساله و بانک تست رایگان.";

const SUBJECTS_1406_QUICK_TABLE: readonly {
  slug: string;
  name: string;
  pack: string;
  weight: string;
  status: string;
}[] = [
  { slug: "english", name: "زبان عمومی و تخصصی انگلیسی", pack: "زبان", weight: "ضریب ۱ (۱۴٫۳٪)", status: "مشترک در ۱۲۷۷ و ۱۲۷۶" },
  { slug: "discrete-math", name: "ریاضیات گسسته", pack: "ریاضیات", weight: "ضریب ۲ (بستهٔ ۲۸٫۶٪)", status: "مشترک؛ هم‌افزا با الگوریتم" },
  { slug: "statistics", name: "آمار و احتمال مهندسی", pack: "ریاضیات", weight: "ضریب ۲", status: "مشترک در ۱۲۷۷، ۱۲۷۶ و ۱۲۰۹" },
  { slug: "linear-algebra", name: "جبر خطی", pack: "ریاضیات", weight: "ضریب ۲", status: "جدید در ۱۴۰۶ (جایگزین ریاضی عمومی)" },
  { slug: "programming-fundamentals", name: "مبانی کامپیوتر و برنامه‌سازی", pack: "تخصصی", weight: "ضریب ۴ (بستهٔ ۵۷٫۱٪)", status: "جدید در ۱۴۰۶ (C/C++ و اشاره‌گر)" },
  { slug: "data-structures-algorithms", name: "داده‌ساختارها و الگوریتم‌ها", pack: "تخصصی", weight: "ضریب ۴", status: "پرتست‌ترین درس ۱۷ ساله" },
  { slug: "operating-systems", name: "سیستم‌های عامل", pack: "تخصصی", weight: "ضریب ۴", status: "مشترک در ۱۲۷۷ و ۱۲۷۶" },
  { slug: "computer-architecture", name: "معماری کامپیوتر", pack: "تخصصی", weight: "ضریب ۴", status: "اصلی در ۱۲۷۷ (کش و پایپ‌لاین)" },
  { slug: "digital-logic", name: "مدارهای منطقی", pack: "تخصصی", weight: "ضریب ۴", status: "کم‌حجم و پربازده در ۱۲۷۷" },
  { slug: "automata", name: "نظریهٔ زبان‌ها و ماشین‌ها", pack: "تخصصی", weight: "ضریب ۴", status: "مشترک در ۱۲۷۷ و ۱۲۰۹" },
  { slug: "artificial-intelligence", name: "هوش مصنوعی", pack: "تخصصی", weight: "ضریب ۴", status: "مشترک در ۱۲۷۷ و ۱۲۷۶" },
];

const SUBJECTS_HUB_FAQS = [
  {
    question: "۱۱ درس رسمی کنکور ارشد مهندسی کامپیوتر ۱۴۰۶ (مجموعه ۱۲۷۷) کدام‌اند؟",
    answer:
      "در سال ۱۴۰۶ مواد امتحانی مجموعهٔ ۱۲۷۷ در سه بسته خلاصه می‌شود: ۱) زبان عمومی و تخصصی انگلیسی (ضریب ۱)، ۲) ریاضیات گسسته، آمار و احتمال مهندسی و جبر خطی (ضریب ۲)، و ۳) مبانی کامپیوتر و برنامه‌سازی، مدارهای منطقی، معماری کامپیوتر، داده‌ساختارها و الگوریتم‌ها، نظریهٔ زبان‌ها و ماشین‌ها، سیستم‌های عامل و هوش مصنوعی (ضریب ۴).",
  },
  {
    question: "کدام درس‌های قدیمی در کنکور ارشد کامپیوتر ۱۴۰۶ حذف شده‌اند؟",
    answer:
      "پنج درس ریاضی عمومی ۱ و ۲، شبکه‌های کامپیوتری، طراحی پایگاه داده‌ها، سیگنال‌ها و سیستم‌ها و الکترونیک دیجیتال از مجموعهٔ ۱۲۷۷ حذف شده‌اند؛ اما شبکه و پایگاه داده در مجموعهٔ ۱۲۷۶ (فناوری اطلاعات) با ضریب ۴ باقی مانده‌اند.",
  },
  {
    question: "بهترین ترتیب شروع مطالعهٔ دروس ضریب ۴ کنکور ارشد کامپیوتر چیست؟",
    answer:
      "بهترین زوج‌های هم‌افزا برای شروع عبارت‌اند از: «مبانی برنامه‌سازی + داده‌ساختارها و الگوریتم‌ها» کنار «ریاضیات گسسته»، و در محور سیستم‌ها «مدارهای منطقی ← معماری کامپیوتر ← سیستم‌های عامل»؛ درس کم‌حجم «نظریهٔ زبان‌ها» نیز بازده بسیار سریعی دارد.",
  },
  {
    question: "آیا برای قبولی در دانشگاه‌های برتر باید هر ۱۱ درس را ۱۰۰ درصد بخوانیم؟",
    answer:
      "خیر؛ بر پایهٔ ۱٬۹۸۲ کارنامهٔ واقعی، حتی رتبه‌های زیر ۵۰ شریف و تهران معمولاً ۵ تا ۶ درس کلیدی ضریب ۴ و ۱ تا ۲ درس ریاضی و زبان را عمیق می‌بندند. با ابزار رایگان /subject-planner می‌توانی ترکیب بهینهٔ خودت را شبیه‌سازی کنی.",
  },
] as const;

interface PublicSubjectSummary {
  code: string;
  slug: string;
  title: string;
  description: string | null;
  prerequisites?: { prerequisite?: { code: string; title: string } }[];
}

export async function generateMetadata({ searchParams: pendingSearchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const searchParams = await pendingSearchParams;
  return pageMetadata({
    title,
    description,
    path: "/subjects",
    noIndex: Object.keys(searchParams).length > 0,
  });
}

export default async function SubjectsPage() {
  let apiUnavailable = false;
  let subjects: PublicSubjectSummary[] = [];
  try {
    subjects = (await apiGetPublic<PublicSubjectSummary[]>("/subjects", { revalidate: PUBLIC_PAGE_REVALIDATE })) ?? [];
  } catch {
    apiUnavailable = true;
  }
  const canonicalSlugs = new Set(subjects.map((subject) => subject.slug));
  const legacyOnly = legacySubjects.filter((subject) => !canonicalSlugs.has(subject.slug));

  const totalSubjects = subjects.length + legacyOnly.length;
  const allSubjectItems = [
    ...subjects.map((subject) => ({ slug: subject.slug, title: subject.title })),
    ...legacyOnly.map((subject) => ({ slug: subject.slug, title: subject.title })),
  ];
  const structured = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${absoluteUrl("/subjects")}#webpage`,
      name: title,
      description,
      url: absoluteUrl("/subjects"),
      inLanguage: "fa-IR",
      isPartOf: { "@id": absoluteUrl("/#website") },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: allSubjectItems.length,
        itemListElement: allSubjectItems.map((subject, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: subject.title,
          url: absoluteUrl(`/subjects/${subject.slug}`),
        })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "خانه", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "درس‌ها", item: absoluteUrl("/subjects") },
      ],
    },
    ...(faqSchemaFromPairs([...SUBJECTS_HUB_FAQS], absoluteUrl("/subjects"))
      ? [faqSchemaFromPairs([...SUBJECTS_HUB_FAQS], absoluteUrl("/subjects"))!]
      : []),
  ];

  return (
    <main className="pg">
      <StructuredData data={structured} />
      <div className="pg-hero-wrap">
        <div className="pg-shell pg-hero">
          <p className="pg-eyebrow">نقشهٔ دانش</p>
          <h1>دروس کنکور ارشد کامپیوتر، IT و علوم کامپیوتر ۱۴۰۶</h1>
          <p className="pg-lede">ابتدا مجموعهٔ امتحانی‌ات را انتخاب کن. بعد روی هر درس بزن تا ضریب، سرفصل و ترتیب مطالعهٔ آن را ببینی.</p>
          <Link className="button button-primary pg-hero-action" href="#master-tracks-title">مقایسهٔ مجموعه‌ها ←</Link>
        </div>
      </div>

      {apiUnavailable && (
        <div className="pg-shell pg-band">
          <div className="ds-alert ds-alert-warning">
            <strong>نسخهٔ آفلاین.</strong>&nbsp;سرویس نقشهٔ دانش در دسترس نیست؛ درس‌های پایه نمایش داده می‌شوند و ممکن است آخرین به‌روزرسانی دسته‌بندی مباحث هنوز در دسترس نباشد.
          </div>
        </div>
      )}

      <section className="pg-shell pg-sec" aria-labelledby="master-tracks-title">
        <div className="pg-head">
          <div>
            <h2 id="master-tracks-title">ابتدا مجموعه‌ات را انتخاب کن</h2>
            <p>برای مقایسهٔ ضرایب، راهنمای مجموعهٔ مورد نظرت را باز کن. برای مشاهدهٔ همهٔ مباحث پرتکرار <Link className="text-link" href="/topics">نقشهٔ ۱۳۷ مبحث کنکور</Link>، برای تعداد سؤال‌های سال‌های قبل <Link className="text-link" href="/budget">بودجه‌بندی کنکور ارشد کامپیوتر</Link>، برای تقسیم ساعت هفتگی <Link className="text-link" href="/study-planner">برنامه‌ریز مطالعهٔ ۱۴۰۶</Link>، برای بررسی سطح آزمون اخیر <Link className="text-link" href="/articles/exam-1405-analysis">تحلیل کنکور ارشد ۱۴۰۵</Link> و برای نمای کامل <Link className="text-link" href="/">مرجع کنکور ارشد کامپیوتر ۱۴۰۶</Link> را ببین.</p>
          </div>
        </div>
        <div className="pg-grid pg-grid-wide">
          {Object.values(phase11MasterTracks).map((track) => (
            <Link className="pg-card" href={`/guides/${track.guideSlug}`} key={track.guideSlug}>
              <span className="pg-card-meta">مجموعهٔ {toPersianDigits(track.collectionCode)}</span>
              <b>{track.officialName}</b>
              <small>مواد، ضرایب و صفحهٔ درس‌ها ←</small>
            </Link>
          ))}
        </div>
        <figure style={{ margin: "1.25rem 0 0" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/infographics/doroos-zarayeb-konkur-arshad-computer-1406.png"
            alt="جدول تصویری ۱۱ درس و ضرایب ۱-۲-۴ کنکور ارشد کامپیوتر ۱۴۰۶ و ۵ درس حذف‌شده"
            width={1200}
            height={675}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            style={{ width: "100%", height: "auto", borderRadius: "16px", border: "1px solid var(--border, #e2e8f0)" }}
          />
        </figure>
        <div style={{ overflowX: "auto", marginTop: "1.25rem", background: "var(--surface, #fff)", border: "1px solid var(--border, #e2e8f0)", borderRadius: "16px", padding: "1rem" }}>
          <h3 style={{ margin: "0 0 0.65rem", fontSize: "1.05rem" }}>جدول سریع ۱۱ درس رسمی کنکور ارشد کامپیوتر ۱۴۰۶ (کد ۱۲۷۷؛ ضرایب ۱-۲-۴)</h3>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.91rem" }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border, #cbd5e1)", textAlign: "right" }}>
                <th scope="col" style={{ padding: "0.55rem 0.65rem" }}>درس رسمی ۱۴۰۶</th>
                <th scope="col" style={{ padding: "0.55rem 0.65rem" }}>بسته و ضریب</th>
                <th scope="col" style={{ padding: "0.55rem 0.65rem" }}>وضعیت ۱۴۰۶</th>
                <th scope="col" style={{ padding: "0.55rem 0.65rem" }}>سرفصل و تمرین رایگان</th>
              </tr>
            </thead>
            <tbody>
              {SUBJECTS_1406_QUICK_TABLE.map((row) => (
                <tr key={row.slug} style={{ borderBottom: "1px solid var(--border, #e2e8f0)" }}>
                  <th scope="row" style={{ padding: "0.55rem 0.65rem", textAlign: "right" }}>
                    <Link href={`/subjects/${row.slug}`}>{row.name}</Link>
                  </th>
                  <td style={{ padding: "0.55rem 0.65rem" }}><strong>{row.weight}</strong></td>
                  <td style={{ padding: "0.55rem 0.65rem" }}>{row.status}</td>
                  <td style={{ padding: "0.55rem 0.65rem" }}>
                    <Link className="text-link" href={`/questions/subjects/${row.slug}`}>بانک تست ←</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="pg-shell pg-sec pg-sec-line" aria-label="خلاصهٔ نقشهٔ دانش">
        <div className="pg-head">
          <div>
            <h2>{toPersianDigits(totalSubjects)} درس در دسترس</h2>
            <p>در هر صفحه، جدول رسمی آزمون از سرفصل دانشگاهی تفکیک شده است تا عنوان آزمونی با دامنهٔ مطالعه اشتباه نشود.</p>
          </div>
        </div>
        {totalSubjects === 0 ? (
          <div className="ds-empty">
            <span className="ds-empty-icon" aria-hidden="true">✦</span>
            <strong>هنوز درسی ثبت نشده است</strong>
            <p>به‌محض انتشار نقشهٔ دانش، درس‌ها اینجا نمایش داده می‌شوند.</p>
          </div>
        ) : (
          <div className="pg-grid">
            {subjects.map((subject) => {
              const editorial = findSubject(subject.slug);
              return (
                <Link className="pg-card" href={`/subjects/${subject.slug}`} key={subject.slug}>
                  <span className="pg-ico" aria-hidden="true">{editorial?.accent ?? subject.code.slice(0, 3).toUpperCase()}</span>
                  <span className="pg-card-meta">{editorial?.status1406 ?? "درس مرجع"}</span>
                  <b>{subject.title}</b>
                  {(subject.description ?? editorial?.description) && <small>{subject.description ?? editorial?.description}</small>}
                </Link>
              );
            })}
            {legacyOnly.map((subject) => (
              <Link className="pg-card" href={`/subjects/${subject.slug}`} key={subject.slug}>
                <span className="pg-ico" aria-hidden="true">{subject.accent}</span>
                <span className="pg-card-meta">{subject.status1406}</span>
                <b>{subject.title}</b>
                <small>{subject.description}</small>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section className="pg-shell pg-sec pg-sec-line" aria-labelledby="subject-banks-title">
        <div className="pg-head">
          <div>
            <h2 id="subject-banks-title">بانک تست فصل‌به‌فصل هر درس</h2>
            <p>تست‌های کنکور سال‌های قبل به ترتیب سرفصل ۱۴۰۶، با پاسخ تشریحی و آزمون از هر فصل.</p>
          </div>
          <Link className="text-link" href="/questions/subjects">همهٔ فصل‌ها ←</Link>
        </div>
        <div className="pg-grid">
          {legacySubjects
            .filter((subject) => Boolean(SYLLABUS[subject.slug]))
            .map((subject) => (
              <Link className="pg-card" href={`/questions/subjects/${subject.slug}`} key={`bank-${subject.slug}`}>
                <span className="pg-card-meta">{toPersianDigits(SYLLABUS[subject.slug].filter((c) => !c.offSyllabus).length)} فصل سرفصل ۱۴۰۶</span>
                <b>تست‌های {subject.title}</b>
                <small>تمرین فصل‌به‌فصل با پاسخ تشریحی ←</small>
              </Link>
            ))}
        </div>
      </section>

      <section className="pg-shell pg-sec pg-sec-line" aria-labelledby="subjects-faq-title">
        <div className="pg-head">
          <div>
            <h2 id="subjects-faq-title">پرسش‌های پرتکرار دربارهٔ دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶</h2>
            <p>
              پاسخ خلاصه به مهم‌ترین سؤال‌ها؛ اول از درس‌نامه‌ها، ۱۶ فیلم رایگان و تست‌های نمونه شروع کن و بعد در صورت رضایت با حداقل هزینه تک‌درس یا بانک تست را از{" "}
              <Link className="text-link" href="/products">محصولات کنکور کامپیوتر</Link> تهیه کن.
            </p>
          </div>
          <Link className="text-link" href="/topics">نقشهٔ ۱۳۷ مبحث پرتکرار ←</Link>
        </div>
        <div style={{ display: "grid", gap: "0.75rem" }}>
          {SUBJECTS_HUB_FAQS.map((item) => (
            <details
              key={item.question}
              open={item === SUBJECTS_HUB_FAQS[0]}
              style={{ border: "1px solid var(--border, #e2e8f0)", borderRadius: "12px", padding: "0.85rem 1rem", background: "var(--surface, #fff)" }}
            >
              <summary style={{ cursor: "pointer", fontWeight: 700 }}>{item.question}</summary>
              <p style={{ marginTop: "0.5rem", lineHeight: 1.85 }}>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
