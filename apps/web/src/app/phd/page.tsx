import type { Metadata } from "next";
import Link from "next/link";
import { CiteDataBox } from "../../components/CiteDataBox";
import { PublicBreadcrumbs } from "../../components/PublicContent";
import { StructuredData } from "../../components/StructuredData";
import bookletFiles from "../../content/exam-booklet-files.json";
import { phase35PhdGuides } from "../../content/phase35-phd-guides";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { toPersianDigits } from "../../lib/format";
import { absoluteUrl, datasetCreator, pageMetadata, SITE_NAME } from "../../lib/seo";
import { PhdScoreCalculator } from "./PhdScoreCalculator";
import "./phd.css";

export const revalidate = 300;

const PATH = "/phd";
const PHD_TITLE = "کنکور دکتری کامپیوتر ۱۴۰۶؛ ضرایب ۲۳۵۴، ۲۳۵۸ و ۲۲۴۷ و دفترچه";
const PHD_DESCRIPTION =
  "مرجع کنکور دکتری مهندسی کامپیوتر (۲۳۵۴)، IT (۲۳۵۸) و علوم کامپیوتر (۲۲۴۷) ۱۴۰۶: آزمون ۱۶ بهمن، محاسبه‌گر نمره، ۱۷۷ دفترچه ۱۳۹۱–۱۴۰۵ و منابع.";

export const metadata: Metadata = pageMetadata({
  title: PHD_TITLE,
  description: PHD_DESCRIPTION,
  path: PATH,
});

const PHD_FAQS = [
  {
    question: "کنکور دکتری مهندسی کامپیوتر، IT و علوم کامپیوتر ۱۴۰۶ چه روزی برگزار می‌شود؟",
    answer:
      "بر اساس اطلاعیهٔ رسمی سازمان سنجش، آزمون کتبی دکتری نیمه‌متمرکز ۱۴۰۶ در روز جمعه ۱۶ بهمن ۱۴۰۵ برگزار می‌شود و نتایج اولیه و دفترچهٔ انتخاب رشته پس از آزمون منتشر می‌گردند.",
  },
  {
    question: "آیا درس استعداد تحصیلی (GMAT) در کنکور دکتری کامپیوتر ۱۴۰۶ وجود دارد؟",
    answer:
      "خیر؛ مطابق جدول رسمی مجموعه‌های امتحانی دکتری ۱۴۰۶ سازمان سنجش، استعداد تحصیلی در مواد امتحانی مجموعه‌های ۲۳۵۴ (مهندسی و علم کامپیوتر)، ۲۳۵۸ (مهندسی فناوری اطلاعات) و ۲۲۴۷ (علوم کامپیوتر و بیوانفورماتیک) حضور ندارد.",
  },
  {
    question: "ضرایب رسمی کنکور دکتری مهندسی کامپیوتر (۲۳۵۴) و فناوری اطلاعات (۲۳۵۸) در ۱۴۰۶ چقدر است؟",
    answer:
      "در هر دو مجموعهٔ ۲۳۵۴ و ۲۳۵۸، زبان انگلیسی ضریب ۱، مجموعهٔ ریاضیات ضریب ۵ و مجموعهٔ دروس تخصصی ضریب ۵ دارند (مجموع ضرایب ۱۱). بنابراین بیش از ۹۰ درصد وزن آزمون کتبی روی ریاضیات و دروس تخصصی است.",
  },
  {
    question: "کد مجموعهٔ دکتری علوم کامپیوتر و بیوانفورماتیک در ۱۴۰۶ چیست و چه ترکیبی دارد؟",
    answer:
      "مجموعهٔ مستقل ۲۲۴۷ دارای چهار گروه امتحانی است: داوطلبان علوم کامپیوتر ترکیب گروه‌های ۱ + ۲ + ۳ و داوطلبان بیوانفورماتیک ترکیب گروه‌های ۱ + ۴ را امتحان می‌دهند.",
  },
  {
    question: "سهم آزمون کتبی و مصاحبه در پذیرش نهایی دکتری ۱۴۰۶ چقدر است؟",
    answer:
      "مطابق قانون سنجش و پذیرش تحصیلات تکمیلی، در دکتری آموزشی-پژوهشی ۵۰ درصد نمرهٔ کل مربوط به آزمون متمرکز کتبی و ۵۰ درصد مربوط به ارزیابی دانشگاه (۲۰٪ سوابق آموزشی-پژوهشی و ۳۰٪ مصاحبهٔ علمی) است؛ در دکتری پژوهش‌محور سهم کتبی ۳۰ درصد و ارزیابی دانشگاه ۷۰ درصد است.",
  },
  {
    question: "چطور دفترچه‌ها و کلیدهای رسمی کنکور دکتری ۱۳۹۱ تا ۱۴۰۵ را رایگان دانلود کنم؟",
    answer:
      "هر ۱۷۷ فایل PDF رسمی دفترچه‌های سؤالات و کلیدهای کنکور دکتری کامپیوتر، IT و علوم کامپیوتر از سال ۱۳۹۱ تا ۱۴۰۵ در همین صفحه و آرشیو دفترچه‌های سایت به‌صورت رایگان و تفکیک‌شده بر اساس سال قابل دریافت است.",
  },
] as const;

