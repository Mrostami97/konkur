import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AdmissionsJourney } from "../../components/AdmissionsJourney";
import { CiteDataBox } from "../../components/CiteDataBox";
import { ComingSoon } from "../../components/ComingSoon";
import { PublicServiceError } from "../../components/PublicContent";
import { StructuredData } from "../../components/StructuredData";
import { apiGetPublic } from "../../lib/api";
import { EXAM_SETS } from "../../lib/admissions";
import { formatPersianNumber, toPersianDigits } from "../../lib/format";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { absoluteUrl, datasetCreator, pageMetadata } from "../../lib/seo";
import { ChoiceFinder, type FinderFilters } from "./ChoiceFinder";
import { packCatalogRows, type CatalogRow } from "./catalog-codec";
import { ChoiceHeroArt } from "./ChoiceHeroArt";
import "./admissions.css";

type SearchParams = Record<string, string | string[] | undefined>;

interface PublicSource {
  title: string;
  publisher: string;
  canonicalUrl: string;
  checkedAt: string;
}

interface Catalog {
  examYear: number | null;
  source: PublicSource | null;
  programs: {
    id: string;
    code: string;
    title: string;
    examSetCode: string | null;
    coefficientGroup: number | null;
    orientation: string | null;
    period: CatalogRow["period"] | null;
    location: string | null;
    city: string | null;
    gender: CatalogRow["gender"];
    university: { code: string; title: string };
    selectionCode: string | null;
    capacity: number;
    notes: string | null;
  }[];
}

// The admissions catalog changes at most once per exam cycle and is cleared
// immediately by /internal/revalidate; React.cache() also deduplicates the
// generateMetadata + page render calls on the same request.
const CATALOG_REVALIDATE = 3600;
const loadCatalog = cache(async (degree: "master" | "phd" = "master") => {
  try {
    return {
      catalog: await apiGetPublic<Catalog>(`/admissions/catalog?degree=${degree}`, { revalidate: CATALOG_REVALIDATE }),
      unavailable: false,
    };
  } catch {
    return { catalog: null, unavailable: true };
  }
});

const first = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value) ?? "";

function degreeFrom(searchParams: SearchParams): "master" | "phd" {
  return first(searchParams.degree).toLowerCase() === "phd" ? "phd" : "master";
}

function filtersFrom(searchParams: SearchParams): FinderFilters {
  return {
    set: first(searchParams.set),
    group: first(searchParams.group),
    orientation: first(searchParams.o),
    periods: first(searchParams.period).split(",").filter(Boolean),
    city: first(searchParams.city),
    gender: first(searchParams.gender),
    query: first(searchParams.q),
    sort: first(searchParams.sort),
  };
}

export async function generateMetadata({ searchParams: pending }: { searchParams: Promise<SearchParams> }): Promise<Metadata> {
  const searchParams = await pending;
  const degree = degreeFrom(searchParams);
  const { catalog, unavailable } = await loadCatalog(degree);
  // One indexable page: a filtered view is the same list.
  const noIndex = Object.keys(searchParams).length > 0 || unavailable || !catalog?.programs.length;
  const year = catalog?.examYear ? toPersianDigits(catalog.examYear) : "";
  return pageMetadata({
    title:
      degree === "phd"
        ? `انتخاب رشتهٔ دکتری کامپیوتر ۱۴۰۶${year ? `؛ کدها و ظرفیت‌ها (${year})` : ""}`
        : `انتخاب رشتهٔ کنکور کامپیوتر${year ? `؛ کدها و ظرفیت‌های ارشد ${year}` : ""}`,
    description:
      degree === "phd"
        ? "وضعیت کد رشته‌محل‌ها و ظرفیت‌های دکتری مهندسی کامپیوتر (۲۳۵۴)، IT (۲۳۵۸) و علوم کامپیوتر (۲۲۴۷) ۱۴۰۶ بر پایهٔ دفترچهٔ رسمی سازمان سنجش."
        : "همهٔ کدهای رشته‌محل ارشد مهندسی کامپیوتر، IT و علوم کامپیوتر از دفترچهٔ انتخاب رشته: فیلتر بر اساس گرایش، دوره، شهر و جنسیت، و ساختن فهرست انتخاب‌ها به ترتیب.",
    path: "/programs",
    noIndex,
  });
}

