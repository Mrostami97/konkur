import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "../../lib/api";
import { formatToman, toPersianDigits } from "../../lib/format";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { absoluteUrl, pageMetadata } from "../../lib/seo";
import { TELEGRAM_URL } from "../../lib/site-nav";
import { subjects as EDITORIAL_SUBJECTS } from "../../content/editorial";
import { AddToCartButton } from "../../components/AddToCartButton";
import { CourseCard } from "../../components/CourseCard";
import { Icon3D } from "../../components/Icon3D";
import { PriceTag } from "../../components/PriceTag";
import { StructuredData } from "../../components/StructuredData";
import { Glyph, SUBJECT_TONE, SubjectGlyph } from "../../components/SubjectIcon";
import { EmptyState } from "../../components/ui";
import type { CatalogCourse } from "../courses/catalog";
import {
  buildProductsCatalog,
  type BankCountsData,
  type HandoutExtra,
  type StoreProduct,
} from "./catalog";
import { ProductsFilterShell, type ProductTabMeta } from "./ProductsFilterShell";
import "./products.css";

export const revalidate = 300;

const PRODUCTS_FAQS = [
  {
    question: "آیا قبل از خرید محصولات کنکور کامپیوتر می‌توانم اول رایگان امتحان کنم؟",
    answer:
      "بله؛ سیاست اصلی سایت کنکور کامپیوتر این است که اول کاملاً رایگان استفاده و امتحان کنی: جلسه‌های نمونهٔ دوره‌های ویدیویی، ۱۶ فیلم رایگان، فصل نمونهٔ جزوه‌ها، ۳۱۰ دفترچه PDF و تست‌های نمونه رایگان‌اند و بعد در صورت رضایت با حداقل هزینه تهیه می‌کنی.",
  },
  {
    question: "آیا مجبور به خرید پکیج‌های گران و کامل هستم یا امکان خرید تک‌درس وجود دارد؟",
    answer:
      "خیر؛ هیچ اجباری به خرید پکیج‌های چندمیلیونی نیست. هر درس (مثل داده‌ساختارها و الگوریتم‌ها، نظریهٔ زبان‌ها و ماشین‌ها یا جزوهٔ سیستم‌عامل و بانک تست تک‌درس) جداگانه و با حداقل هزینه قابل تهیه است.",
  },
  {
    question: "آیا دوره‌ها، جزوه‌ها و بانک تست مطابق سرفصل و ضرایب جدید ۱۴۰۶ هستند؟",
    answer:
      "بله؛ تمام بانک ۸٬۱۲۳ تست تشریحی، جزوه‌ها و دوره‌های تخصصی دقیقاً بر اساس سرفصل رسمی ۱۴۰۶ (مجموعه‌های ۱۲۷۷ با ضرایب ۱-۲-۴، ۱۲۷۶، ۱۲۰۹ و دکتری ۲۳۵۴/۲۳۵۸) دسته‌بندی شده‌اند.",
  },
  {
    question: "پس از خرید، دسترسی به دوره یا بانک تست چطور فعال می‌شود؟",
    answer:
      "بلافاصله پس از ثبت سفارش و تأیید پرداخت، دسترسی دائمی یا دوره‌ای محصول در پنل کاربری سایت فعال می‌شود و در صورت نیاز پشتیبانی تلگرام (@kunkurcomputer) همراهت است.",
  },
] as const;

interface PublicTrialSummary {
  enabled: boolean;
  days?: number;
  questionPercent?: number;
  maxQuestionsPerSubject?: number | null;
  showSolutions?: boolean;
}

const fa = (n: number) => toPersianDigits(n.toLocaleString("en-US")).replace(/,/g, "٬");

