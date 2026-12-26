import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AdmissionsJourney } from "../../components/AdmissionsJourney";
import { CiteDataBox } from "../../components/CiteDataBox";
import { PublicBreadcrumbs, PublicServiceError, degreeLabel } from "../../components/PublicContent";
import { StructuredData } from "../../components/StructuredData";
import { EmptyState, PageHeader, StatCard } from "../../components/ui";
import budgetJson from "../../content/budget-data.json";
import modelJson from "../../content/rank-model-1277.json";
import { PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "../../lib/api";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { formatPersianNumber, toEnglishDigits, toPersianDigits } from "../../lib/format";
import type { RankModel } from "../../lib/rank-model";
import { absoluteUrl, datasetCreator, pageMetadata } from "../../lib/seo";

type SearchValue = string | string[] | undefined;

interface ReportCardSearchParams {
  page?: SearchValue;
  examYear?: SearchValue;
  degree?: SearchValue;
  field?: SearchValue;
  quota?: SearchValue;
  specialization?: SearchValue;
  university?: SearchValue;
  rankMin?: SearchValue;
  rankMax?: SearchValue;
}

interface SubjectScore { subject_code: string; percent: number }
interface RankValue { value: number; scope: "national" | "quota" | "field" }
interface AdmissionValue {
  program_code: string;
  status: "accepted" | "rejected" | "waitlisted";
  program?: { code: string; title: string; university: { code: string; title: string } };
}
interface PublicReportCard {
  examYear: number;
  degree: string;
  field: string;
  quota: string;
  subjectScores: SubjectScore[];
  rank: RankValue;
  admissions: AdmissionValue[];
}
interface CohortSummary {
  sampleSize: number;
  minimumSampleSize: number;
  dataYears: number[];
  aggregate: null | {
    rankMedian: number;
    rankP25: number;
    rankP75: number;
    rankCentral80Low: number;
    rankCentral80High: number;
    intervalKind: "EMPIRICAL_CENTRAL_80";
    intervalNote: string;
  };
  limitations: string[];
}
interface PublicReportCardsResponse {
  items: PublicReportCard[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  cohort: CohortSummary;
}

const rankModel = modelJson as unknown as RankModel & {
  cards: number;
  admissions: {
    program: string;
    university: string;
    code: number;
    period: string;
    cards: number;
    median: number;
    p25: number;
    p75: number;
    highestRecent: number | null;
  }[];
};

const rankMap1405 = budgetJson.rankMap["1405"];
const rankMap1404 = budgetJson.rankMap["1404"];
const rankMap1405Cards = rankMap1405.bands.reduce((sum, band) => sum + band.n, 0);
const rankMap1404Cards = rankMap1404.bands.reduce((sum, band) => sum + band.n, 0);
const totalDatasetCards = rankModel.cards;
const firstDatasetYear = Math.min(...rankModel.years.map((item) => item.year));
const lastDatasetYear = Math.max(...rankModel.years.map((item) => item.year));

const BAND_LABELS: Record<string, string> = {
  "1-30": "رتبهٔ ۱ تا ۳۰",
  "31-100": "رتبهٔ ۳۱ تا ۱۰۰",
  "101-300": "رتبهٔ ۱۰۱ تا ۳۰۰",
  "301-1000": "رتبهٔ ۳۰۱ تا ۱۰۰۰",
  "1001-3000": "رتبهٔ ۱۰۰۱ تا ۳۰۰۰",
};

const REPORT_CARDS_TITLE = "کارنامه کنکور ارشد کامپیوتر ۱۴۰۴ و ۱۴۰۵؛ درصد و رتبه قبولی";
const REPORT_CARDS_DESCRIPTION =
  "تحلیل ۱٬۹۸۲ کارنامهٔ واقعی کنکور ارشد کامپیوتر ۱۴۰۰ تا ۱۴۰۵: جدول میانه و چارک درصد هر درس در پنج بازهٔ رتبه و رتبهٔ قبولی ۲۸ رشته‌محل دانشگاهی.";

const REPORT_CARDS_FAQS = [
  {
    question: "برای رتبهٔ زیر ۱۰۰ کنکور ارشد کامپیوتر ۱۴۰۴ و ۱۴۰۵ چه درصدهایی لازم بود؟",
    answer:
      "در کارنامه‌های واقعی ۱۴۰۵، میانهٔ درصد رتبه‌های ۱ تا ۳۰ در زبان ۷۲٫۷٪، در ساختمان داده و هوش ۵۷٫۹٪ و در مدار منطقی و معماری ۶۶٫۷٪ بوده است. در بازهٔ رتبهٔ ۳۱ تا ۱۰۰، میانهٔ ساختمان داده و هوش حدود ۵۲٫۶٪ و مدار و معماری ۵۵٫۳٪ ثبت شده است.",
  },
  {
    question: "تفاوت کارنامه‌های ۱۴۰۴ و ۱۴۰۵ با کنکور ارشد کامپیوتر ۱۴۰۶ چیست؟",
    answer:
      "در کنکور ۱۴۰۶ مجموعهٔ مهندسی و علم کامپیوتر (کد ۱۲۷۷) با ضرایب یکسان زبان ۱، ریاضیات ۲ و دروس تخصصی ۴ برگزار می‌شود؛ ریاضی عمومی، شبکه، پایگاه داده، سیگنال و الکترونیک دیجیتال حذف و جبر خطی و مبانی برنامه‌سازی اضافه شده‌اند. برای تبدیل درصدهای خود به رتبهٔ ۱۴۰۶ از تخمین رتبهٔ ۱۴۰۶ استفاده کن.",
  },
  {
    question: "رتبهٔ قبولی شریف، تهران و امیرکبیر در کارنامه‌های ارشد کامپیوتر چند بوده است؟",
    answer:
      "بر پایهٔ کارنامه‌های ۱۴۰۰ تا ۱۴۰۴ سهمیهٔ آزاد روزانه، میانهٔ رتبهٔ قبولی هوش مصنوعی شریف ۱۵ (بازهٔ میانی ۸ تا ۲۴)، نرم‌افزار شریف ۴۱، هوش مصنوعی تهران ۴۲ و رایانش امن شریف ۷۴ بوده است. جدول کامل ۲۸ رشته‌محل دانشگاهی در همین صفحه آمده است.",
  },
  {
    question: "آیا کارنامه‌های این صفحه واقعی و بدون اطلاعات فردی هستند؟",
    answer:
      "بله؛ همهٔ جداول این صفحه از ۱٬۹۸۲ کارنامهٔ واقعی کنکور ارشد مهندسی کامپیوتر سال‌های ۱۴۰۰ تا ۱۴۰۵ استخراج شده‌اند و هرگونه شناسهٔ فردی از خروجی عمومی حذف شده است. در بخش کارنامه‌های تک‌نفره نیز فقط رکوردهایی نمایش داده می‌شوند که رضایت انتشار داوطلب را داشته باشند.",
  },
  {
    question: "چطور درصدهای خودم را با کارنامه‌های واقعی مقایسه کنم؟",
    answer:
      "پس از دیدن میانه و بازهٔ چارکی درصدها در جدول‌های ۱۴۰۵ و ۱۴۰۴ همین صفحه، وارد ابزار رایگان تخمین رتبهٔ ارشد کامپیوتر ۱۴۰۶ شو و درصدهای آزمایشی و معدلت را وارد کن تا بازهٔ رتبهٔ تخمینی‌ات در سهمیهٔ آزاد یا ۵٪ محاسبه شود.",
  },
] as const;

const RANK_BAND_ARTICLES = [
  { href: "/articles/master-computer-rank-20-report-card", title: "کارنامهٔ رتبهٔ ۲۰ ارشد کامپیوتر (رتبهٔ ۱۱ تا ۳۰)" },
  { href: "/articles/master-computer-rank-50-report-card", title: "کارنامهٔ رتبهٔ ۵۰ ارشد کامپیوتر" },
  { href: "/articles/master-computer-rank-100-report-card", title: "کارنامهٔ رتبهٔ ۱۰۰ ارشد کامپیوتر" },
  { href: "/articles/master-computer-rank-200-report-card", title: "کارنامهٔ رتبهٔ ۲۰۰ ارشد کامپیوتر" },
  { href: "/articles/master-computer-rank-300-report-card", title: "کارنامهٔ رتبهٔ ۳۰۰ ارشد کامپیوتر" },
  { href: "/articles/master-computer-rank-500-report-card", title: "کارنامهٔ رتبهٔ ۵۰۰ ارشد کامپیوتر" },
  { href: "/articles/master-computer-rank-1000-report-card", title: "کارنامهٔ رتبهٔ ۱۰۰۰ ارشد کامپیوتر (۸۰۰ تا ۱۳۰۰)" },
  { href: "/articles/master-computer-admitted-ranks-full-table", title: "جدول کامل رتبهٔ قبولی دانشگاه‌ها و گرایش‌ها" },
  { href: "/articles/admissions-1404-by-university", title: "رتبهٔ قبولی ارشد کامپیوتر ۱۴۰۴ به تفکیک دانشگاه" },
  { href: "/articles/night-and-parallel-admissions-report-cards", title: "کارنامهٔ قبولی شبانه و پردیس خودگردان" },
  { href: "/articles/quota-5-percent-report-cards-by-rank", title: "کارنامهٔ رتبه‌های سهمیهٔ ۵٪ ارشد کامپیوتر" },
  { href: "/articles/exam-1405-analysis", title: "تحلیل کنکور ارشد کامپیوتر ۱۴۰۵ و درصد رتبه‌های برتر" },
  { href: "/guides/master-computer-azad-university", title: "رتبه و تراز قبولی ارشد کامپیوتر دانشگاه آزاد ۱۴۰۶" },
  { href: "/guides/master-computer-provincial-state-universities", title: "ظرفیت و قبولی ۱۶ دانشگاه دولتی استان‌ها در ارشد کامپیوتر" },
  { href: "/guides/master-computer-payam-noor-nonprofit-virtual", title: "مقایسهٔ ارشد کامپیوتر پیام‌نور، غیرانتفاعی و مجازی" },
  { href: "/guides/master-computer-quota-25-percent", title: "قانون سهمیهٔ ۲۵٪ و ۵٪ ایثارگران و حد نصاب ۷۰ درصد" },
  { href: "/", title: "مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶ (جدول ۱-۲-۴ و ۱۳ ابزار رایگان)" },
  { href: "/guides/master-computer-engineering-subjects-1406", title: "دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶ (کد ۱۲۷۷: ۱-۲-۴)" },
  { href: "/articles/master-computer-references-1406", title: "منابع کنکور ارشد کامپیوتر ۱۴۰۶؛ کتاب مرجع، جزوه و منابع رایگان" },
  { href: "/topics", title: "نقشهٔ ۱۳۷ مبحث پرتکرار کنکور ارشد و دکتری کامپیوتر ۱۴۰۶" },
  { href: "/universities", title: "مقایسهٔ دانشگاه‌های ارشد کامپیوتر ۱۴۰۶ (شریف، تهران، امیرکبیر، استان‌ها و آزاد)" },
  { href: "/gpa-calculator", title: "محاسبه‌گر اثر ۲۰٪ معدل، جبران با تست و تراز تقریبی ۱-۲-۴" },
  { href: "/study-planner", title: "برنامه‌ریز هوشمند مطالعه و روزشمار ۱۶ اردیبهشت ۱۴۰۶ (PDF)" },
  { href: "/poster-1406", title: "پوستر یک‌صفحه‌ای A4 نقشهٔ کنکور ارشد کامپیوتر ۱۴۰۶ (چاپی PDF)" },
  { href: "/guides/master-computer-1406-results-timeline-and-selection-dates", title: "زمان اعلام نتایج، کارنامه اولیه و کارنامه سبز ۱۴۰۶" },
  { href: "/guides/master-computer-tuition-fees-1406-night-pardis-azad", title: "شهریه ارشد کامپیوتر ۱۴۰۶ (شبانه، پردیس، غیرانتفاعی و آزاد)" },
  { href: "/guides/master-computer-universities-apply-and-phd-abroad-ranking", title: "بهترین دانشگاه‌های ایران برای اپلای کامپیوتر (۱٬۱۳۶ داده)" },
] as const;

const filterKeys = ["examYear", "degree", "field", "quota", "specialization", "university", "rankMin", "rankMax"] as const;
const fieldLabels: Record<string, string> = {
  "computer-engineering": "مهندسی کامپیوتر",
  "information-technology": "فناوری اطلاعات",
  "computer-science": "علوم کامپیوتر",
  software: "نرم‌افزار",
  "artificial-intelligence": "هوش مصنوعی",
  artificial_intelligence: "هوش مصنوعی",
};
const subjectLabels: Record<string, string> = {
  english: "زبان عمومی و تخصصی",
  "discrete-math": "ریاضیات گسسته",
  statistics: "آمار و احتمال",
  "linear-algebra": "جبر خطی",
  "programming-fundamentals": "مبانی برنامه‌سازی",
  "digital-logic": "مدارهای منطقی",
  "computer-architecture": "معماری کامپیوتر",
  "data-structures-algorithms": "داده‌ساختارها و الگوریتم‌ها",
  "data-structures": "ساختمان داده‌ها",
  algorithms: "طراحی الگوریتم‌ها",
  automata: "نظریهٔ زبان‌ها و ماشین‌ها",
  "operating-systems": "سیستم‌عامل",
  "artificial-intelligence": "هوش مصنوعی",
  "computer-networks": "شبکه‌های کامپیوتری",
  databases: "طراحی پایگاه داده‌ها",
  "software-engineering": "مهندسی نرم‌افزار",
};

function first(value: SearchValue): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

function normalizedNumber(value: SearchValue): string {
  return toEnglishDigits(first(value)).replace(/[^0-9]/g, "");
}

function requestedPage(value: SearchValue): number {
  const parsed = Number(normalizedNumber(value) || "1");
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

function filterQuery(searchParams: ReportCardSearchParams, page?: number): URLSearchParams {
  const params = new URLSearchParams();
  for (const key of filterKeys) {
    const value = key === "examYear" || key === "rankMin" || key === "rankMax"
      ? normalizedNumber(searchParams[key])
      : first(searchParams[key]);
    if (value) params.set(key, value);
  }
  if (page && page > 1) params.set("page", String(page));
  return params;
}

function pageHref(searchParams: ReportCardSearchParams, page: number): string {
  const query = filterQuery(searchParams, page).toString();
  return query ? `/report-cards?${query}` : "/report-cards";
}

export async function generateMetadata({ searchParams: pendingSearchParams }: { searchParams: Promise<ReportCardSearchParams> }): Promise<Metadata> {
  const searchParams = await pendingSearchParams;
  const page = requestedPage(searchParams.page);
  const hasQuery = Object.values(searchParams).some((value) => first(value) !== "");
  return pageMetadata({
    title: page > 1 ? `بانک کارنامه‌های عمومی؛ صفحهٔ ${toPersianDigits(page)}` : REPORT_CARDS_TITLE,
    description: REPORT_CARDS_DESCRIPTION,
    path: "/report-cards",
    // Base /report-cards always serves the verified 1,982-scorecard aggregate dataset;
    // filtered/paginated views remain noindex to prevent crawl bloat.
    noIndex: hasQuery,
  });
}

function rankScopeLabel(scope: RankValue["scope"]) {
  return ({ national: "کشوری", quota: "در سهمیه", field: "در رشته" })[scope];
}

function admissionStatusLabel(status: AdmissionValue["status"]) {
  return ({ accepted: "قبول", rejected: "رد", waitlisted: "ذخیره" })[status];
}

function fieldLabel(value: string) {
  return fieldLabels[value] ?? toPersianDigits(value.replace(/[-_]+/g, " "));
}

function subjectLabel(value: string) {
  return subjectLabels[value] ?? toPersianDigits(value.replace(/[-_]+/g, " "));
}

function quotaLabel(value: string) {
  if (value === "free") return "سهمیهٔ آزاد";
  if (value === "5_percent") return "سهمیهٔ ۵٪ ایثارگران";
  const match = value.match(/^region[-_ ]?(\d+)$/i);
  return match ? `سهمیهٔ منطقهٔ ${toPersianDigits(match[1])}` : toPersianDigits(value.replace(/[-_]+/g, " "));
}

const fa = (value: number, digits = 0) => formatPersianNumber(value, { maximumFractionDigits: digits });

const loadPageDataByQuery = cache(async (queryString: string) => {
  try {
    return {
      reportData: await apiGetPublic<PublicReportCardsResponse>(`/report-cards?${queryString}`, { revalidate: PUBLIC_PAGE_REVALIDATE }),
      reportUnavailable: false,
    };
  } catch {
    return {
      reportData: null,
      reportUnavailable: true,
    };
  }
});

async function loadPageData(searchParams: ReportCardSearchParams, page: number) {
  const apiParams = filterQuery(searchParams, page);
  apiParams.set("limit", "12");
  return loadPageDataByQuery(apiParams.toString());
}

function ReportCard({ report }: { report: PublicReportCard }) {
  return (
    <article className="surface-card">
      <div className="article-card-top">
        <span className="article-meta">کنکور {degreeLabel(report.degree)} {toPersianDigits(report.examYear)}</span>
        <span>{quotaLabel(report.quota)}</span>
      </div>
      <h2>{fieldLabel(report.field)}</h2>
      <p>رتبهٔ {formatPersianNumber(report.rank.value)} {rankScopeLabel(report.rank.scope)}</p>
      <div className="responsive-table">
        <table>
          <thead><tr><th>درس</th><th>درصد</th></tr></thead>
          <tbody>
            {report.subjectScores.map((score) => (
              <tr key={score.subject_code}>
                <td>{subjectLabel(score.subject_code)}</td>
                <td>{formatPersianNumber(score.percent, { maximumFractionDigits: 2 })}٪</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {report.admissions.length > 0 && (
        <div className="subject-tags" aria-label="نتایج انتخاب رشته">
          {report.admissions.map((admission, index) => (
            <span key={`${admission.program_code}-${admission.status}-${index}`}>
              {admission.program ? (
                <Link href={`/programs/${admission.program.code}`}>
                  {admission.program.title}، {admission.program.university.title}
                </Link>
              ) : toPersianDigits(admission.program_code)}: {admissionStatusLabel(admission.status)}
            </span>
          ))}
        </div>
      )}
    </article>
  );
}

function RankBandTable({
  id,
  heading,
  subtitle,
  caption,
  sections,
  bands,
}: {
  id: string;
  heading: string;
  subtitle: string;
  caption: string;
  sections: readonly string[];
  bands: readonly {
    band: string;
    n: number;
    cells: readonly { med: number; q1: number; q3: number; net: number; tests: number }[];
  }[];
}) {
  return (
    <section className="surface-card" aria-labelledby={id}>
      <div className="section-heading">
        <div>
          <h2 id={id}>{heading}</h2>
          <p>{subtitle}</p>
        </div>
      </div>
      <div className="responsive-table">
        <table>
          <caption>{caption}</caption>
          <thead>
            <tr>
              <th scope="col">بازهٔ رتبه (تعداد کارنامه)</th>
              {sections.map((section) => (
                <th scope="col" key={section}>{section}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bands.map((band) => (
              <tr key={band.band}>
                <th scope="row">
                  {BAND_LABELS[band.band] ?? toPersianDigits(band.band)}{" "}
                  <small>({toPersianDigits(band.n)} کارنامه)</small>
                </th>
                {band.cells.map((cell, index) => (
                  <td key={index}>
                    <strong>{fa(cell.med, 1)}٪</strong>
                    <br />
                    <small className="muted-copy">
                      چارک: {fa(cell.q1, 0)}–{fa(cell.q3, 0)}٪ · خالص {fa(cell.net, 1)} از {toPersianDigits(cell.tests)}
                    </small>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export default async function ReportCardsPage({ searchParams: pendingSearchParams }: { searchParams: Promise<ReportCardSearchParams> }) {
  const searchParams = await pendingSearchParams;
  const page = requestedPage(searchParams.page);
  const result = await loadPageData(searchParams, page);
  const path = "/report-cards";
  const breadcrumbs = [{ name: "خانه", href: "/" }, { name: "کارنامه‌های کنکور ارشد کامپیوتر" }];
  const emptyData: PublicReportCardsResponse = {
    items: [], page, limit: 12, total: 0, totalPages: 0,
    cohort: { sampleSize: 0, minimumSampleSize: 5, dataYears: [], aggregate: null, limitations: [] },
  };
  const data = result.reportData && Array.isArray(result.reportData.items) && result.reportData.cohort
    ? result.reportData
    : emptyData;
  const hasFilters = filterKeys.some((key) => first(searchParams[key]) !== "");
  const faqSchema = faqSchemaFromPairs([...REPORT_CARDS_FAQS], absoluteUrl(path));

  const schemas: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${absoluteUrl(path)}#webpage`,
      name: REPORT_CARDS_TITLE,
      description: REPORT_CARDS_DESCRIPTION,
      url: absoluteUrl(path),
      inLanguage: "fa-IR",
      isPartOf: { "@id": absoluteUrl("/#website") },
      mainEntity: { "@id": `${absoluteUrl(path)}#dataset` },
    },
    {
      "@context": "https://schema.org",
      "@type": "Dataset",
      "@id": `${absoluteUrl(path)}#dataset`,
      name: "دیتاست کارنامه‌های واقعی کنکور ارشد مهندسی کامپیوتر (۱۴۰۰ تا ۱۴۰۵)",
      description: REPORT_CARDS_DESCRIPTION,
      url: absoluteUrl(path),
      inLanguage: "fa-IR",
      temporalCoverage: "2021/2026",
      isAccessibleForFree: true,
      license: absoluteUrl("/source-policy"),
      identifier: "https://doi.org/10.5281/zenodo.25452641",
      sameAs: [
        "https://zenodo.org/records/25452641",
        "https://huggingface.co/datasets/error1997/iran-cs-admissions-1405-capacities",
        "https://www.kaggle.com/datasets/muhammadrostami/iran-cs-1405-capacities-685-and-rank-medians",
        "https://github.com/Mrostami97/iran-cs-admissions-1405-open-data",
        "https://www.kaggle.com/datasets/muhammadrostami/iran-computer-engineering-exam-konkur-1386-1405",
      ],
      creator: datasetCreator(),
      includedInDataCatalog: { "@type": "DataCatalog", name: "مستندات کنکور کامپیوتر", url: absoluteUrl(path) },
      variableMeasured: ["سال آزمون", "سهمیه", "بازهٔ رتبه", "میانه و چارک درصد هر درس", "تست خالص", "رتبهٔ قبولی دانشگاه و گرایش"],
    },
    ...(faqSchema ? [faqSchema] : []),
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map((item, index) => ({
        "@type": "ListItem", position: index + 1, name: item.name, item: absoluteUrl(item.href ?? path),
      })),
    },
  ];

  const yearRows = [...rankModel.years].sort((a, b) => b.year - a.year || a.quota.localeCompare(b.quota));

  return (
    <main className="page-container">
      <StructuredData data={schemas} />
      <PublicBreadcrumbs items={breadcrumbs} />
      <PageHeader
        eyebrow="دادهٔ واقعی و بدون شناسهٔ فردی"
        title="کارنامه کنکور ارشد کامپیوتر (۱۴۰۰ تا ۱۴۰۵)"
        description={`آمار تجمیعی ${fa(totalDatasetCards)} کارنامهٔ واقعی ارشد مهندسی کامپیوتر شامل میانه و چارک درصد دروس در سال‌های ۱۴۰۵ و ۱۴۰۴، رتبهٔ قبولی ${toPersianDigits(rankModel.admissions.length)} رشته‌محل دانشگاهی و بانک کارنامه‌های رضایت‌محور.`}
        action={<Link className="button button-primary" href="/rank-calculator/master-computer-engineering">تخمین رتبه ۱۴۰۶ از درصدها</Link>}
      />

      <section aria-labelledby="aggregate-overview-title">
        <div className="section-heading">
          <div>
            <h2 id="aggregate-overview-title">خلاصهٔ دیتاست کارنامه‌های واقعی کنکور ارشد کامپیوتر</h2>
            <p>تمام اعداد زیر از کارنامه‌های واقعی داوطلبان بدون نمایش اطلاعات هویتی استخراج شده‌اند.</p>
          </div>
          <Link className="text-link" href="/budget">بودجه‌بندی ۱۷ ساله و نقشهٔ سؤالات ←</Link>
        </div>
        <div className="stats-grid">
          <StatCard
            label="حجم کل دیتاست"
            value={fa(totalDatasetCards)}
            detail={`کارنامهٔ واقعی از ${toPersianDigits(firstDatasetYear)} تا ${toPersianDigits(lastDatasetYear)}`}
          />
          <StatCard
            label="کارنامه‌های ۱۴۰۴ و ۱۴۰۵"
            value={`${fa(rankMap1404Cards)} + ${fa(rankMap1405Cards)}`}
            detail="تفکیک میانه، چارک و تست خالص هر درس"
            tone="blue"
          />
          <StatCard
            label="رشته‌محل‌های قبولی"
            value={toPersianDigits(rankModel.admissions.length)}
            detail="میانه و ۵۰٪ میانی رتبهٔ قبولی (شریف تا دانشگاه‌های مرکز استان)"
            tone="purple"
          />
        </div>
      </section>

      <aside className="official-disclaimer">
        <strong>چطور این کارنامه‌ها را برای کنکور ۱۴۰۶ بخوانیم؟</strong>
        <p>
          در کارنامه‌های ۱۴۰۴ و ۱۴۰۵ چهار کد ضریب جداگانه وجود داشت، اما در کنکور ۱۴۰۶ مجموعهٔ ۱۲۷۷ ضرایب یکسان (زبان ۱، ریاضی ۲، تخصصی ۴) دارد. درصدهای این جداول نشان می‌دهند رتبه‌های برتر در درس‌های هسته‌ای (داده‌ساختار، الگوریتم، هوش، مدار منطقی، معماری، سیستم‌عامل و نظریه) چه شکافی ایجاد کرده‌اند؛ برای محاسبهٔ رتبهٔ مقایسه‌ای خودت از{" "}
          <Link href="/rank-calculator/master-computer-engineering">ابزار تخمین رتبهٔ ۱۴۰۶</Link> استفاده کن.
        </p>
      </aside>

      <RankBandTable
        id="report-cards-1405-title"
        heading={`کارنامه کنکور ارشد کامپیوتر ۱۴۰۵؛ میانه و چارک درصد رتبه‌های برتر (${toPersianDigits(rankMap1405Cards)} کارنامه)`}
        subtitle="درصد واقعی داوطلبان سهمیهٔ آزاد در آزمون ۱۴۰۵ به تفکیک سه بازهٔ رتبه‌ای (۱ تا ۳۰، ۳۱ تا ۱۰۰ و ۱۰۱ تا ۳۰۰)."
        caption="میانه، بازهٔ چارکی (Q1–Q3) و تعداد تست خالص هر بخش در کارنامه‌های واقعی کنکور ارشد کامپیوتر ۱۴۰۵"
        sections={rankMap1405.sections}
        bands={rankMap1405.bands}
      />

      <RankBandTable
        id="report-cards-1404-title"
        heading={`کارنامه کنکور ارشد کامپیوتر ۱۴۰۴؛ ۵ بازهٔ رتبه از ۱ تا ۳۰۰۰ (${fa(rankMap1404Cards)} کارنامه)`}
        subtitle="جامع‌ترین نمونهٔ سالانهٔ سهمیهٔ آزاد از رتبه‌های تک‌رقمی تا رتبهٔ ۳۰۰۰ برای دیدن دقیق مرز قبولی هر بازه."
        caption="میانه، بازهٔ چارکی (Q1–Q3) و تعداد تست خالص هر بخش در کارنامه‌های واقعی کنکور ارشد کامپیوتر ۱۴۰۴"
        sections={rankMap1404.sections}
        bands={rankMap1404.bands}
      />

      <section className="surface-card" aria-labelledby="admitted-ranks-table-title">
        <div className="section-heading">
          <div>
            <h2 id="admitted-ranks-table-title">رتبهٔ قبولی دانشگاه‌ها و گرایش‌های ارشد کامپیوتر ({toPersianDigits(rankModel.admissions.length)} رشته‌محل)</h2>
            <p>میانه و بازهٔ ۵۰٪ میانی (صدک ۲۵ تا ۷۵) رتبهٔ پذیرفته‌شدگان سهمیهٔ آزاد بر پایهٔ کارنامه‌های ۱۴۰۰ تا ۱۴۰۴.</p>
          </div>
          <Link className="text-link" href="/articles/master-computer-admitted-ranks-full-table">تحلیل کامل جدول قبولی ←</Link>
        </div>
        <div className="responsive-table">
          <table>
            <caption>رتبهٔ قبولی ۲۸ رشته‌محل پرجست‌وجوی ارشد مهندسی کامپیوتر بر پایهٔ کارنامه‌های واقعی (سهمیهٔ آزاد)</caption>
            <thead>
              <tr>
                <th scope="col">دانشگاه</th>
                <th scope="col">گرایش</th>
                <th scope="col">دوره</th>
                <th scope="col">تعداد کارنامه</th>
                <th scope="col">میانهٔ رتبه</th>
                <th scope="col">۵۰٪ میانی (P25–P75)</th>
                <th scope="col">بیشترین رتبهٔ اخیر</th>
              </tr>
            </thead>
            <tbody>
              {rankModel.admissions.map((row) => (
                <tr key={`${row.university}-${row.program}-${row.period}`}>
                  <th scope="row">{row.university}</th>
                  <td>{row.program}</td>
                  <td>{row.period}</td>
                  <td>{toPersianDigits(row.cards)}</td>
                  <td><strong>{fa(row.median)}</strong></td>
                  <td>{fa(row.p25)} تا {fa(row.p75)}</td>
                  <td>{row.highestRecent !== null ? fa(row.highestRecent) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="surface-card" aria-labelledby="dataset-years-title">
        <div className="section-heading">
          <div>
            <h2 id="dataset-years-title">پوشش سال‌به‌سال دیتاست کارنامه‌ها (۱۴۰۰ تا ۱۴۰۵)</h2>
            <p>تفکیک تعداد کارنامه‌های واقعی موجود در مدل تخمین رتبه بر اساس سال آزمون و سهمیه.</p>
          </div>
        </div>
        <div className="responsive-table">
          <table>
            <caption>تعداد کارنامه‌های واقعی مدل‌سازی‌شده در هر سال و سهمیه</caption>
            <thead>
              <tr>
                <th scope="col">سال کنکور</th>
                <th scope="col">سهمیه</th>
                <th scope="col">تعداد کارنامه</th>
                <th scope="col">اثر هر نمرهٔ معدل (واحد درصد)</th>
              </tr>
            </thead>
            <tbody>
              {yearRows.map((row) => (
                <tr key={`${row.year}-${row.quota}`}>
                  <th scope="row">{toPersianDigits(row.year)}</th>
                  <td>{quotaLabel(row.quota)}</td>
                  <td>{fa(row.cards)}</td>
                  <td>{fa(row.gpaShift, 2)}٪</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="surface-card" aria-labelledby="rank-band-guides-title">
        <div className="section-heading">
          <div>
            <h2 id="rank-band-guides-title">تحلیل کارنامه به تفکیک بازهٔ رتبه و دانشگاه</h2>
            <p>برای دیدن جزئیات درس‌به‌درس و دانشگاه‌های قبولی هر بازهٔ رتبه، گزارش اختصاصی آن را بخوان:</p>
          </div>
        </div>
        <div className="article-grid">
          {RANK_BAND_ARTICLES.map((item) => (
            <Link className="article-card" href={item.href} key={item.href}>
              <h3>{item.title}</h3>
              <span className="text-link">مطالعهٔ تحلیل ←</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="surface-card" id="faq" aria-labelledby="report-cards-faq-title">
        <div className="section-heading">
          <div>
            <h2 id="report-cards-faq-title">پرسش‌های پرتکرار دربارهٔ کارنامهٔ کنکور ارشد کامپیوتر</h2>
          </div>
        </div>
        <div className="faq-list">
          {REPORT_CARDS_FAQS.map((item) => (
            <details key={item.question}>
              <summary><h3>{item.question}</h3></summary>
              <p>{item.answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section aria-labelledby="individual-bank-title">
        <div className="section-heading">
          <div>
            <h2 id="individual-bank-title">بانک کارنامه‌های تک‌نفرهٔ رضایت‌محور</h2>
            <p>در کنار آمار تجمیعی بالا، کارنامه‌های فردی داوطلبانی که رضایت انتشار ثبت کرده‌اند نیز در این بخش قابل فیلتر کردن هستند.</p>
          </div>
        </div>
        {result.reportUnavailable ? (
          <PublicServiceError label="بانک کارنامه‌های فردی" />
        ) : (
          <>
            <form className="surface-card" action="/report-cards" method="get">
              <div className="section-heading">
                <div><h3>فیلتر کارنامه‌های فردی</h3><p>هر فیلتر، حجم نمونه و دامنهٔ آمار فردی را هم‌زمان تغییر می‌دهد.</p></div>
                {hasFilters && <Link className="text-link" href="/report-cards">پاک‌کردن فیلترها</Link>}
              </div>
              <div className="field-grid field-grid-two">
                <label className="field-group"><span>سال آزمون</span><input className="field-input" inputMode="numeric" name="examYear" defaultValue={toPersianDigits(first(searchParams.examYear))} placeholder="۱۴۰۵" /></label>
                <label className="field-group"><span>مقطع</span><select className="field-input" name="degree" defaultValue={first(searchParams.degree)}><option value="">همهٔ مقاطع</option><option value="MASTER">ارشد</option><option value="PHD">دکتری</option></select></label>
                <label className="field-group"><span>رشته یا مجموعه</span><input className="field-input" name="field" defaultValue={first(searchParams.field)} placeholder="مثلاً computer-engineering" /></label>
                <label className="field-group"><span>سهمیه</span><input className="field-input" name="quota" defaultValue={first(searchParams.quota)} placeholder="مثلاً region-1" /></label>
                <label className="field-group"><span>کد رشته‌محل یا گرایش</span><input className="field-input" name="specialization" defaultValue={first(searchParams.specialization)} placeholder="مثلاً کد رشته‌محل یا هوش مصنوعی" /></label>
                <label className="field-group"><span>کد یا نام دانشگاه</span><input className="field-input" name="university" defaultValue={first(searchParams.university)} placeholder="مثلاً sharif یا دانشگاه تهران" /></label>
                <label className="field-group"><span>رتبه از</span><input className="field-input" inputMode="numeric" name="rankMin" defaultValue={toPersianDigits(first(searchParams.rankMin))} placeholder="۱" /></label>
                <label className="field-group"><span>رتبه تا</span><input className="field-input" inputMode="numeric" name="rankMax" defaultValue={toPersianDigits(first(searchParams.rankMax))} placeholder="۱۰۰" /></label>
              </div>
              <button className="button button-primary" type="submit">اعمال فیلتر</button>
            </form>

            {data.items.length > 0 ? (
              <>
                <div className="stats-grid">
                  <StatCard label="حجم نمونهٔ فردی" value={formatPersianNumber(data.cohort.sampleSize)} detail="کارنامهٔ رضایت‌دار" />
                  <StatCard label="سال‌های داده" value={data.cohort.dataYears.length ? data.cohort.dataYears.map(toPersianDigits).join("، ") : "—"} detail="دامنهٔ زمانی این نتیجه" tone="blue" />
                  <StatCard label="حداقل تجمیع" value={formatPersianNumber(data.cohort.minimumSampleSize)} detail="کمتر از این عدد، آمار پنهان می‌ماند" tone="purple" />
                </div>
                {data.cohort.aggregate && (
                  <div className="surface-card">
                    <h3>توزیع تجربی رتبه در این نمونه</h3>
                    <div className="stats-grid">
                      <StatCard label="میانهٔ رتبه" value={formatPersianNumber(data.cohort.aggregate.rankMedian)} detail="نقطهٔ میانی نمونه" />
                      <StatCard label="۵۰٪ میانی" value={`${formatPersianNumber(data.cohort.aggregate.rankP25)} تا ${formatPersianNumber(data.cohort.aggregate.rankP75)}`} detail="صدک ۲۵ تا ۷۵" tone="blue" />
                      <StatCard label="۸۰٪ مرکزی" value={`${formatPersianNumber(data.cohort.aggregate.rankCentral80Low)} تا ${formatPersianNumber(data.cohort.aggregate.rankCentral80High)}`} detail="صدک ۱۰ تا ۹۰" tone="purple" />
                    </div>
                    <p className="muted-copy">{data.cohort.aggregate.intervalNote}</p>
                  </div>
                )}
                {data.cohort.limitations.length > 0 && <ul className="check-list">{data.cohort.limitations.map((item) => <li key={item}>{item}</li>)}</ul>}
                <section className="content-grid-wide" aria-label="فهرست کارنامه‌های عمومی">
                  {data.items.map((report, index) => <ReportCard report={report} key={`${report.examYear}-${report.field}-${report.rank.value}-${index}`} />)}
                </section>
                {data.totalPages > 1 && (
                  <nav className="page-header-action" aria-label="صفحه‌بندی کارنامه‌ها">
                    {data.page > 1 && <Link className="button button-secondary" href={pageHref(searchParams, data.page - 1)}>صفحهٔ قبل</Link>}
                    <span className="muted-copy">صفحهٔ {toPersianDigits(data.page)} از {toPersianDigits(data.totalPages)}</span>
                    {data.page < data.totalPages && <Link className="button button-secondary" href={pageHref(searchParams, data.page + 1)}>صفحهٔ بعد</Link>}
                  </nav>
                )}
              </>
            ) : hasFilters ? (
              <EmptyState
                title="کارنامهٔ فردی با این فیلترها پیدا نشد"
                description="کارنامهٔ فردی فقط پس از ثبت رضایت انتشار وارد این بخش می‌شود؛ برای مقایسهٔ درصدها از جداول ۱٬۹۸۲ کارنامهٔ بالا استفاده کن."
                action={<Link className="button button-secondary" href="/report-cards">نمایش آمار کامل کارنامه‌ها</Link>}
              />
            ) : (
              <aside className="official-disclaimer">
                <strong>ثبت کارنامه‌های فردی با رضایت داوطلب</strong>
                <p>
                  کارنامه‌های فردی (با درصد تک‌تک دروس و نتیجهٔ نهایی پذیرش) پس از ثبت رضایت صاحب کارنامه در این بخش اضافه می‌شوند. تا آن زمان، تمام جداول تجمیعی ۱٬۹۸۲ کارنامهٔ واقعی ۱۴۰۰ تا ۱۴۰۵ در بالای همین صفحه و در{" "}
                  <Link href="/rank-calculator/master-computer-engineering">تخمین رتبهٔ ارشد کامپیوتر ۱۴۰۶</Link> رایگان در دسترس است؛ بعد اگر خواستی برای رسیدن به درصدهای بالا روی تک‌درس‌ها کار کنی، از{" "}
                  <Link href="/products">محصولات و بانک تست کنکور کامپیوتر (اول رایگان امتحان کن، بعد با حداقل هزینه بخر)</Link> استفاده کن.
                </p>
              </aside>
            )}
          </>
        )}
      </section>

      <CiteDataBox
        url={absoluteUrl(path)}
        label="کارنامه کنکور ارشد کامپیوتر ۱۴۰۴ و ۱۴۰۵ (۱٬۹۸۲ کارنامهٔ واقعی) — کنکور کامپیوتر"
        datasetRepoUrl="https://github.com/Mrostami97/iran-cs-admissions-1405-open-data"
        zenodoUrl="https://zenodo.org/records/25452641"
        zenodoDoi="10.5281/zenodo.25452641"
        huggingFaceUrl="https://huggingface.co/datasets/error1997/iran-cs-admissions-1405-capacities"
        kaggleUrl="https://www.kaggle.com/datasets/muhammadrostami/iran-cs-1405-capacities-685-and-rank-medians"
      />
      <AdmissionsJourney current="evidence" />
    </main>
  );
}
