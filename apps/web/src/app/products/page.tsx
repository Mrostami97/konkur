import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "../../lib/api";
import { formatRial, formatToman, toPersianDigits } from "../../lib/format";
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

export const revalidate = 60;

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
    title: "محصولات کنکور کامپیوتر؛ دوره‌ها، جزوه‌ها و بانک تست",
    description:
      "فهرست کامل محصولات آموزشی کنکور ارشد و دکتری کامپیوتر: جزوهٔ سیستم عامل ۱۴۰۶، دوره‌های ویدیویی درس‌نامه و حل تست، و بانک تست کامل با پاسخ تشریحی.",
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
          : `${toPersianDigits(pct)}٪ سؤال‌ها`;
  return `${toPersianDigits(trial.days)} روز دسترسی رایگان به ${scope} قبل از خرید`;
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
    ...catalog.handouts.map((item) => ({ name: item.product.title, url: absoluteUrl(item.href) })),
    ...catalog.questionBanks.map((item) => ({ name: item.product.title, url: absoluteUrl(item.href) })),
    ...catalog.videoCourses.map((item) => ({ name: item.course.title, url: absoluteUrl(item.href) })),
    ...catalog.mixedBundles.map((item) => ({ name: item.product.title, url: absoluteUrl("/products") })),
  ];

  const structured = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${absoluteUrl("/products")}#webpage`,
      name: "محصولات کنکور کامپیوتر؛ دوره‌های ویدیویی، جزوهٔ سیستم عامل و بانک تست",
      description:
        "فهرست کامل محصولات آموزشی کنکور ارشد و دکتری کامپیوتر شامل جزوهٔ سیستم عامل، دوره‌های ویدیویی درس‌نامه و حل تست و بانک تست کامل.",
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
              جزوه‌های تألیفی مطابق رفرنس و کنکور ۱۴۰۶ با امکان مشاهدهٔ فصل نمونهٔ رایگان پیش از خرید و دانلود مستقیم PDF از پروفایل کاربری.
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
                          <span>دانلود نمونهٔ رایگان</span>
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
              دسترسی کامل به سؤالات کنکور ارشد و دکتری کامپیوتر به تفکیک درس و فصل، همراه با کلید، پاسخ تشریحی گام‌به‌گام و آزمون‌ساز شخصی.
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
                      <span>تست کنکور ارشد و دکتری</span>
                    </li>
                    {item.solvedQuestions > 0 && (
                      <li>
                        <strong className="tnum">{fa(item.solvedQuestions)}</strong>
                        <span>تست با پاسخ تشریحی</span>
                      </li>
                    )}
                    <li>
                      <strong className="tnum">{toPersianDigits(item.subjectCodes.length)}</strong>
                      <span>درس مطابق سرفصل ۱۴۰۶</span>
                    </li>
                  </ul>
                )}

                <ul className="pr-sp-points">
                  <li>
                    <Glyph name="checkCircle" />
                    <span>باز شدن ۱۰۰٪ سؤال‌ها همراه با پاسخ تشریحی کامل، نکته و راه سریع</span>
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
                      <span>مرور درس‌ها و تست‌های رایگان</span>
                      <span aria-hidden="true">←</span>
                    </Link>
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
              دوره‌های ویدیویی درس‌نامه (از پایه تا پیشرفته) و حل تست کنکور ارشد و دکتری، فصل‌به‌فصل همراه با جلسات نمونهٔ رایگان و جزوهٔ دوره.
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
                    <span className="pr-price-main">{formatRial(0)}</span>
                  )}
                </div>
                {item.amountRial !== null && <AddToCartButton productId={item.product.id} title={item.product.title} amountRial={item.amountRial} />}
              </aside>
            </article>
          ))}
        </div>
      </section>
    ) : null;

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
            <p className="pr-kicker">فروشگاه محصولات آموزشی</p>
            <h1>همهٔ محصولات کنکور کامپیوتر در یک جا</h1>
            <p className="pr-lede">
              از <b>جزوهٔ سیستم عامل</b> و <b>دوره‌های ویدیویی درس‌نامه و حل تست</b> تا <b>بانک تست کامل</b> کنکور ارشد و دکتری؛ قیمت،
              محتوا و نمونهٔ رایگان هر محصول را یک‌جا ببین و مستقیم تهیه کن.
            </p>
            {catalog.totalCount > 0 && (
              <p className="pr-hero-stats tnum">
                <span>{toPersianDigits(catalog.totalCount)} محصول فعال</span>
                {catalog.videoCourses.length > 0 && <span>{toPersianDigits(catalog.videoCourses.length)} دورهٔ ویدیویی</span>}
                {bankTotalQuestions > 0 && <span>{fa(bankTotalQuestions)} تست کنکور</span>}
              </p>
            )}
          </div>

          <ul className="pr-pillars" aria-label="دسته‌بندی‌های اصلی محصولات">
            <li>
              <a className="pr-pillar" href="#handouts">
                <span className="pr-pillar-ico">
                  <Icon3D name="book" size={32} priority />
                </span>
                <span className="pr-pillar-text">
                  <strong>جزوهٔ سیستم عامل و جزوه‌ها</strong>
                  <small>PDF کامل و قابل دانلود با نمونهٔ رایگان فصل ۲</small>
                </span>
                <span className="pr-pillar-go">مشاهده ←</span>
              </a>
            </li>
            <li>
              <a className="pr-pillar" href="#question-bank">
                <span className="pr-pillar-ico">
                  <Icon3D name="target" size={32} priority />
                </span>
                <span className="pr-pillar-text">
                  <strong>بانک تست کامل</strong>
                  <small>
                    {bankTotalQuestions > 0 ? `${fa(bankTotalQuestions)} تست فصل‌به‌فصل با پاسخ تشریحی` : "تست‌های کنکور با پاسخ تشریحی"}
                  </small>
                </span>
                <span className="pr-pillar-go">مشاهده ←</span>
              </a>
            </li>
            <li>
              <a className="pr-pillar" href="#video-courses">
                <span className="pr-pillar-ico">
                  <Icon3D name="play" size={32} priority />
                </span>
                <span className="pr-pillar-text">
                  <strong>دوره‌های ویدیویی</strong>
                  <small>
                    {catalog.videoCourses.length > 0
                      ? `${toPersianDigits(catalog.videoCourses.length)} دورهٔ درس‌نامه و حل تست با تخفیف`
                      : "درس‌نامه و حل تست فصل‌به‌فصل"}
                  </small>
                </span>
                <span className="pr-pillar-go">مشاهده ←</span>
              </a>
            </li>
          </ul>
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

      <div className="pr-wrap" style={{ paddingBottom: "clamp(2.5rem, 5vw, 4rem)" }}>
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
