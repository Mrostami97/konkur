import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "../../lib/api";
import { ComingSoon } from "../../components/ComingSoon";
import { CourseCard } from "../../components/CourseCard";
import { Icon3D, type Icon3DName } from "../../components/Icon3D";
import { StructuredData } from "../../components/StructuredData";
import { EmptyState } from "../../components/ui";
import { toPersianDigits } from "../../lib/format";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { absoluteUrl, pageMetadata } from "../../lib/seo";
import { CourseFilters } from "./CourseFilters";
import "./course.css";
import {
  buildCourseCatalog,
  type CatalogCourse,
  type CatalogProduct,
} from "./catalog";
import { catalogDescription, previewTotal, shelvesOf } from "./discovery";

// Cached like the article pages: rendered once, served from cache for a minute, and dropped at
// once by /internal/revalidate after an edit or a deploy. Rendering this page on every request
// made it slow under crawler bursts (2026-10-29).
export const revalidate = 300;

const loadCatalog = cache(async () => {
  const [coursesResult, productsResult] = await Promise.allSettled([
    apiGetPublic<CatalogCourse[]>("/courses", { revalidate: PUBLIC_PAGE_REVALIDATE }),
    apiGetPublic<CatalogProduct[]>("/products", { revalidate: PUBLIC_PAGE_REVALIDATE }),
  ]);
  if (coursesResult.status === "rejected" || !coursesResult.value) {
    return { courses: null, products: [], unavailable: true, productCatalogUnavailable: true };
  }
  const products = productsResult.status === "fulfilled" ? productsResult.value : null;
  return {
    courses: coursesResult.value,
    products: products ?? [],
    unavailable: false,
    productCatalogUnavailable: products === null,
  };
});

export async function generateMetadata(): Promise<Metadata> {
  const result = await loadCatalog();
  const baseDesc = catalogDescription(result.courses ?? []);
  const description =
    baseDesc.length < 115
      ? `${baseDesc} اول رایگان امتحان کن، بعد با حداقل هزینه تک‌درس یا کامل بخر.`
      : baseDesc;
  return pageMetadata({
    title: "دوره‌های کنکور ارشد کامپیوتر؛ اول رایگان، بعد خرید کم‌هزینه",
    description: description.slice(0, 158),
    path: "/courses",
    // A catalog with nothing in it yet is a "coming soon" page, not one to rank.
    noIndex: result.unavailable || result.courses?.length === 0,
  });
}

/** How one subject is learnt here, from first lesson to a ranked exam. */
const FLOW: { icon: Icon3DName; title: string; text: string }[] = [
  { icon: "book", title: "درس‌نامه", text: "مفهوم را از پایه بساز" },
  { icon: "target", title: "حل تست", text: "روی سؤال‌های کنکور محکش بزن" },
  { icon: "list", title: "بانک سؤال", text: "با تمرین بیشتر جا بینداز" },
  { icon: "trophy", title: "آزمون و کارنامه", text: "بسنج و رتبه‌ات را تخمین بزن" },
];

/** What to compare before choosing a course. */
const INCLUDED: { icon: Icon3DName; title: string; text: string }[] = [
  { icon: "play", title: "سرفصل‌های دوره", text: "از مفهوم پایه تا تست کنکور، به ترتیب فصل." },
  { icon: "gift", title: "نمونهٔ رایگان", text: "با فیلتر «دارای نمونهٔ رایگان» دوره‌هایی را که پیش‌نمایش دارند پیدا کن." },
  { icon: "book", title: "جزوه‌های همراه", text: "اگر دوره جزوه داشته باشد، فهرست آن در همان صفحه آمده است." },
  { icon: "bookmark", title: "ادامه از همان‌جا", text: "پیشرفتت ذخیره می‌شود و از آخرین درس ادامه می‌دهی." },
];