const PROGRAMS_FAQS = [
  {
    question: "کل ظرفیت پذیرش کنکور ارشد کامپیوتر، IT و علوم کامپیوتر در دفترچهٔ رسمی چقدر است؟",
    answer:
      "بر پایهٔ آخرین دفترچهٔ رسمی انتخاب رشتهٔ سازمان سنجش (۱۴۰۵)، مجموعاً ۶۸۵ کدرشته‌محل با ۶٬۸۹۰ نفر ظرفیت در دوره‌های روزانه، نوبت دوم (شبانه)، پردیس خودگردان، پیام‌نور، مجازی و غیرانتفاعی برای مهندسی کامپیوتر (۱۲۷۷)، فناوری اطلاعات (۱۲۷۶) و علوم کامپیوتر (۱۲۰۹) ارائه شده است.",
  },
  {
    question: "آیا کد رشته‌محل‌های ارشد ۱۴۰۵ برای برنامه‌ریزی کنکور ارشد ۱۴۰۶ قابل استنادند؟",
    answer:
      "بله؛ هرچند سازمان سنجش کدهای عددی هر سال را هنگام انتشار دفترچهٔ انتخاب رشتهٔ جدید شماره‌گذاری مجدد می‌کند، اما فهرست دانشگاه‌ها، گرایش‌ها، دوره‌ها و حدود ظرفیت هر دانشگاه بهترین مبنای برنامه‌ریزی برای ارشد ۱۴۰۶ است و به محض انتشار دفترچهٔ جدید به‌روزرسانی می‌شود.",
  },
  {
    question: "تفاوت دورهٔ روزانه، نوبت دوم (شبانه) و پردیس خودگردان در انتخاب رشته چیست؟",
    answer:
      "دورهٔ روزانه رایگان است اما انصراف یا عدم ثبت‌نام در آن محرومیت از کنکور سال بعد دارد؛ دورهٔ نوبت دوم (شبانه) و پردیس خودگردان شهریه‌پردازند، کلاس و مدرک یکسان با همان دانشگاه دارند و عدم ثبت‌نام در آن‌ها محرومیت روزانه ایجاد نمی‌کند.",
  },
  {
    question: "چطور بفهمم با رتبه‌ام در کدام یک از این ۶۸۵ کد رشته‌محل شانس قبولی دارم؟",
    answer:
      "کافی است رتبه‌ات را در ابزار رایگان شبیه‌ساز انتخاب رشته (/selection-simulator) یا صفحهٔ مقایسهٔ دانشگاه‌ها (/universities) وارد کنی تا انتخاب‌های خوش‌بینانه، منطقی و مطمئن را بر پایهٔ ۱٬۹۸۲ کارنامهٔ واقعی ببینی.",
  },
] as const;