const loadStorefront = cache(async () => {
  const [productsRes, coursesRes, countsRes, trialRes] = await Promise.allSettled([
    apiGetPublic<StoreProduct[]>("/products", { revalidate: PUBLIC_PAGE_REVALIDATE }),
    apiGetPublic<CatalogCourse[]>("/courses", { revalidate: PUBLIC_PAGE_REVALIDATE }),
    apiGetPublic<BankCountsData>("/questions/counts", { revalidate: PUBLIC_PAGE_REVALIDATE }),
    apiGetPublic<PublicTrialSummary>("/questions/trial", { revalidate: PUBLIC_PAGE_REVALIDATE }),
  ]);

  const products = productsRes.status === "fulfilled" ? productsRes.value : null;
  const courses = coursesRes.status === "fulfilled" ? coursesRes.value : null;
  const bankCounts = countsRes.status === "fulfilled" ? countsRes.value : null;
  const trial = trialRes.status === "fulfilled" ? trialRes.value : null;

  // Fetch metadata (including free sample link) for each paid handout product.
  const handoutSlugs = [
    ...new Set(
      (products ?? [])
        .filter((p) => p.isActive !== false && (p.resourceGrants?.length ?? 0) > 0)
        .map((p) => p.resourceGrants![0].resource.slug)
        .filter(Boolean),
    ),
  ];

  const handoutExtras: Record<string, HandoutExtra> = {};
  if (handoutSlugs.length > 0) {
    const details = await Promise.allSettled(
      handoutSlugs.map((slug) =>
        apiGetPublic<HandoutExtra>(`/resources/${encodeURIComponent(slug)}`, { revalidate: PUBLIC_PAGE_REVALIDATE }),
      ),
    );
    for (let i = 0; i < handoutSlugs.length; i += 1) {
      const result = details[i];
      if (result.status === "fulfilled" && result.value) {
        handoutExtras[handoutSlugs[i]] = result.value;
      }
    }
  }

  return {
    products: products ?? [],
    courses: courses ?? [],
    bankCounts,
    trial,
    handoutExtras,
    unavailable: products === null && courses === null,
    productsUnavailable: products === null,
  };
});

export async function generateMetadata(): Promise<Metadata> {
  const state = await loadStorefront();
  return pageMetadata({
    title: "محصولات کنکور کامپیوتر؛ اول رایگان، بعد خرید کم‌هزینه",
    description:
      "در کنکور کامپیوتر اول رایگان امتحان کن (جلسات نمونه، تست آزمایشی، جزوه نمونه)، بعد در صورت رضایت با حداقل هزینه تک‌درس یا بسته کامل ۱۴۰۶ را بخر.",
    path: "/products",
    noIndex: state.unavailable,
  });
}

function trialSummaryLabel(trial: PublicTrialSummary | null): string | null {
  if (!trial?.enabled || !trial.days || trial.questionPercent === 0) return null;
  const pct = trial.questionPercent ?? 50;
  const cap = trial.maxQuestionsPerSubject ?? null;
  const scope =
    pct >= 100 && !cap
      ? "همهٔ سؤال‌ها"
      : pct === 50 && !cap
        ? "نیمی از سؤال‌ها"
        : pct >= 100 && cap
          ? `تا ${toPersianDigits(cap)} سؤال در هر درس`
          : cap
            ? `${toPersianDigits(pct)}٪ سؤال‌های هر درس (تا سقف ${toPersianDigits(cap)} سؤال)`
            : `${toPersianDigits(pct)}٪ سؤال‌های هر درس`;
  return `${toPersianDigits(trial.days)} روز دسترسی رایگان به ${scope} با ورود به حساب`;
}