const PHD_SETS_TABLE = [
  {
    code: "۲۳۵۴",
    name: "مهندسی و علم کامپیوتر",
    language: "زبان انگلیسی (ضریب ۱)",
    math: "ریاضیات گسسته، آمار و احتمال مهندسی، جبر خطی (ضریب ۵)",
    specialized:
      "مبانی کامپیوتر و برنامه‌سازی، مدارهای منطقی، معماری کامپیوتر، داده‌ساختارها و الگوریتم‌ها، نظریهٔ زبان‌ها و ماشین‌ها، سیستم‌عامل، هوش مصنوعی (ضریب ۵)",
    href: "/guides/phd-computer-engineering-1406",
  },
  {
    code: "۲۳۵۸",
    name: "مهندسی فناوری اطلاعات (IT)",
    language: "زبان انگلیسی (ضریب ۱)",
    math: "ریاضیات گسسته، آمار و احتمال مهندسی (ضریب ۵)",
    specialized:
      "مبانی کامپیوتر و برنامه‌سازی، داده‌ساختارها و الگوریتم‌ها، سیستم‌عامل، شبکه‌های کامپیوتری، طراحی پایگاه داده‌ها، هوش مصنوعی (ضریب ۵)",
    href: "/guides/phd-information-technology-1406",
  },
  {
    code: "۲۲۴۷",
    name: "علوم کامپیوتر (ترکیب ۱ + ۲ + ۳)",
    language: "گروه ۱: زبان انگلیسی",
    math: "گروه ۲: ساختمان داده و الگوریتم، مبانی منطق، مبانی ترکیبیات، جبر خطی عددی",
    specialized: "گروه ۳: نظریهٔ الگوریتم پیشرفته (گرایش‌های محاسبات نرم/هوش، نظریهٔ سیستم‌ها، نظریهٔ محاسبه، محاسبات علمی)",
    href: "/guides/phd-computer-science-1406",
  },
  {
    code: "۲۲۴۷",
    name: "بیوانفورماتیک (ترکیب ۱ + ۴)",
    language: "گروه ۱: زبان انگلیسی",
    math: "گروه ۴ (بخش ریاضی/الگوریتم): آمار و احتمال، ریاضیات گسسته، ساختمان داده و الگوریتم",
    specialized: "گروه ۴ (بخش زیستی): زیست‌شناسی سلولی و مولکولی",
    href: "/guides/phd-computer-science-1406",
  },
] as const;