const COURSES_FAQS = [
  {
    question: "تفاوت دورهٔ درس‌نامه و دورهٔ حل تست کنکور ارشد کامپیوتر چیست؟",
    answer:
      "دورهٔ درس‌نامه مفاهیم هر فصل را از پایه و منطبق بر کتاب‌های مرجع (مثل کورمن و پیتر لینز) آموزش می‌دهد و برای شروع یا تقویت پایه است؛ دورهٔ حل تست روی تیپ‌بندی، سرعت عمل و تحلیل تشریحی تست‌های کنکور ارشد و دکتری ۱۳۸۶ تا ۱۴۰۵ تمرکز دارد.",
  },
  {
    question: "آیا دوره‌های کنکور ارشد کامپیوتر مطابق تغییرات و ضرایب جدید ۱۴۰۶ هستند؟",
    answer:
      "بله؛ تمامی سرفصل‌های دوره‌های داده‌ساختارها و الگوریتم‌ها و نظریهٔ زبان‌ها و ماشین‌ها بر پایهٔ مجموعهٔ ۱۲۷۷ سال ۱۴۰۶ (ضریب ۴ تخصصی) و همچنین دکتری ۱۴۰۶ (ضریب ۵ تخصصی) تنظیم شده‌اند.",
  },
  {
    question: "چطور پیش از ثبت‌نام، کیفیت تدریس دوره‌ها را رایگان بررسی کنیم؟",
    answer:
      "در صفحهٔ هر دوره و همچنین در صفحهٔ فیلم‌های رایگان (/free-videos) جلسه‌های نمونهٔ رایگان بدون نیاز به خرید و ثبت‌نام قرار داده شده‌اند تا قبل از انتخاب، سبک تدریس و کیفیت جزوه را کامل ببینی.",
  },
  {
    question: "آیا همراه دوره‌ها جزوه و بانک تست هم ارائه می‌شود؟",
    answer:
      "هر دوره دارای جزوهٔ منظم و فصل‌بندی‌شده است و می‌توانی هم‌زمان برای تمرین تکمیلی از بانک تست فصل‌به‌فصل ۸٬۱۲۳ سؤال کنکور (/questions/subjects) استفاده کنی.",
  },
  {
    question: "اگر زمان کمی تا کنکور ارشد ۱۴۰۶ دارم، دوره بگیرم یا فقط تست بزنم؟",
    answer:
      "اگر زیر ۴ ماه تا کنکور فرصت داری، روی ۵ تا ۶ درس پربازده‌تر بستهٔ ضریب ۴ تمرکز کن (با کمک ابزار /subject-planner)؛ در درس‌هایی که پایهٔ متوسط داری دورهٔ حل تست و در درس‌های کلیدی ضعیف مثل ساختمان داده یا نظریه، درس‌نامه + حل تست بیشترین جهش رتبه را می‌دهد.",
  },
] as const;

