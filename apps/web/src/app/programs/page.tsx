import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AdmissionsJourney } from "../../components/AdmissionsJourney";
import { ComingSoon } from "../../components/ComingSoon";
import { PublicServiceError } from "../../components/PublicContent";
import { StructuredData } from "../../components/StructuredData";
import { apiGetPublic } from "../../lib/api";
import { EXAM_SETS } from "../../lib/admissions";
import { formatPersianNumber, toPersianDigits } from "../../lib/format";
import { absoluteUrl, datasetCreator, pageMetadata } from "../../lib/seo";
import { ChoiceFinder, type CatalogRow, type FinderFilters } from "./ChoiceFinder";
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
const loadCatalog = cache(async () => {
  try {
    return {
      catalog: await apiGetPublic<Catalog>("/admissions/catalog?degree=master", { revalidate: CATALOG_REVALIDATE }),
      unavailable: false,
    };
  } catch {
    return { catalog: null, unavailable: true };
  }
});

const first = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value) ?? "";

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
  const { catalog, unavailable } = await loadCatalog();
  // One indexable page: a filtered view is the same list.
  const noIndex = Object.keys(searchParams).length > 0 || unavailable || !catalog?.programs.length;
  const year = catalog?.examYear ? toPersianDigits(catalog.examYear) : "";
  return pageMetadata({
    title: `انتخاب رشتهٔ کنکور کامپیوتر${year ? `؛ کدها و ظرفیت‌های ارشد ${year}` : ""}`,
    description: "همهٔ کدهای رشته‌محل ارشد مهندسی کامپیوتر، IT و علوم کامپیوتر از دفترچهٔ انتخاب رشته: فیلتر بر اساس گرایش، دوره، شهر و جنسیت، و ساختن فهرست انتخاب‌ها به ترتیب.",
    path: "/programs",
    noIndex,
  });
}

export default async function ProgramsPage({ searchParams: pending }: { searchParams: Promise<SearchParams> }) {
  const searchParams = await pending;
  const { catalog, unavailable } = await loadCatalog();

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
        ]}
      />
      <header className="af-hero">
        <div className="af-wrap af-hero-grid">
          <div className="af-hero-copy">
            <span className="af-eyebrow">ارشد مهندسی کامپیوتر، IT و علوم کامپیوتر</span>
            <h1>انتخاب رشتهٔ کنکور کامپیوتر</h1>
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
                </div>
              </>
            ) : (
              <p>کدهای رشته‌محل هر سال با منبع رسمی سازمان سنجش اینجا می‌آیند.</p>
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
            title="کدهای رشته‌محل به‌زودی"
            text="هر رشته‌محل فقط با منبع رسمی سازمان سنجش اینجا می‌آید."
            alternatives={[
              { href: "/articles/master-computer-engineering-capacity-1405", label: "ظرفیت ارشد مهندسی کامپیوتر ۱۴۰۵" },
              { href: "/articles/admitted-ranks-by-university", label: "رتبهٔ قبولی هر دانشگاه" },
            ]}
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
            <ChoiceFinder rows={rows} year={year} initial={filtersFrom(searchParams)} />
            {catalog.source && (
              <p className="af-source">
                منبع: <a href={catalog.source.canonicalUrl} target="_blank" rel="noreferrer">{catalog.source.title}</a>، {catalog.source.publisher}.
                {" "}برای رقابت هر رشته‌محل، <Link href="/articles/admitted-ranks-by-university">رتبه‌های قبولی سال‌های قبل</Link> را هم ببین.
              </p>
            )}
          </>
        )}
        <AdmissionsJourney current="programs" />
      </div>
    </main>
  );
}