const CORE_PHD_PILLAR_GUIDES = [
  {
    slug: "phd-computer-last-45-days-sprint-bahman-1405",
    badge: "جمع‌بندی ۱۶ بهمن",
    title: "برنامهٔ ۴۵ روز طلایی جمع‌بندی کنکور دکتری کامپیوتر تا ۱۶ بهمن ۱۴۰۵",
    summary: "نقشهٔ ۶ هفته‌ای از اول دی تا آزمون ۱۶ بهمن با تمرکز روی ضرایب ۵ ریاضیات و تخصصی.",
  },
  {
    slug: "phd-computer-engineering-1406",
    badge: "کد ۲۳۵۴",
    title: "راهنمای دکتری مهندسی و علم کامپیوتر ۱۴۰۶",
    summary: "مسیر کامل آزمون کتبی و مرحلهٔ دانشگاهی مجموعهٔ ۲۳۵۴.",
  },
  {
    slug: "phd-information-technology-1406",
    badge: "کد ۲۳۵۸",
    title: "راهنمای دکتری مهندسی فناوری اطلاعات ۱۴۰۶",
    summary: "مواد رسمی، ضرایب ۱-۵-۵ و رشته‌های مجاز مجموعهٔ ۲۳۵۸.",
  },
  {
    slug: "phd-computer-science-1406",
    badge: "کد ۲۲۴۷",
    title: "راهنمای دکتری علوم کامپیوتر و بیوانفورماتیک ۱۴۰۶",
    summary: "تفکیک دو ترکیب رسمی ۱+۲+۳ و ۱+۴ در کد مستقل ۲۲۴۷.",
  },
  {
    slug: "phd-written-exam-study-plan",
    badge: "برنامه‌ریزی",
    title: "برنامه‌ریزی آزمون کتبی دکتری کامپیوتر و IT ۱۴۰۶",
    summary: "چیدمان مطالعهٔ دروس پایه و تخصصی از شروع تا آزمون.",
  },
  {
    slug: "phd-research-cv-guide",
    badge: "رزومهٔ پژوهشی",
    title: "راهنمای رزومهٔ پژوهشی و مدارک مرحلهٔ دانشگاه",
    summary: "تبدیل پایان‌نامه، مقالات و پروژه‌ها به پروندهٔ مستند قابل ارزیابی.",
  },
  {
    slug: "phd-interview-preparation",
    badge: "مصاحبهٔ علمی",
    title: "آمادگی مصاحبهٔ دکتری کامپیوتر و ارائهٔ پایان‌نامه",
    summary: "ارائهٔ سه‌دقیقه‌ای پایان‌نامه، پاسخ به پرسش‌های پژوهشی و خطاهای رایج.",
  },
] as const;

const PHD_PRACTICE_SUBJECTS = [
  { slug: "data-structures-algorithms", title: "داده‌ساختارها و الگوریتم‌ها", tag: "مشترک ۲۳۵۴، ۲۳۵۸، ۲۲۴۷" },
  { slug: "discrete-math", title: "ریاضیات گسسته", tag: "ضریب ۵ در ۲۳۵۴ و ۲۳۵۸" },
  { slug: "statistics", title: "آمار و احتمال مهندسی", tag: "ضریب ۵ در ۲۳۵۴ و ۲۳۵۸" },
  { slug: "linear-algebra", title: "جبر خطی", tag: "ضریب ۵ در ۲۳۵۴" },
  { slug: "operating-systems", title: "سیستم‌های عامل", tag: "مشترک ۲۳۵۴ و ۲۳۵۸" },
  { slug: "artificial-intelligence", title: "هوش مصنوعی", tag: "مشترک ۲۳۵۴ و ۲۳۵۸" },
  { slug: "automata", title: "نظریهٔ زبان‌ها و ماشین‌ها", tag: "تخصصی ۲۳۵۴" },
  { slug: "computer-architecture", title: "معماری کامپیوتر", tag: "تخصصی ۲۳۵۴" },
  { slug: "digital-logic", title: "مدارهای منطقی", tag: "تخصصی ۲۳۵۴" },
  { slug: "programming-fundamentals", title: "مبانی برنامه‌سازی", tag: "مشترک ۲۳۵۴ و ۲۳۵۸" },
  { slug: "computer-networks", title: "شبکه‌های کامپیوتری", tag: "تخصصی ۲۳۵۸" },
  { slug: "databases", title: "طراحی پایگاه داده‌ها", tag: "تخصصی ۲۳۵۸" },
  { slug: "english", title: "زبان انگلیسی", tag: "ضریب ۱ + فلش‌کارت رایگان" },
] as const;

type PhdYearEntry = { year: number; files: number; tracks: string[] };

function loadPhdBookletYears(): { years: PhdYearEntry[]; totalFiles: number } {
  const phdMap = (bookletFiles.collections as Record<string, Record<string, { files?: unknown[]; tracks?: { label: string; files?: unknown[] }[] }>>).phd ?? {};
  const years: PhdYearEntry[] = Object.entries(phdMap)
    .map(([yearKey, rec]) => {
      const files =
        (rec.files?.length ?? 0) +
        (rec.tracks ?? []).reduce((sum, track) => sum + (track.files?.length ?? 0), 0);
      return {
        year: Number(yearKey),
        files,
        tracks: (rec.tracks ?? []).map((track) => track.label),
      };
    })
    .filter((item) => item.files > 0)
    .sort((a, b) => b.year - a.year);
  return {
    years,
    totalFiles: years.reduce((sum, item) => sum + item.files, 0),
  };
}