export default async function ProgramsPage({ searchParams: pending }: { searchParams: Promise<SearchParams> }) {
  const searchParams = await pending;
  const degree = degreeFrom(searchParams);
  const { catalog, unavailable } = await loadCatalog(degree);

  if (unavailable || !catalog) {
    return (
      <main className="page-container">
        <PublicServiceError label="فهرست رشته‌محل‌ها" />
      </main>
    );
  }

  const rows: CatalogRow[] = catalog.programs
    // Sets the site has labels for; a new set (PhD, say) needs its entry in EXAM_SETS.
    .filter((program) => EXAM_SETS.some((set) => set.code === program.examSetCode) && program.period && program.selectionCode)
    .map((program) => ({
      id: program.id,
      code: program.code,
      set: program.examSetCode!,
      group: program.coefficientGroup ?? 0,
      orientation: program.orientation ?? program.title,
      period: program.period!,
      university: program.university.title,
      universityCode: program.university.code,
      city: program.city ?? "",
      location: program.location ?? "",
      gender: program.gender,
      capacity: program.capacity,
      selectionCode: program.selectionCode!,
      notes: program.notes ?? "",
    }));
  const year = catalog.examYear ?? 0;
  const totalSeats = rows.reduce((sum, row) => sum + row.capacity, 0);

  return (
    <main className="af-page">
      <StructuredData
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            "@id": `${absoluteUrl("/programs")}#webpage`,
            name: "انتخاب رشتهٔ کنکور کامپیوتر؛ کدها و ظرفیت‌های رشته‌محل",
            description: "جست‌وجوی کد رشته‌محل‌ها، ظرفیت دانشگاه‌ها و گرایش‌های کارشناسی ارشد و دکتری مهندسی کامپیوتر، فناوری اطلاعات و علوم کامپیوتر بر اساس دفترچهٔ رسمی.",
            url: absoluteUrl("/programs"),
            inLanguage: "fa-IR",
            isPartOf: { "@id": absoluteUrl("/#website") },
            mainEntity: { "@id": `${absoluteUrl("/programs")}#app` },
          },
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "@id": `${absoluteUrl("/programs")}#app`,
            name: "انتخاب رشتهٔ کنکور کامپیوتر",
            url: absoluteUrl("/programs"),
            applicationCategory: "EducationalApplication",
            operatingSystem: "Web",
            inLanguage: "fa-IR",
            isAccessibleForFree: true,
            isPartOf: { "@id": absoluteUrl("/#website") },
            publisher: { "@id": absoluteUrl("/#organization") },
            offers: {
              "@type": "Offer",
              price: "0",
              priceCurrency: "IRR",
              availability: "https://schema.org/InStock",
            },
          },
          ...(rows.length > 0
            ? [
                {
                  "@context": "https://schema.org",
                  "@type": "Dataset",
                  "@id": `${absoluteUrl("/programs")}#dataset`,
                  name: `کد رشته‌محل‌ها و ظرفیت‌های ارشد کامپیوتر، IT و علوم کامپیوتر ${toPersianDigits(year)}`,
                  description: `${formatPersianNumber(rows.length)} کد رشته‌محل و ${formatPersianNumber(totalSeats)} نفر ظرفیت از دفترچهٔ رسمی انتخاب رشتهٔ کارشناسی ارشد سازمان سنجش.`,
                  url: absoluteUrl("/programs"),
                  inLanguage: "fa-IR",
                  isAccessibleForFree: true,
                  license: absoluteUrl("/source-policy"),
                  identifier: "https://doi.org/10.5281/zenodo.25452641",
                  sameAs: [
                    "https://zenodo.org/records/25452641",
                    "https://huggingface.co/datasets/error1997/iran-cs-admissions-1405-capacities",
                    "https://www.kaggle.com/datasets/muhammadrostami/iran-cs-1405-capacities-685-and-rank-medians",
                    "https://github.com/Mrostami97/iran-cs-admissions-1405-open-data",
                  ],
                  creator: datasetCreator(),
                  ...(catalog.source ? { citation: catalog.source.canonicalUrl } : {}),
                },
              ]
            : []),
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "خانه", item: absoluteUrl("/") },
              { "@type": "ListItem", position: 2, name: "انتخاب رشته", item: absoluteUrl("/admissions") },
              { "@type": "ListItem", position: 3, name: "کدها و ظرفیت‌های رشته‌محل", item: absoluteUrl("/programs") },
            ],
          },
          ...(faqSchemaFromPairs([...PROGRAMS_FAQS], absoluteUrl("/programs"))
            ? [faqSchemaFromPairs([...PROGRAMS_FAQS], absoluteUrl("/programs"))!]
            : []),
        ]}
      />
      <header className="af-hero">
        <div className="af-wrap af-hero-grid">
          <div className="af-hero-copy">
            <span className="af-eyebrow">
              {degree === "phd" ? "دکتری مهندسی کامپیوتر (۲۳۵۴)، IT (۲۳۵۸) و علوم کامپیوتر (۲۲۴۷)" : "ارشد مهندسی کامپیوتر، IT و علوم کامپیوتر"}
            </span>
            <h1>{degree === "phd" ? "انتخاب رشتهٔ دکتری کامپیوتر ۱۴۰۶" : "انتخاب رشتهٔ کنکور کامپیوتر"}</h1>
            {rows.length > 0 ? (
              <>
                <p>
                  همهٔ کدهای رشته‌محل دفترچهٔ {toPersianDigits(year)} در یک جا: گرایش، دوره و شهر را فیلتر کن،
                  کدها را به فهرستت اضافه کن و به ترتیبی بچین که در فرم سنجش وارد می‌کنی.
                </p>
                <ul className="af-hero-facts">
                  <li><b>{formatPersianNumber(rows.length)}</b> کد رشته‌محل</li>
                  <li><b>{formatPersianNumber(new Set(rows.map((row) => row.university)).size)}</b> دانشگاه و مؤسسه</li>
                  <li><b>{formatPersianNumber(totalSeats)}</b> نفر ظرفیت</li>
                </ul>
                <div className="af-hero-actions">
                  <a className="af-cta" href="#finder">پیدا کردن کدها</a>
                  <Link className="af-cta af-cta-ghost" href="/choices">فهرست انتخاب‌های من</Link>
                  <Link className="af-cta af-cta-ghost" href={degree === "phd" ? "/programs" : "/programs?degree=phd"}>
                    {degree === "phd" ? "رشته‌محل‌های ارشد" : "بخش دکتری ۱۴۰۶"}
                  </Link>
                </div>
              </>
            ) : (
              <>
                <p>
                  {degree === "phd"
                    ? "کدهای رشته‌محل و ظرفیت دقیق دکتری ۱۴۰۶ پس از آزمون ۱۶ بهمن ۱۴۰۵ و انتشار دفترچهٔ انتخاب رشتهٔ سازمان سنجش (بهار ۱۴۰۶) با منبع رسمی در همین جست‌وجوگر فعال می‌شوند."
                    : "کدهای رشته‌محل هر سال با منبع رسمی سازمان سنجش اینجا می‌آیند."}
                </p>
                <div className="af-hero-actions">
                  {degree === "phd" && <Link className="af-cta" href="/phd">مرجع دکتری ۱۴۰۶ + محاسبه‌گر نمره</Link>}
                  <Link className="af-cta af-cta-ghost" href="/programs">مشاهدهٔ ۶۸۵ کد رشته‌محل ارشد</Link>
                </div>
              </>
            )}
          </div>
          <div className="af-hero-art" aria-hidden={rows.length === 0 || undefined}>
            <ChoiceHeroArt />
          </div>
        </div>
      </header>

      <div className="af-wrap af-body">
        {rows.length === 0 ? (
          <ComingSoon
            icon="building"
            title={degree === "phd" ? "دفترچهٔ انتخاب رشتهٔ دکتری ۱۴۰۶ پس از آزمون ۱۶ بهمن منتشر می‌شود" : "کدهای رشته‌محل به‌زودی"}
            text={
              degree === "phd"
                ? "هر کد رشته‌محل دکتری فقط از روی فایل رسمی دفترچهٔ انتخاب رشتهٔ سازمان سنجش بارگذاری می‌شود تا هیچ ظرفیت یا کد نادرستی نمایش داده نشود. تا زمان انتشار دفترچهٔ انتخاب رشتهٔ بهار ۱۴۰۶، می‌توانی از مرجع دکتری ۱۴۰۶، محاسبه‌گر نمرهٔ ۵۰/۵۰ و راهنمای دانشگاه‌ها و مصاحبه استفاده کنی."
                : "هر رشته‌محل فقط با منبع رسمی سازمان سنجش اینجا می‌آید."
            }
            alternatives={
              degree === "phd"
                ? [
                    { href: "/phd", label: "مرجع کنکور دکتری کامپیوتر ۱۴۰۶ + محاسبه‌گر و ۱۷۷ دفترچه" },
                    { href: "/guides/phd-computer-universities-and-admission-stages-1406", label: "دانشگاه‌ها، دوره‌ها و مراحل پذیرش دکتری ۱۴۰۶" },
                    { href: "/guides/phd-computer-interview-scoring-and-gpa", label: "امتیازدهی مصاحبهٔ دکتری و شانس با معدل متوسط" },
                    { href: "/programs", label: "بازگشت به ۶۸۵ کد رشته‌محل کارشناسی ارشد" },
                  ]
                : [
                    { href: "/articles/master-computer-engineering-capacity-1405", label: "ظرفیت ارشد مهندسی کامپیوتر ۱۴۰۵" },
                    { href: "/articles/admitted-ranks-by-university", label: "رتبهٔ قبولی هر دانشگاه" },
                  ]
            }
          />
        ) : (
          <>
            <aside className="af-caution">
              <strong>کدهای {toPersianDigits(year)}</strong>
              <p>
                کد رشته‌محل‌ها و ظرفیت‌ها از دفترچهٔ انتخاب رشتهٔ {toPersianDigits(year)} است. سازمان سنجش هر سال کدها را از نو شماره‌گذاری می‌کند؛
                فهرستت را برای برنامه‌ریزی بساز و وقتی دفترچهٔ سال بعد آمد، کدهای تازه همین‌جا جایگزین می‌شوند. ملاک نهایی، دفترچه و اصلاحیه‌های سازمان سنجش است.
              </p>
            </aside>
            <ChoiceFinder compact={packCatalogRows(rows)} year={year} initial={filtersFrom(searchParams)} />
            {catalog.source && (
              <p className="af-source">
                منبع: <a href={catalog.source.canonicalUrl} target="_blank" rel="noreferrer">{catalog.source.title}</a>، {catalog.source.publisher}.
                {" "}برای رقابت هر رشته‌محل، <Link href="/articles/admitted-ranks-by-university">رتبه‌های قبولی سال‌های قبل</Link>،{" "}
                <Link href="/guides/master-computer-tuition-fees-1406-night-pardis-azad">جدول شهریهٔ شبانه، پردیس، غیرانتفاعی و آزاد ۱۴۰۶</Link> و{" "}
                <Link href="/guides/master-computer-1406-results-timeline-and-selection-dates">تقویم اعلام نتایج و کارنامهٔ سبز ۱۴۰۶</Link> را ببین و برای تمرین رایگان تا خرید تک‌درس با حداقل هزینه به{" "}
                <Link href="/products">صفحهٔ محصولات کنکور کامپیوتر</Link> سر بزن.
              </p>
            )}
          </>
        )}
        <section style={{ marginTop: "1.5rem", display: "grid", gap: "0.7rem" }} aria-labelledby="af-faq-title">
          <h2 id="af-faq-title">پرسش‌های پرتکرار دربارهٔ ظرفیت و کد رشته‌محل‌های ارشد کامپیوتر</h2>
          {PROGRAMS_FAQS.map((item) => (
            <details
              key={item.question}
              open={item === PROGRAMS_FAQS[0]}
              style={{ border: "1px solid var(--border, #e2e8f0)", borderRadius: "12px", padding: "0.8rem 1rem", background: "var(--surface, #fff)" }}
            >
              <summary style={{ cursor: "pointer", fontWeight: 700 }}>{item.question}</summary>
              <p style={{ marginTop: "0.45rem", lineHeight: 1.8 }}>{item.answer}</p>
            </details>
          ))}
        </section>
        <CiteDataBox
          url={absoluteUrl("/programs")}
          label="بانک ۶۸۵ کد رشته‌محل و ۶٬۸۹۰ ظرفیت ارشد کامپیوتر ۱۴۰۵ — کنکور کامپیوتر"
          datasetRepoUrl="https://github.com/Mrostami97/iran-cs-admissions-1405-open-data"
          zenodoUrl="https://zenodo.org/records/25452641"
          zenodoDoi="10.5281/zenodo.25452641"
          huggingFaceUrl="https://huggingface.co/datasets/error1997/iran-cs-admissions-1405-capacities"
          kaggleUrl="https://www.kaggle.com/datasets/muhammadrostami/iran-cs-1405-capacities-685-and-rank-medians"
        />
        <AdmissionsJourney current="programs" />
      </div>
    </main>
  );
}
