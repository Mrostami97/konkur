import type { Metadata } from "next";
import Link from "next/link";
import { RichText } from "../../components/ContentBlocks";
import { formatPublicDate, type PublicArticleRecord } from "../../components/PublicContent";
import { StructuredData } from "../../components/StructuredData";
import { guides as legacyGuides } from "../../content/editorial";
import { phase12EditorialPages } from "../../content/phase12";
import { phase33Guides } from "../../content/phase33-guides";
import { phase35PhdGuides } from "../../content/phase35-phd-guides";
import { phase36Guides } from "../../content/phase36-guides";
import { phase37UniversityGuides } from "../../content/phase37-university-guides";
import { phase38StrategicGuides } from "../../content/phase38-strategic-guides";
import { phase41Guides } from "../../content/phase41-textbooks-and-blueprints";
import { phase47Guides } from "../../content/phase47-conceptual-and-decisions";
import { phase51Guides } from "../../content/phase51-final-gaps";
import { phase52Guides } from "../../content/phase52-roi-and-registration";
import { phase54Guides } from "../../content/phase54-student-hub";
import { phase55Guides } from "../../content/phase55-exam-night-and-labs";
import { phase57Guides } from "../../content/phase57-elite-and-career";
import { phase58Guides } from "../../content/phase58-postgrad-and-apply";
import { phase80Guides } from "../../content/phase80-high-intent-guides";
import { phase81Guides } from "../../content/phase81-subject-mastery-guides";
import { phase82Guides } from "../../content/phase82-remaining-subjects-guides";
import { phase84Guides } from "../../content/phase84-seasonal-and-it-mastery-guides";
import { phase86Guides } from "../../content/phase86-advanced-chapters-guides";
import { phase88Guides } from "../../content/phase88-msc-life-and-cs1209-guides";
import { PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "../../lib/api";
import { loadGuideReviews, withReview } from "../../lib/guide-reviews";
import { isMergedGuide, withoutMergedGuides } from "../../lib/merged-pages";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { absoluteUrl, pageMetadata } from "../../lib/seo";
import { guidePaths } from "../../lib/guide-paths";
import styles from "./guides.module.css";

const GUIDES_HUB_TITLE = "راهنمای کنکور ارشد و دکتری کامپیوتر ۱۴۰۶؛ برنامه و منابع";
const GUIDES_HUB_DESCRIPTION =
  "فهرست جامع راهنماهای کنکور ارشد و دکتری کامپیوتر ۱۴۰۶: جدول ۱۱ درس و ضرایب ۱-۲-۴، تغییرات، منابع، انتخاب رشته و ۳۱۰ دفترچه رایگان؛ اول رایگان شروع کن.";

const GUIDES_HUB_FAQS = [
  {
    question: "از کدام راهنما برای شروع کنکور ارشد کامپیوتر ۱۴۰۶ استفاده کنم؟",
    answer:
      "بهترین ترتیب شروع برای داوطلب ۱۴۰۶ این سه گام است: ۱) جدول ۱۱ درس و ضرایب ۱-۲-۴ (/guides/master-computer-engineering-subjects-1406)، ۲) تغییرات و ۵ درس حذف‌شده (/guides/master-exam-changes-1406)، و ۳) انتخاب منابع و برنامه‌ریز هفتگی رایگان (/study-planner).",
  },
  {
    question: "آیا همهٔ راهنماهای ارشد و دکتری ۱۴۰۶ مطابق دفترچهٔ جدید سازمان سنجش هستند؟",
    answer:
      "بله؛ تمامی راهنماهای مجموعهٔ ۱۲۷۷ (مهندسی کامپیوتر)، ۱۲۷۶ (فناوری اطلاعات)، ۱۲۰۹ (علوم کامپیوتر) و دکتری ۲۳۵۴/۲۳۵۸/۲۲۴۷ بر پایهٔ آخرین دفترچه و اطلاعیه‌های رسمی سازمان سنجش نوشته و تاریخ بررسی هر صفحه ثبت شده است.",
  },
  {
    question: "آیا استفاده از راهنماها، ۳۱۰ دفترچه PDF و ابزارهای برنامه‌ریزی رایگان است؟",
    answer:
      "بله؛ بیش از ۲۰۰ راهنمای تخصصی، ۳۱۰ دفترچه PDF، بانک کارنامه‌ها و همهٔ ابزارهای محاسبه‌گر کاملاً رایگان و بدون ثبت‌نام باز هستند. سیاست کنکور کامپیوتر شروع رایگان و سپس خرید اختیاری تک‌درس یا بانک کامل با حداقل هزینه در صورت رضایت است.",
  },
  {
    question: "برای مقایسهٔ دانشگاه‌ها و گرایش‌های ارشد کامپیوتر کدام راهنماها را بخوانم؟",
    answer:
      "از دایرکتوری دانشگاه‌ها (/universities)، راهنمای رتبه قبولی شریف، تهران و امیرکبیر (/guides/master-computer-rank-needed-for-sharif-tehran-amirkabir-1406) و شبیه‌ساز انتخاب رشته (/selection-simulator) استفاده کن.",
  },
] as const;

export async function generateMetadata({ searchParams: pendingSearchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const searchParams = await pendingSearchParams;
  return pageMetadata({
    title: GUIDES_HUB_TITLE,
    description: GUIDES_HUB_DESCRIPTION,
    path: "/guides",
    noIndex: Object.keys(searchParams).length > 0,
  });
}

export default async function GuidesPage() {
  let apiUnavailable = false;
  let published: PublicArticleRecord[] = [];
  const [articlesResult, reviews] = await Promise.all([
    apiGetPublic<PublicArticleRecord[]>("/articles?view=summary", { revalidate: PUBLIC_PAGE_REVALIDATE }).catch(() => null),
    loadGuideReviews({ revalidate: PUBLIC_PAGE_REVALIDATE }),
  ]);
  if (articlesResult === null) apiUnavailable = true;
  else published = articlesResult;
  const apiGuides = published.filter((item) => item.contentType === "GUIDE" && !isMergedGuide(item.slug));
  const publishedSlugs = new Set(published.map((guide) => guide.slug));
  const staticOnly = withoutMergedGuides([...legacyGuides, ...phase12EditorialPages, ...phase33Guides, ...phase35PhdGuides, ...phase36Guides, ...phase37UniversityGuides, ...phase38StrategicGuides, ...phase41Guides, ...phase47Guides, ...phase51Guides, ...phase52Guides, ...phase54Guides, ...phase55Guides, ...phase57Guides, ...phase58Guides, ...phase80Guides, ...phase81Guides, ...phase82Guides, ...phase84Guides, ...phase86Guides, ...phase88Guides])
    .filter((guide) => !publishedSlugs.has(guide.slug))
    .map((guide) => withReview(guide, reviews.get(guide.slug)));

  const guides = [
    ...apiGuides.map((guide) => ({
      slug: guide.slug,
      title: guide.title,
      summary: guide.summary,
      badge: guide.validForYear ? toDegreeMark(guide.taxonomyDegrees) : "راهنما",
      field: guide.taxonomyFields.join(" · ") || "راهنمای تحریریه",
      review: guide.reviewedAt ? `بررسی ${formatPublicDate(guide.reviewedAt)}` : "تاریخ بررسی منتشرنشده",
    })),
    ...staticOnly.map((guide) => ({
      slug: guide.slug,
      title: guide.title,
      summary: guide.description,
      badge: staticDegreeMark(guide.degree),
      field: `${guide.category} · ${guide.field}`,
      review: `${guide.reviewer === "در انتظار بازبینی انسانی" ? "تاریخ ثبت" : "بررسی"} ${guide.reviewedAt}`,
    })),
  ];

  // Only surface guides already in the public index, once, in the same order as the ItemList.
  const remaining = new Map(guides.map((guide) => [guide.slug, guide]));
  const paths = guidePaths.map(({ id, title, links }) => ({
    id,
    title,
    links: links.flatMap(([slug, label]) => {
      const guide = remaining.get(slug);
      if (!guide) return [];
      remaining.delete(slug);
      return [{ ...guide, label }];
    }),
  })).filter((path) => path.links.length > 0);
  const otherGuides = Array.from(remaining.values());
  const guideItems = [...paths.flatMap((path) => path.links), ...otherGuides];
  const guidesFaqSchema = faqSchemaFromPairs([...GUIDES_HUB_FAQS], absoluteUrl("/guides"));
  const structured = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${absoluteUrl("/guides")}#webpage`,
      name: GUIDES_HUB_TITLE,
      description: GUIDES_HUB_DESCRIPTION,
      url: absoluteUrl("/guides"),
      inLanguage: "fa-IR",
      isPartOf: { "@id": absoluteUrl("/#website") },
      ...(guideItems.length > 0
        ? {
            mainEntity: {
              "@type": "ItemList",
              name: "راهنماهای کنکور ارشد و دکتری کامپیوتر",
              numberOfItems: guideItems.length,
              itemListElement: guideItems.map((guide, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: guide.title,
                url: absoluteUrl(`/guides/${guide.slug}`),
              })),
            },
          }
        : {}),
    },
    ...(guidesFaqSchema ? [guidesFaqSchema] : []),
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "خانه", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "راهنماها", item: absoluteUrl("/guides") },
      ],
    },
  ];

  return (
    <main className="pg">
      <StructuredData data={structured} />
      <div className="pg-hero-wrap">
        <div className="pg-shell pg-hero">
          <p className="pg-eyebrow">راهنماها</p>
          <h1>راهنمای کنکور ارشد و دکتری کامپیوتر ۱۴۰۶</h1>
          <p className="pg-lede">برای برنامه‌ریزی، اول درس‌ها و ضرایب رشته‌ات را ببین. موقع تمرین با دفترچه‌های سال‌های قبل، سؤال‌هایی را انتخاب کن که هنوز در سرفصل آزمون هستند.</p>
        </div>
      </div>

      {apiUnavailable && (
        <div className="pg-shell pg-band">
          <div className="ds-alert ds-alert-warning">
            <span>
              <strong>نسخهٔ آفلاین.</strong> اتصال به سرویس محتوا برقرار نیست؛ راهنماهای پایه نمایش
              داده می‌شوند و دفترچه و اصلاحیهٔ رسمی همچنان ملاک نهایی‌اند.
            </span>
          </div>
        </div>
      )}

      {paths.length > 0 && (
        <nav className={`pg-shell pg-band ${styles.paths}`} aria-label="راهنماها به تفکیک مقطع">
          {paths.map((path) => (
            <section className="pg-card" key={path.id} id={path.id}>
              <h2 className="ds-title">{path.title}</h2>
              <ul>
                {path.links.map((guide) => (
                  <li key={guide.slug}>
                    <Link href={`/guides/${guide.slug}`} title={guide.title} prefetch={false}>
                      <span>{guide.label}</span>
                      <span className="pg-card-meta">{guide.review}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>
      )}

      {otherGuides.length > 0 && (
        <section className="pg-shell pg-sec">
          <div className="pg-head"><h2>راهنماهای بیشتر</h2></div>
          <div className="pg-grid pg-grid-wide">
            {otherGuides.map((guide) => (
              <Link href={`/guides/${guide.slug}`} className="pg-card" key={guide.slug} prefetch={false}>
                <span className="pg-badge">{guide.badge}</span>
                <span className="pg-card-meta">{guide.field}</span>
                <b><RichText text={guide.title} /></b>
                <small><RichText text={guide.summary} /></small>
                <span className="pg-card-action pg-card-meta">{guide.review}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="pg-shell pg-sec" aria-labelledby="guides-faq-title">
        <div className="pg-head">
          <div>
            <h2 id="guides-faq-title">پرسش‌های پرتکرار راهنماهای کنکور کامپیوتر ۱۴۰۶</h2>
            <p>
              ابتدا همهٔ راهنماها، ۳۱۰ دفترچه PDF و ابزارهای سایت را کاملاً رایگان استفاده کن و بعد اگر راضی بودی با حداقل هزینه تک‌درس یا بانک تست را از{" "}
              <Link className="text-link" href="/products">محصولات کنکور کامپیوتر</Link> تهیه کن.
            </p>
          </div>
        </div>
        <div className="faq-list">
          {GUIDES_HUB_FAQS.map((item) => (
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

/* The badge is read by Persian-speaking candidates, so it names the degree in
   Persian rather than as an "MSc"/"PhD" abbreviation. */
function staticDegreeMark(degree: string) {
  if (degree === "ارشد") return "ارشد";
  if (degree === "دکتری") return "دکتری";
  return "ارشد و دکتری";
}

function toDegreeMark(degrees: string[]) {
  if (degrees.length === 1 && degrees[0] === "PHD") return "دکتری";
  if (degrees.length === 1 && degrees[0] === "MASTER") return "ارشد";
  return "راهنما";
}