export default function PhdHubPage() {
  const url = absoluteUrl(PATH);
  const faqSchema = faqSchemaFromPairs([...PHD_FAQS], url);
  const { years, totalFiles } = loadPhdBookletYears();

  const structured: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${url}#webpage`,
      name: PHD_TITLE,
      description: PHD_DESCRIPTION,
      url,
      inLanguage: "fa-IR",
      isPartOf: { "@id": absoluteUrl("/#website") },
      mainEntity: { "@id": `${url}#app` },
    },
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "@id": `${url}#app`,
      name: "محاسبه‌گر نمرهٔ کتبی و شبیه‌ساز قبولی کنکور دکتری کامپیوتر ۱۴۰۶",
      description: PHD_DESCRIPTION,
      url,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any",
      inLanguage: "fa-IR",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: 0, priceCurrency: "IRR", availability: "https://schema.org/InStock" },
      provider: { "@id": absoluteUrl("/#organization") },
    },
    {
      "@context": "https://schema.org",
      "@type": "Dataset",
      "@id": `${url}#dataset`,
      name: "جدول رسمی مجموعه‌ها، ضرایب و آرشیو دفترچه‌های کنکور دکتری کامپیوتر (۱۳۹۱–۱۴۰۶)",
      description: `مواد و ضرایب رسمی ۳ مجموعهٔ ۲۳۵۴، ۲۳۵۸ و ۲۲۴۷ برای آزمون دکتری ۱۶ بهمن ۱۴۰۵ به‌همراه ${toPersianDigits(totalFiles)} فایل PDF دفترچه و کلید رسمی ۱۳۹۱ تا ۱۴۰۵.`,
      url,
      inLanguage: "fa-IR",
      isAccessibleForFree: true,
      license: absoluteUrl("/source-policy"),
      identifier: "https://doi.org/10.5281/zenodo.25452645",
      sameAs: [
        "https://zenodo.org/records/25452645",
        "https://www.kaggle.com/datasets/muhammadrostami/iran-cs-and-it-phd-1406-exam-weights-and-simulator",
        "https://github.com/Mrostami97/iran-cs-phd-1406-calculator",
        "https://pypi.org/project/konkur-computer-rank-1406/",
      ],
      creator: datasetCreator(),
      citation: "https://www.sanjesh.org/_sanjesh/documents/1406/regphd1406.pdf",
    },
    ...(faqSchema ? [faqSchema] : []),
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE_NAME, item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "راهنمای کنکور دکتری کامپیوتر ۱۴۰۶", item: url },
      ],
    },
  ];

  return (
    <main className="phd-page">
      <StructuredData data={structured} />
      <header className="phd-hero">
        <div className="phd-wrap">
          <PublicBreadcrumbs items={[{ name: "خانه", href: "/" }, { name: "کنکور دکتری کامپیوتر ۱۴۰۶" }]} />
          <h1>کنکور دکتری کامپیوتر، IT و علوم کامپیوتر ۱۴۰۶</h1>
          <p className="phd-lead">
            مرجع یکپارچهٔ داوطلبان دکتری (آزمون جمعه ۱۶ بهمن ۱۴۰۵): جدول رسمی ضرایب جدید ۱-۵-۵ در کدهای ۲۳۵۴ و ۲۳۵۸، دو ترکیب کد مستقل ۲۲۴۷، محاسبه‌گر میانگین کتبی و سهم ۵۰/۵۰ مصاحبه، به‌همراه آرشیو رایگان {toPersianDigits(totalFiles)} دفترچه و کلید دکتری ۱۳۹۱ تا ۱۴۰۵.
          </p>
          <div className="phd-facts">
            <span>تاریخ آزمون: <b>۱۶ بهمن ۱۴۰۵</b></span>
            <span><b>۳</b> مجموعهٔ رسمی (۲۳۵۴، ۲۳۵۸، ۲۲۴۷)</span>
            <span><b>{toPersianDigits(totalFiles)}</b> فایل PDF دفترچه و کلید ۱۳۹۱–۱۴۰۵</span>
            <span><b>۸٬۱۲۳</b> تست تشریحی در بانک دروس مشترک</span>
          </div>
          <div className="phd-hero-actions">
            <a className="phd-btn" href="#calculator">محاسبه‌گر نمرهٔ دکتری ۱۴۰۶</a>
            <a className="phd-btn phd-btn-ghost" href="#booklets">دانلود دفترچه‌های ۱۳۹۱–۱۴۰۵</a>
            <Link className="phd-btn phd-btn-ghost" href="/guides/phd-computer-registration-card-and-results-1406">کارت آزمون ۱۶ بهمن و مصاحبه</Link>
            <Link className="phd-btn phd-btn-ghost" href="/programs?degree=phd">وضعیت رشته‌محل‌های دکتری</Link>
          </div>
        </div>
      </header>

      <div className="phd-wrap phd-body">
        <PhdScoreCalculator />

        <section className="phd-panel" id="sets" aria-labelledby="phd-sets-title">
          <div>
            <h2 id="phd-sets-title">مقایسهٔ رسمی ۳ مجموعهٔ کنکور دکتری کامپیوتر ۱۴۰۶</h2>
            <p className="phd-sub">
              در جدول رسمی دکتری ۱۴۰۶ سازمان سنجش، درس «استعداد تحصیلی» حذف شده و در کدهای ۲۳۵۴ و ۲۳۵۸ دو گروه ریاضیات و دروس تخصصی هرکدام ضریب ۵ (مجموعاً بیش از ۹۰٪ نمرهٔ کتبی) دارند.
            </p>
          </div>
          <div className="phd-table-wrap" tabIndex={0} role="region" aria-labelledby="phd-sets-title">
            <table className="phd-table">
              <caption>مواد و ضرایب رسمی مجموعه‌های ۲۳۵۴، ۲۳۵۸ و ۲۲۴۷ در آزمون دکتری ۱۴۰۶</caption>
              <thead>
                <tr>
                  <th scope="col">کد</th>
                  <th scope="col">مجموعه / ترکیب</th>
                  <th scope="col">زبان</th>
                  <th scope="col">ریاضیات / پایه</th>
                  <th scope="col">دروس تخصصی</th>
                  <th scope="col">راهنمای کامل</th>
                </tr>
              </thead>
              <tbody>
                {PHD_SETS_TABLE.map((row) => (
                  <tr key={row.name}>
                    <th scope="row">{row.code}</th>
                    <td><strong>{row.name}</strong></td>
                    <td>{row.language}</td>
                    <td>{row.math}</td>
                    <td>{row.specialized}</td>
                    <td><Link href={row.href}>جزئیات ←</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="phd-panel" id="guides-new" aria-labelledby="phd-guides-title">
          <div>
            <h2 id="phd-guides-title">راهنماهای کلیدی دکتری ۱۴۰۶ (تغییرات، کد ترکیب، منابع، مصاحبه و جمع‌بندی)</h2>
            <p className="phd-sub">
              پاسخ مستند به پرتکرارترین پرسش‌های داوطلبان دکتری کامپیوتر، فناوری اطلاعات و علوم کامپیوتر پیش از ۱۶ بهمن و مرحلهٔ مصاحبه.
            </p>
          </div>
          <div className="phd-cards">
            {phase35PhdGuides.map((guide) => (
              <Link className="phd-card" href={`/guides/${guide.slug}`} key={guide.slug}>
                <span className="phd-card-meta">{guide.category} · {toPersianDigits(guide.readingMinutes)} دقیقه</span>
                <h3>{guide.title}</h3>
                <p>{guide.description}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="phd-panel" id="pillars" aria-labelledby="phd-pillars-title">
          <div>
            <h2 id="phd-pillars-title">راهنماهای تخصصی هر مجموعه و مرحلهٔ دانشگاهی</h2>
            <p className="phd-sub">صفحات مرجع هر کد مجموعه، برنامه‌ریزی آزمون کتبی، تنظیم رزومهٔ پژوهشی و آمادگی مصاحبه.</p>
          </div>
          <div className="phd-cards">
            {CORE_PHD_PILLAR_GUIDES.map((guide) => (
              <Link className="phd-card" href={`/guides/${guide.slug}`} key={guide.slug}>
                <span className="phd-card-meta">{guide.badge}</span>
                <h3>{guide.title}</h3>
                <p>{guide.summary}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="phd-panel" id="booklets" aria-labelledby="phd-booklets-title">
          <div>
            <h2 id="phd-booklets-title">آرشیو رایگان {toPersianDigits(totalFiles)} دفترچه و کلید رسمی دکتری (۱۳۹۱ تا ۱۴۰۵)</h2>
            <p className="phd-sub">
              برای تمرین در سرفصل جدید ۱۴۰۶، اولویت اولت دفترچه‌های یکپارچهٔ ۱۴۰۳ تا ۱۴۰۵ است و سپس سؤالات دروس مشترک در دفترچه‌های گرایش‌محور ۱۳۹۱ تا ۱۴۰۲.
            </p>
          </div>
          <div className="phd-years">
            {years.map((item) => (
              <Link
                key={item.year}
                className="phd-year-chip"
                href={`/guides/booklets-and-answer-keys/${item.year}/phd`}
              >
                <span>دکتری {toPersianDigits(item.year)}</span>
                <small>({toPersianDigits(item.files)} فایل PDF)</small>
              </Link>
            ))}
          </div>
        </section>

        <section className="phd-panel" id="practice" aria-labelledby="phd-practice-title">
          <div>
            <h2 id="phd-practice-title">تمرین دروس دکتری ۱۴۰۶ با بانک ۸٬۱۲۳ تست تشریحی و مرور سریع</h2>
            <p className="phd-sub">
              تمام ۱۳ درس آزمون کتبی مجموعه‌های ۲۳۵۴ و ۲۳۵۸ در بانک تست فصل‌به‌فصل سایت با پاسخ تشریحی کامل و کارت‌های مرور سریع فرمول‌ها پوشش داده شده‌اند.
            </p>
          </div>
          <div className="phd-cards">
            {PHD_PRACTICE_SUBJECTS.map((subj) => (
              <Link
                className="phd-card"
                href={subj.slug === "english" ? "/english-vocab" : `/questions/subjects/${subj.slug}`}
                key={subj.slug}
              >
                <span className="phd-card-meta">{subj.tag}</span>
                <h3>{subj.title}</h3>
                <p>{subj.slug === "english" ? "۱۲۰ واژهٔ پرتکرار + فلش‌کارت رایگان و ۴۱۶ تست تشریحی" : "بانک تست فصل‌به‌فصل با پاسخ تشریحی + مرور سریع فرمول‌ها"}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="phd-panel phd-faq" id="faq" aria-labelledby="phd-faq-title">
          <h2 id="phd-faq-title">پرسش‌های پرتکرار دربارهٔ کنکور دکتری کامپیوتر ۱۴۰۶</h2>
          <div>
            {PHD_FAQS.map((item) => (
              <details key={item.question}>
                <summary><h3>{item.question}</h3></summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
          <p className="phd-sub" style={{ marginTop: "0.75rem" }}>
            ابزارهای مکمل ۱۴۰۶:{" "}
            <Link href="/guides/phd-computer-registration-card-and-results-1406">کارت ورود به جلسه، کارنامه اولیه و مصاحبهٔ دکتری ۱۴۰۶</Link> ·{" "}
            <Link href="/guides/phd-computer-last-45-days-sprint-bahman-1405">برنامهٔ ۴۵ روز جمع‌بندی تا ۱۶ بهمن ۱۴۰۵</Link> ·{" "}
            <Link href="/study-planner">برنامه‌ریز مطالعه و روزشمار دکتری ۱۶ بهمن ۱۴۰۵</Link> ·{" "}
            <Link href="/percent-calculator">ماشین‌حساب درصد نمرهٔ منفی و ضرایب ۱-۵-۵ دکتری</Link> ·{" "}
            <Link href="/universities">مقایسهٔ دانشگاه‌های برتر کامپیوتر</Link> ·{" "}
            <Link href="/products">دوره‌ها و بانک تست دکتری (اول رایگان، بعد خرید با حداقل هزینه)</Link> ·{" "}
            <Link href="/">مرجع جامع کنکور ارشد و دکتری کامپیوتر ۱۴۰۶</Link>
          </p>
          <CiteDataBox
            url={url}
            label="مرجع کنکور دکتری کامپیوتر، IT و علوم کامپیوتر ۱۴۰۶ — کنکور کامپیوتر"
            datasetRepoUrl="https://github.com/Mrostami97/iran-cs-phd-1406-calculator"
            zenodoUrl="https://zenodo.org/records/25452645"
            zenodoDoi="10.5281/zenodo.25452645"
            huggingFaceUrl={null}
            kaggleUrl="https://www.kaggle.com/datasets/muhammadrostami/iran-cs-and-it-phd-1406-exam-weights-and-simulator"
            pypiUrl="https://pypi.org/project/konkur-computer-rank-1406/"
          />
        </section>
      </div>
    </main>
  );
}