export default async function CoursesPage() {
  const result = await loadCatalog();
  const catalog = result.courses
    ? buildCourseCatalog(result.courses, result.products, result.productCatalogUnavailable)
    : null;
  const shelves = catalog ? shelvesOf(catalog) : [];
  const ordered = shelves.flatMap((shelf) => shelf.items);
  const previewCount = previewTotal(result.courses ?? []);
  const structured = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${absoluteUrl("/courses")}#webpage`,
      name: "دوره‌های کنکور ارشد و دکتری کامپیوتر",
      description: catalogDescription(result.courses ?? []),
      url: absoluteUrl("/courses"),
      inLanguage: "fa-IR",
      isPartOf: { "@id": absoluteUrl("/#website") },
      ...(ordered.length > 0
        ? {
            mainEntity: {
              "@type": "ItemList",
              numberOfItems: ordered.length,
              itemListElement: ordered.map((item, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: item.course.title,
                url: absoluteUrl(`/courses/${item.course.slug}`),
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
        { "@type": "ListItem", position: 2, name: "دوره‌ها", item: absoluteUrl("/courses") },
      ],
    },
    ...(faqSchemaFromPairs([...COURSES_FAQS], absoluteUrl("/courses"))
      ? [faqSchemaFromPairs([...COURSES_FAQS], absoluteUrl("/courses"))!]
      : []),
  ];

  return (
    <main className="cl">
      <StructuredData data={structured} />
      <header className="cl-hero">
        <div className="cl-wrap cl-hero-inner">
          <div>
            <p className="cl-kicker">ارشد و دکتری کامپیوتر · اول رایگان امتحان کن</p>
            <h1>دوره‌های کنکور ارشد و دکتری کامپیوتر</h1>
            <p className="cl-lede">
              <b>اول جلسه‌های نمونه را کاملاً رایگان ببین</b> تا با سبک تدریس آشنا شوی؛ بعد اگر راضی بودی با <b>حداقل هزینه</b> فقط دورهٔ <b>درس‌نامه</b> یا <b>حل تست</b> همان درسی را که نیاز داری تهیه کن.
            </p>
            {catalog && catalog.length > 0 && (
              <p className="cl-count">
                <span>{toPersianDigits(catalog.length)} دوره</span>
                <span>{toPersianDigits(shelves.length)} درس</span>
                {previewCount > 0 && <Link href="/free-videos#course-samples">{toPersianDigits(previewCount)} جلسهٔ رایگان ←</Link>}
              </p>
            )}
          </div>
          <ol className="cl-flow" aria-label="مسیر یادگیری هر درس">
            {FLOW.map((step) => (
              <li key={step.title}>
                <span className="cl-flow-icon"><Icon3D name={step.icon} size={30} /></span>
                <span>
                  <strong>{step.title}</strong>
                  <small>{step.text}</small>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </header>

      <section className="cl-wrap cl-sec" aria-label="فهرست دوره‌ها">
        {!catalog ? (
          <EmptyState
            title="فهرست دوره‌ها در دسترس نیست"
            description="اتصال به سرویس محتوا برقرار نشد؛ بعداً دوباره امتحان کن."
          />
        ) : catalog.length === 0 ? (
          <ComingSoon
            icon="play"
            title="دوره‌های کامل به‌زودی منتشر می‌شوند"
            text="کلاس‌های درس‌به‌درس کنکور کامپیوتر، از مفهوم تا تست کنکور، در حال آماده‌سازی برای سایت‌اند. تا آن زمان، نقشهٔ درس‌ها و راهنمای ۱۴۰۶ در دسترس است."
            alternatives={[
              { href: "/subjects", label: "نقشهٔ درس‌ها" },
              { href: "/articles/study-plan-from-zero", label: "شروع از صفر" },
              { href: "/evidence", label: "مستندات تدریس" },
            ]}
          />
        ) : (
          <CourseFilters shelves={shelves.map((shelf, shelfIndex) => ({
            key: shelf.key,
            title: shelf.title,
            items: shelf.items.map((item, itemIndex) => ({
              slug: item.course.slug,
              title: item.course.title,
              previewCount: item.course.previewCount,
              card: (
                <CourseCard
                  item={item}
                  key={item.course.slug}
                  withCart
                  headingLevel={shelf.title && shelves.length > 1 ? 3 : 2}
                  priority={shelfIndex === 0 && itemIndex < 2}
                />
              ),
            })),
          }))} />
        )}
      </section>

      {catalog && catalog.length > 0 && (
        <section className="cl-included" aria-labelledby="cl-included-title">
          <div className="cl-wrap">
            <h2 id="cl-included-title">پیش از انتخاب دوره چه چیزهایی را ببینی؟</h2>
            <ul>
              {INCLUDED.map((row) => (
                <li key={row.title}>
                  <span className="cl-included-icon"><Icon3D name={row.icon} size={48} /></span>
                  <strong>{row.title}</strong>
                  <p>{row.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="cl-wrap cl-sec" aria-labelledby="cl-compare-title">
        <h2 id="cl-compare-title">مقایسهٔ مسیرهای یادگیری کنکور ارشد و دکتری کامپیوتر ۱۴۰۶</h2>
        <p style={{ margin: "0.4rem 0 1rem", color: "var(--muted, #475569)" }}>
          بسته به سطح پایه و زمان باقی‌مانده تا کنکور ۱۶ اردیبهشت ۱۴۰۶ (یا دکتری ۱۶ بهمن)، مسیر مناسب خودت را انتخاب کن:
        </p>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.94rem" }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border, #cbd5e1)", textAlign: "right" }}>
                <th style={{ padding: "0.65rem" }}>مسیر آموزشی</th>
                <th style={{ padding: "0.65rem" }}>مناسب چه داوطلبی؟</th>
                <th style={{ padding: "0.65rem" }}>خروجی اصلی</th>
                <th style={{ padding: "0.65rem" }}>ورود مستقیم</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ borderBottom: "1px solid var(--border, #e2e8f0)" }}>
                <th scope="row" style={{ padding: "0.6rem", textAlign: "right" }}>دوره‌های کامل درس‌نامه</th>
                <td style={{ padding: "0.6rem" }}>شروع از صفر، تغییر رشته‌ای‌ها یا تقویت عمیق پایهٔ ضریب ۴</td>
                <td style={{ padding: "0.6rem" }}>یادگیری مفهومی از صفر تا سطح مرجع همراه با جزوه</td>
                <td style={{ padding: "0.6rem" }}><Link className="text-link" href="/free-videos#course-samples">مشاهدهٔ نمونهٔ رایگان ←</Link></td>
              </tr>
              <tr style={{ borderBottom: "1px solid var(--border, #e2e8f0)" }}>
                <th scope="row" style={{ padding: "0.6rem", textAlign: "right" }}>دوره‌های حل تست کنکور</th>
                <td style={{ padding: "0.6rem" }}>داوطلبان دارای پایهٔ دانشگاهی، جمع‌بندی و جهش درصد به ۶۰٪+</td>
                <td style={{ padding: "0.6rem" }}>تیپ‌بندی، سرعت تست‌زنی و تحلیل اشتباهات رایج ۱۳۸۶–۱۴۰۵</td>
                <td style={{ padding: "0.6rem" }}><Link className="text-link" href="/products">مقایسهٔ دوره‌ها و بسته‌ها ←</Link></td>
              </tr>
              <tr style={{ borderBottom: "1px solid var(--border, #e2e8f0)" }}>
                <th scope="row" style={{ padding: "0.6rem", textAlign: "right" }}>بانک تست فصل‌به‌فصل (۸٬۱۲۳ تست)</th>
                <td style={{ padding: "0.6rem" }}>تمرین روزانه و شبیه‌سازی آزمون زمان‌دار هر فصل ۱۴۰۶</td>
                <td style={{ padding: "0.6rem" }}>پاسخ تشریحی کامل، ردیابی پیشرفت و آزمون‌ساز شخصی</td>
                <td style={{ padding: "0.6rem" }}><Link className="text-link" href="/questions/subjects">ورود به بانک تست ←</Link></td>
              </tr>
              <tr style={{ borderBottom: "1px solid var(--border, #e2e8f0)" }}>
                <th scope="row" style={{ padding: "0.6rem", textAlign: "right" }}>مشاوره و برنامه‌ریزی شخصی</th>
                <td style={{ padding: "0.6rem" }}>داوطلبان شاغل، دوگانگی انتخاب درس یا رفع افت تراز</td>
                <td style={{ padding: "0.6rem" }}>نقشهٔ راه اختصاصی تا روز کنکور زیر نظر محمد رستمی</td>
                <td style={{ padding: "0.6rem" }}><Link className="text-link" href="/consultations">رزرو جلسهٔ مشاوره ←</Link></td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="cl-wrap cl-sec" aria-labelledby="cl-faq-title">
        <h2 id="cl-faq-title">پرسش‌های پرتکرار دربارهٔ کلاس‌ها و دوره‌های کنکور ارشد کامپیوتر</h2>
        <div style={{ display: "grid", gap: "0.75rem", marginTop: "0.85rem" }}>
          {COURSES_FAQS.map((item) => (
            <details
              key={item.question}
              open={item === COURSES_FAQS[0]}
              style={{ border: "1px solid var(--border, #e2e8f0)", borderRadius: "12px", padding: "0.85rem 1rem" }}
            >
              <summary style={{ cursor: "pointer", fontWeight: 700 }}>{item.question}</summary>
              <p style={{ marginTop: "0.5rem", lineHeight: 1.8 }}>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="cl-wrap cl-help" aria-labelledby="cl-help-title">
        <div>
          <h2 id="cl-help-title">نمی‌دانی از کدام دوره شروع کنی؟</h2>
          <p>
            اگر پایه‌ات ضعیف است از درس‌نامه شروع کن؛ اما اگر مفاهیم را بلدی و به سرعت و مهارت تست‌زنی نیاز داری، سراغ دورهٔ حل تست برو. برنامهٔ کامل را در راهنمای شروع از صفر نوشته‌ایم و پیش از انتخاب می‌توانی{" "}
            <Link className="text-link" href="/">مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶</Link>،{" "}
            <Link className="text-link" href="/instructors">صفحهٔ مدرسان</Link>،{" "}
            <Link className="text-link" href="/results">نتایج شاگردان</Link> و{" "}
            <Link className="text-link" href="/products">همهٔ محصولات آموزشی</Link> را هم ببینی.
          </p>
        </div>
        <div className="cl-help-actions">
          <Link className="ds-btn ds-btn-primary" href="/articles/study-plan-from-zero">شروع از صفر</Link>
          <Link className="ds-btn ds-btn-secondary" href="/consultations">مشاوره</Link>
        </div>
      </section>
    </main>
  );
}