export default async function ProductsPage() {
  const state = await loadStorefront();
  const subjectTitles = Object.fromEntries(EDITORIAL_SUBJECTS.map((subject) => [subject.slug, subject.title]));
  const catalog = buildProductsCatalog({
    products: state.products,
    courses: state.courses,
    bankCounts: state.bankCounts,
    subjectTitles,
    handoutExtras: state.handoutExtras,
    productsUnavailable: state.productsUnavailable,
  });

  const bankTotalQuestions = state.bankCounts
    ? Object.values(state.bankCounts.subjects).reduce((sum, n) => sum + n, 0)
    : 0;
  const trialHint = trialSummaryLabel(state.trial);

  const listItems = [
    ...catalog.handouts.map((item) => ({
      name: item.product.title,
      description: item.product.description,
      url: absoluteUrl(item.href),
      schemaType: "Product" as const,
      amountRial: item.amountRial,
    })),
    ...catalog.questionBanks.map((item) => ({
      name: item.product.title,
      description: item.product.description,
      url: absoluteUrl(item.href),
      schemaType: "Product" as const,
      amountRial: item.amountRial,
    })),
    ...catalog.videoCourses.map((item) => ({
      name: item.course.title,
      description: item.course.description,
      url: absoluteUrl(item.href),
      schemaType: "Course" as const,
      amountRial: item.product?.prices?.[0]?.amountRial ?? null,
    })),
    ...catalog.mixedBundles.map((item) => ({
      name: item.product.title,
      description: item.product.description,
      url: absoluteUrl("/products"),
      schemaType: "Product" as const,
      amountRial: item.amountRial,
    })),
  ];

  const productsFaqSchema = faqSchemaFromPairs([...PRODUCTS_FAQS], absoluteUrl("/products"));

  const structured = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${absoluteUrl("/products")}#webpage`,
      name: "محصولات کنکور کامپیوتر؛ دوره‌های ویدیویی، جزوه‌ها و بانک تست",
      description:
        "فهرست کامل محصولات آموزشی کنکور ارشد و دکتری کامپیوتر شامل جزوه‌های تخصصی، دوره‌های ویدیویی درس‌نامه و حل تست و بانک تست کامل.",
      url: absoluteUrl("/products"),
      inLanguage: "fa-IR",
      isPartOf: { "@id": absoluteUrl("/#website") },
      ...(listItems.length > 0
        ? {
            mainEntity: {
              "@type": "ItemList",
              name: "محصولات آموزشی کنکور کامپیوتر",
              numberOfItems: listItems.length,
              itemListElement: listItems.map((entry, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: entry.name,
                url: entry.url,
                item: {
                  "@type": entry.schemaType,
                  name: entry.name,
                  ...(entry.description ? { description: entry.description } : {}),
                  url: entry.url,
                  ...(entry.schemaType === "Course"
                    ? { provider: { "@id": absoluteUrl("/#organization") } }
                    : { brand: { "@id": absoluteUrl("/#organization") } }),
                  ...(entry.amountRial !== null
                    ? {
                        offers: {
                          "@type": "Offer",
                          price: String(entry.amountRial),
                          priceCurrency: "IRR",
                          availability: "https://schema.org/InStock",
                          url: entry.url,
                        },
                      }
                    : {}),
                },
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
        { "@type": "ListItem", position: 2, name: "محصولات", item: absoluteUrl("/products") },
      ],
    },
    ...(productsFaqSchema ? [productsFaqSchema] : []),
  ];

  const tabs: ProductTabMeta[] = [
    { key: "all", label: "همهٔ محصولات", count: catalog.totalCount },
    ...(catalog.handouts.length > 0 ? [{ key: "handouts" as const, label: "جزوه‌ها", count: catalog.handouts.length }] : []),
    ...(catalog.questionBanks.length > 0 ? [{ key: "banks" as const, label: "بانک تست", count: catalog.questionBanks.length }] : []),
    ...(catalog.videoCourses.length > 0 ? [{ key: "courses" as const, label: "دوره‌های ویدیویی", count: catalog.videoCourses.length }] : []),
    ...(catalog.mixedBundles.length > 0 ? [{ key: "bundles" as const, label: "بسته‌های ترکیبی", count: catalog.mixedBundles.length }] : []),
  ];

  const handoutsSection =
    catalog.handouts.length > 0 ? (
      <section className="pr-sec" id="handouts" aria-labelledby="pr-handouts-title">
        <header className="pr-sec-head">
          <div>
            <p className="pr-sec-kicker">جزوهٔ تخصصی PDF</p>
            <h2 id="pr-handouts-title">
              جزوه‌ها و منابع تألیفی
              <small>{toPersianDigits(catalog.handouts.length)} محصول</small>
            </h2>
            <p className="pr-sec-desc">
              برای مقایسه، سرفصل‌ها و تعداد فصل‌های هر جزوه را ببین. اگر جزوه نمونهٔ رایگان داشته باشد، می‌توانی آن را از حساب کاربری دریافت کنی.
            </p>
          </div>
          <Link className="pr-sec-link" href="/resources">
            همهٔ جزوه‌ها و منابع ←
          </Link>
        </header>

        <div className="pr-spotlight-list">
          {catalog.handouts.map((item) => {
            const tone = item.subjectSlug ? SUBJECT_TONE[item.subjectSlug] ?? "blue" : "blue";
            return (
              <article className="pr-spotlight" data-tone={tone} key={item.product.id}>
                <div className="pr-sp-main">
                  <div className="pr-sp-top">
                    <span className="pr-sp-icon" aria-hidden="true">
                      {item.subjectSlug ? <SubjectGlyph slug={item.subjectSlug} /> : <Glyph name="doc" />}
                    </span>
                    <span className="pr-sp-badge">
                      <Glyph name="book" />
                      جزوهٔ PDF قابل دانلود
                    </span>
                    {item.sampleSlug && (
                      <span className="pr-sp-trial">
                        <Glyph name="spark" />
                        دارای فصل نمونهٔ رایگان
                      </span>
                    )}
                  </div>

                  <h3 className="pr-sp-title">
                    <Link href={item.href}>{item.product.title}</Link>
                  </h3>
                  <p className="pr-sp-desc">{item.product.description}</p>

                  <ul className="pr-sp-points">
                    <li>
                      <Glyph name="checkCircle" />
                      <span>فایل PDF کامل با امکان دانلود مستقیم از داخل پروفایل دانشجو</span>
                    </li>
                    <li>
                      <Glyph name="checkCircle" />
                      <span>پس از تهیه به ادمین کانال تلگرام <bdi dir="ltr">@kunkurcomputer</bdi> پیام دهید تا در پروفایل شما درج شود.</span>
                    </li>
                    {item.sampleSlug && (
                      <li>
                        <Glyph name="checkCircle" />
                        <span>پیش از خرید می‌توانید فصل نمونهٔ رایگان را دانلود و بررسی کنید.</span>
                      </li>
                    )}
                  </ul>
                </div>

                <aside className="pr-sp-buy" aria-label={`تهیهٔ ${item.product.title}`}>
                  <div className="pr-price-block">
                    <span className="pr-price-label">قیمت محصول</span>
                    {item.amountRial !== null ? (
                      <>
                        <div className="pr-price-main tnum">
                          <PriceTag amountRial={item.amountRial} compareAtRial={item.compareAtRial} />
                        </div>
                        <span className="pr-price-toman tnum">معادل {formatToman(item.amountRial)}</span>
                      </>
                    ) : (
                      <span className="pr-price-main">فروش به‌زودی</span>
                    )}
                  </div>

                  <div className="pr-sp-actions">
                    {item.amountRial !== null ? (
                      <AddToCartButton productId={item.product.id} title={item.product.title} amountRial={item.amountRial} />
                    ) : (
                      <Link className="ds-btn ds-btn-primary" href={item.href}>
                        مشاهدهٔ جزئیات جزوه
                      </Link>
                    )}

                    <div className="pr-sp-sublinks">
                      <Link className="pr-sp-sublink" href={item.href}>
                        <span>توضیحات کامل و سرفصل‌ها</span>
                        <span aria-hidden="true">←</span>
                      </Link>
                      {item.sampleSlug && (
                        <Link className="pr-sp-sublink" href={`/account/library/${item.sampleSlug}`}>
                          <span>نمونهٔ رایگان در حساب کاربری</span>
                          <span aria-hidden="true">←</span>
                        </Link>
                      )}
                    </div>
                  </div>
                </aside>
              </article>
            );
          })}
        </div>
      </section>
    ) : null;

  const banksSection =
    catalog.questionBanks.length > 0 ? (
      <section className="pr-sec" id="question-bank" aria-labelledby="pr-bank-title">
        <header className="pr-sec-head">
          <div>
            <p className="pr-sec-kicker">تمرین و آزمون فصل‌به‌فصل</p>
            <h2 id="pr-bank-title">
              بانک تست کنکور کامپیوتر
              <small>{toPersianDigits(catalog.questionBanks.length)} بسته</small>
            </h2>
            <p className="pr-sec-desc">
              درس و فصل را انتخاب کن، تست‌های سال‌های قبل را بزن و برای مرور، سؤال‌های اشتباهت را نگه دار.
            </p>
          </div>
          <Link className="pr-sec-link" href="/questions/subjects">
            ورود به بانک تست ←
          </Link>
        </header>

        <div className="pr-spotlight-list">
          {catalog.questionBanks.map((item) => (
            <article className="pr-spotlight" data-tone="teal" key={item.product.id}>
              <div className="pr-sp-main">
                <div className="pr-sp-top">
                  <span className="pr-sp-icon" aria-hidden="true">
                    <Glyph name="target" />
                  </span>
                  <span className="pr-sp-badge">
                    <Glyph name="list" />
                    {item.isFullBank ? `بستهٔ کامل · ${toPersianDigits(item.subjectCodes.length)} درس` : "بانک تست تک‌درس"}
                  </span>
                  {trialHint && (
                    <span className="pr-sp-trial">
                      <Glyph name="bolt" />
                      {trialHint}
                    </span>
                  )}
                </div>

                <h3 className="pr-sp-title">
                  <Link href={item.href}>{item.product.title}</Link>
                </h3>
                <p className="pr-sp-desc">{item.product.description}</p>

                {item.totalQuestions > 0 && (
                  <ul className="pr-sp-metrics">
                    <li>
                      <strong className="tnum">{fa(item.totalQuestions)}</strong>
                      <span>تست در مجموع</span>
                    </li>
                    {item.solvedQuestions > 0 && (
                      <li>
                        <strong className="tnum">{fa(item.solvedQuestions)}</strong>
                        <span>تست با پاسخ تشریحی</span>
                      </li>
                    )}
                    <li>
                      <strong className="tnum">{toPersianDigits(item.subjectCodes.length)}</strong>
                      <span>درس در این بسته</span>
                    </li>
                  </ul>
                )}

                <ul className="pr-sp-points">
                  <li>
                    <Glyph name="checkCircle" />
                    <span>با خرید این بسته، همهٔ تست‌های درس‌های زیر برایت باز می‌شوند.</span>
                  </li>
                  <li>
                    <Glyph name="checkCircle" />
                    <span>فیلتر فصل‌به‌فصل، مرور غلط‌ها، نشان‌گذاری و ساخت آزمون زمان‌دار شخصی</span>
                  </li>
                </ul>

                {item.subjects.length > 0 && (
                  <div className="pr-sp-subjects" aria-label="درس‌های شامل این بسته">
                    {item.subjects.map((subject) => (
                      <Link
                        className="pr-subj-chip"
                        href={`/questions/subjects/${subject.code}`}
                        key={subject.code}
                      >
                        <SubjectGlyph slug={subject.code} />
                        <span>{subject.title}</span>
                        {subject.count > 0 && <small className="tnum">{fa(subject.count)}</small>}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <aside className="pr-sp-buy" aria-label={`تهیهٔ ${item.product.title}`}>
                <div className="pr-price-block">
                  <span className="pr-price-label">قیمت بسته</span>
                  {item.amountRial !== null ? (
                    <>
                      <div className="pr-price-main tnum">
                        <PriceTag amountRial={item.amountRial} compareAtRial={item.compareAtRial} />
                      </div>
                      <span className="pr-price-toman tnum">معادل {formatToman(item.amountRial)}</span>
                    </>
                  ) : (
                    <span className="pr-price-main">فروش به‌زودی</span>
                  )}
                </div>

                <div className="pr-sp-actions">
                  {item.amountRial !== null ? (
                    <AddToCartButton productId={item.product.id} title={item.product.title} amountRial={item.amountRial} />
                  ) : (
                    <Link className="ds-btn ds-btn-primary" href={item.href}>
                      مشاهدهٔ بانک تست
                    </Link>
                  )}

                  <div className="pr-sp-sublinks">
                    <Link className="pr-sp-sublink" href={item.href}>
                      <span>فهرست درس‌ها و فصل‌ها</span>
                      <span aria-hidden="true">←</span>
                    </Link>
                    {(state.bankCounts?.samples ?? 0) > 0 && (
                      <Link className="pr-sp-sublink" href="/questions?sample=1">
                        <span>تست‌های رایگان بانک سؤال</span>
                        <span aria-hidden="true">←</span>
                      </Link>
                    )}
                    <Link className="pr-sp-sublink" href="/questions/build">
                      <span>ساخت آزمون زمان‌دار</span>
                      <span aria-hidden="true">←</span>
                    </Link>
                  </div>
                </div>
              </aside>
            </article>
          ))}
        </div>
      </section>
    ) : null;

  const coursesSection =
    catalog.videoCourses.length > 0 ? (
      <section className="pr-sec" id="video-courses" aria-labelledby="pr-courses-title">
        <header className="pr-sec-head">
          <div>
            <p className="pr-sec-kicker">کلاس ویدیویی درس‌به‌درس</p>
            <h2 id="pr-courses-title">
              دوره‌های ویدیویی
              <small>{toPersianDigits(catalog.videoCourses.length)} دوره</small>
            </h2>
            <p className="pr-sec-desc">
              مدت تدریس، سرفصل‌ها و قیمت دوره‌های درس‌نامه و حل تست را مقایسه کن. هر دوره‌ای که جلسهٔ آزاد داشته باشد، پیوند نمونهٔ رایگان دارد.
            </p>
          </div>
          <Link className="pr-sec-link" href="/courses">
            صفحهٔ کامل دوره‌ها ←
          </Link>
        </header>

        <div className="pr-course-grid">
          {catalog.videoCourses.map((item, index) => (
            <CourseCard item={item} key={item.course.slug} headingLevel={3} priority={index < 2} withCart />
          ))}
        </div>
      </section>
    ) : null;

  const bundlesSection =
    catalog.mixedBundles.length > 0 ? (
      <section className="pr-sec" id="bundles" aria-labelledby="pr-bundles-title">
        <header className="pr-sec-head">
          <div>
            <p className="pr-sec-kicker">پکیج‌های ترکیبی</p>
            <h2 id="pr-bundles-title">
              بسته‌های ویژه
              <small>{toPersianDigits(catalog.mixedBundles.length)} بسته</small>
            </h2>
          </div>
        </header>

        <div className="pr-spotlight-list">
          {catalog.mixedBundles.map((item) => (
            <article className="pr-spotlight" data-tone="violet" key={item.product.id}>
              <div className="pr-sp-main">
                <div className="pr-sp-top">
                  <span className="pr-sp-icon" aria-hidden="true">
                    <Glyph name="layers" />
                  </span>
                  <span className="pr-sp-badge">بستهٔ ترکیبی</span>
                </div>
                <h3 className="pr-sp-title">{item.product.title}</h3>
                <p className="pr-sp-desc">{item.product.description}</p>
              </div>
              <aside className="pr-sp-buy">
                <div className="pr-price-block">
                  <span className="pr-price-label">قیمت بسته</span>
                  {item.amountRial !== null ? (
                    <>
                      <div className="pr-price-main tnum">
                        <PriceTag amountRial={item.amountRial} compareAtRial={item.compareAtRial} />
                      </div>
                      <span className="pr-price-toman tnum">معادل {formatToman(item.amountRial)}</span>
                    </>
                  ) : (
                    <span className="pr-price-main">فروش به‌زودی</span>
                  )}
                </div>
                {item.amountRial !== null && <AddToCartButton productId={item.product.id} title={item.product.title} amountRial={item.amountRial} />}
              </aside>
            </article>
          ))}
        </div>
      </section>
    ) : null;

  const categories = ([
    { visible: handoutsSection, href: "#handouts", icon: "book", title: "جزوه‌های تخصصی", hint: "فایل PDF برای مطالعه و مرور" },
    { visible: banksSection, href: "#question-bank", icon: "target", title: "بانک تست", hint: "تمرین فصل‌به‌فصل و ساخت آزمون" },
    { visible: coursesSection, href: "#video-courses", icon: "play", title: "دوره‌های ویدیویی", hint: "درس‌نامه و حل تست فصل‌به‌فصل" },
    { visible: bundlesSection, href: "#bundles", icon: "gift", title: "بسته‌های ویژه", hint: "محصولات ترکیبی" },
  ] as const).filter((entry) => entry.visible);

  return (
    <main className="pr">
      <StructuredData data={structured} />

      <header className="pr-hero">
        <div className="pr-wrap pr-hero-inner">
          <div>
            <nav className="pr-crumbs" aria-label="مسیر صفحه">
              <Link href="/">خانه</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">محصولات</span>
            </nav>
            <h1>محصولات کنکور کامپیوتر (اول رایگان، بعد خرید کم‌هزینه)</h1>
            <p className="pr-lede">
              اینجا مجبور به خرید کورکورانه یا پکیج‌های سنگین نیستی: <b>اول رایگان امتحان کن</b> (جلسه‌های نمونهٔ ویدیویی، فصل نمونهٔ جزوه‌ها و تست‌های رایگان)، بعد اگر راضی بودی فقط همان <b>تک‌درس یا بانک تست</b> مورد نیازت را با <b>حداقل هزینه</b> تهیه کن.
            </p>
            {catalog.totalCount > 0 && (
              <p className="pr-hero-stats tnum">
                <span>{toPersianDigits(catalog.totalCount)} محصول</span>
                {catalog.videoCourses.length > 0 && <span>{toPersianDigits(catalog.videoCourses.length)} دورهٔ ویدیویی</span>}
                {bankTotalQuestions > 0 && <span>{fa(bankTotalQuestions)} تست کنکور</span>}
              </p>
            )}
          </div>

          {categories.length > 0 && (
            <ul className="pr-pillars" aria-label="دسته‌بندی‌های اصلی محصولات">
              {categories.map((category) => (
                <li key={category.href}>
                  <a className="pr-pillar" href={category.href}>
                    <span className="pr-pillar-ico">
                      <Icon3D name={category.icon} size={32} />
                    </span>
                    <span className="pr-pillar-text">
                      <strong>{category.title}</strong>
                      <small>{category.hint}</small>
                    </span>
                    <span className="pr-pillar-go">مشاهده ←</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </header>

      {state.unavailable ? (
        <div className="pr-wrap pr-sections">
          <EmptyState
            title="فهرست محصولات فعلاً در دسترس نیست"
            description="اتصال به سرویس محصولات برقرار نشد؛ چند لحظهٔ دیگر دوباره امتحان کن."
          />
        </div>
      ) : catalog.totalCount === 0 ? (
        <div className="pr-wrap pr-sections">
          <EmptyState
            title="هنوز محصول فعالی ثبت نشده است"
            description="به‌زودی دوره‌ها، جزوه‌ها و بانک تست در این صفحه قرار می‌گیرند."
          />
        </div>
      ) : (
        <ProductsFilterShell
          tabs={tabs}
          handoutsSection={handoutsSection}
          banksSection={banksSection}
          coursesSection={coursesSection}
          bundlesSection={bundlesSection}
        />
      )}

      <div className="pr-wrap" style={{ paddingBottom: "clamp(2.5rem, 5vw, 4rem)", display: "grid", gap: "1.25rem" }}>
        <section className="pr-help" aria-labelledby="pr-free-first-title" style={{ display: "grid", gap: "0.75rem" }}>
          <div>
            <h2 id="pr-free-first-title" style={{ margin: 0 }}>قبل از خرید، اول کاملاً رایگان امتحان کن و شواهد واقعی را ببین</h2>
            <p style={{ margin: "0.4rem 0 0", lineHeight: 1.8 }}>
              نمی‌خواهی ریسک کنی؟ اول ویدیوهای رایگان، تست‌های نمونه و نظر صوتی دانشجوی دکتری میشیگان‌تک آمریکا (نمرهٔ A بالای ۹۴٪ از دورهٔ نظریهٔ زبان‌ها) را ببین و اگر راضی بودی فقط تک‌درس مورد نیازت را با حداقل هزینه بخر.
            </p>
          </div>
          <div className="pr-help-actions" style={{ flexWrap: "wrap" }}>
            <Link className="ds-btn ds-btn-secondary" href="/evidence#bahmani-michigan-tech">
              شاهد صوتی PhD میشیگان‌تک و همایش اپلای
            </Link>
            <Link className="ds-btn ds-btn-secondary" href="/guides/master-computer-free-courses-and-self-study-1406">
              راهنمای قبولی خودخوان و منابع ۱۰۰٪ رایگان ۱۴۰۶
            </Link>
            <Link className="ds-btn ds-btn-secondary" href="/free-videos">
              ۱۶ فیلم رایگان و جلسه‌های نمونه
            </Link>
            <Link className="ds-btn ds-btn-secondary" href="/questions/subjects">
              تمرین رایگان تست‌های کنکور
            </Link>
          </div>
        </section>

        <section className="pr-help" aria-labelledby="pr-faq-title" style={{ display: "grid", gap: "0.75rem" }}>
          <h2 id="pr-faq-title" style={{ margin: 0 }}>پرسش‌های پرتکرار دربارهٔ خرید و استفادهٔ رایگان از محصولات</h2>
          {PRODUCTS_FAQS.map((item) => (
            <details key={item.question} open={item === PRODUCTS_FAQS[0]} style={{ borderBottom: "1px solid var(--border, #e2e8f0)", paddingBottom: "0.65rem" }}>
              <summary style={{ cursor: "pointer", fontWeight: 700, lineHeight: 1.8 }}>{item.question}</summary>
              <p style={{ margin: "0.45rem 0 0", lineHeight: 1.9 }}>{item.answer}</p>
            </details>
          ))}
        </section>

        <section className="pr-help" aria-labelledby="pr-help-title">
          <div>
            <h2 id="pr-help-title">سؤالی دربارهٔ انتخاب یا فعال‌سازی محصول داری؟</h2>
            <p>
              بعد از ثبت سفارش، راهنمای پرداخت کارت‌به‌کارت همان‌جا نمایش داده می‌شود و پس از تأیید، دسترسی در پروفایلت فعال می‌شود. اگر پیش از
              خرید یا بعد از تهیه به راهنمایی نیاز داری، با ما در ارتباط باش.
            </p>
          </div>
          <div className="pr-help-actions">
            <a className="ds-btn ds-btn-primary" href={TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
              پشتیبانی تلگرام @kunkurcomputer
            </a>
            <Link className="ds-btn ds-btn-secondary" href="/consultations">
              مشاورهٔ انتخاب مسیر
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
