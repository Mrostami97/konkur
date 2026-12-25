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
import { PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "../../lib/api";
import { loadGuideReviews, withReview } from "../../lib/guide-reviews";
import { isMergedGuide, withoutMergedGuides } from "../../lib/merged-pages";
import { absoluteUrl, pageMetadata } from "../../lib/seo";
import { guidePaths } from "../../lib/guide-paths";
import styles from "./guides.module.css";

export async function generateMetadata({ searchParams: pendingSearchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const searchParams = await pendingSearchParams;
  return pageMetadata({
    title: "راهنمای کنکور ارشد و دکتری کامپیوتر ۱۴۰۶ و برنامه‌ریزی درسی",
    description: "راهنماهای عملی برنامه‌ریزی، مرور، جمع‌بندی، دفترچه و کلید آزمون‌ها و اطلاعات رسمی کنکور ارشد و دکتری مهندسی کامپیوتر، IT و علوم کامپیوتر.",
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
  const staticOnly = withoutMergedGuides([...legacyGuides, ...phase12EditorialPages, ...phase33Guides, ...phase35PhdGuides, ...phase36Guides, ...phase37UniversityGuides, ...phase38StrategicGuides, ...phase41Guides, ...phase47Guides, ...phase51Guides, ...phase52Guides, ...phase54Guides, ...phase55Guides, ...phase57Guides, ...phase58Guides])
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
  const structured = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${absoluteUrl("/guides")}#webpage`,
      name: "راهنمای کنکور ارشد و دکتری کامپیوتر ۱۴۰۶ و برنامه‌ریزی درسی",
      description: "راهنماهای عملی برنامه‌ریزی، مرور، جمع‌بندی، دفترچه و کلید آزمون‌ها و اطلاعات رسمی کنکور ارشد و دکتری مهندسی کامپیوتر، IT و علوم کامپیوتر.",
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
