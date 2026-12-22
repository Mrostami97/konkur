import type { Metadata } from "next";
import Link from "next/link";
import { CiteDataBox } from "../../components/CiteDataBox";
import { PublicBreadcrumbs } from "../../components/PublicContent";
import { StructuredData } from "../../components/StructuredData";
import modelJson from "../../content/rank-model-1277.json";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { absoluteUrl, pageMetadata } from "../../lib/seo";
import { SelectionSimulatorClient, type AdmissionBenchmarkRow } from "./SelectionSimulatorClient";
import "./selection-simulator.css";

export const revalidate = 300;

const PATH = "/selection-simulator";
const TITLE = "شبیه‌ساز انتخاب رشته ارشد کامپیوتر ۱۴۰۶ | با رتبه‌ات کجا؟";
const DESCRIPTION =
  "شبیه‌ساز رایگان و بدون ثبت‌نام انتخاب رشته ارشد کامپیوتر ۱۴۰۶ بر پایهٔ ۱٬۹۸۲ کارنامه و ۶۸۵ کدرشته‌محل: تفکیک خوش‌بینانه، منطقی و مطمئن از شریف تا آزاد.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

interface RawAdmission {
  program: string;
  university: string;
  code: number;
  period: string;
  cards: number;
  median: number;
  p25: number;
  p75: number;
  highestRecent: number | null;
}

const TEHRAN_UNIS = new Set(["صنعتی شریف", "تهران", "امیرکبیر", "علم و صنعت", "شهید بهشتی", "تربیت مدرس", "خوارزمی", "الزهرا"]);

function orientationOf(program: string): AdmissionBenchmarkRow["orientationGroup"] {
  if (program.includes("هوش")) return "ai";
  if (program.includes("نرم‌افزار")) return "software";
  if (program.includes("امن")) return "security";
  if (program.includes("الگوریتم") || program.includes("بیوانفورماتیک")) return "algo-bio";
  return "arch-net";
}

function guideForUniversity(uni: string): string {
  if (uni.includes("شریف")) return "/articles/master-computer-sharif-admission";
  if (uni.includes("تهران")) return "/articles/sharif-tehran-amirkabir-comparison";
  if (uni.includes("امیرکبیر") || uni.includes("علم و صنعت") || uni.includes("بهشتی")) {
    return "/guides/amirkabir-vs-iust-vs-beheshti-computer-master";
  }
  if (uni.includes("تربیت مدرس") || uni.includes("خوارزمی") || uni.includes("الزهرا")) {
    return "/guides/kntu-vs-tarbiat-modares-vs-kharazmi-computer-master";
  }
  if (uni.includes("فردوسی") || uni.includes("اصفهان")) {
    return "/guides/ferdowsi-vs-iut-vs-shiraz-vs-tabriz-computer-master";
  }
  return "/universities";
}

const EMPIRICAL_ROWS: AdmissionBenchmarkRow[] = ((modelJson as unknown as { admissions: RawAdmission[] }).admissions ?? []).map(
  (row, idx) => ({
    id: `emp-${idx}`,
    university: row.university,
    program: row.program,
    period: row.period === "شبانه" ? "شبانه" : "روزانه",
    cityGroup: TEHRAN_UNIS.has(row.university) ? "tehran" : "province",
    orientationGroup: orientationOf(row.program),
    median: row.median,
    p25: row.p25,
    p75: row.p75,
    maxSeen: row.highestRecent ?? Math.round(row.p75 * 1.25),
    cards: row.cards,
    guideHref: guideForUniversity(row.university),
  }),
);

const SUPPLEMENTAL_ROWS: AdmissionBenchmarkRow[] = [
  { id: "sup-kntu-ai", university: "صنعتی خواجه‌نصیرالدین طوسی", program: "هوش مصنوعی و نرم‌افزار", period: "روزانه", cityGroup: "tehran", orientationGroup: "ai", median: 290, p25: 220, p75: 380, maxSeen: 460, cards: null, guideHref: "/guides/kntu-vs-tarbiat-modares-vs-kharazmi-computer-master" },
  { id: "sup-aut-night", university: "امیرکبیر (نوبت دوم)", program: "هوش مصنوعی / نرم‌افزار", period: "شبانه", cityGroup: "tehran", orientationGroup: "software", median: 240, p25: 180, p75: 320, maxSeen: 420, cards: null, guideHref: "/guides/tehran-night-vs-provincial-day-computer-master-1406" },
  { id: "sup-iust-night", university: "علم و صنعت (نوبت دوم)", program: "نرم‌افزار / معماری / شبکه", period: "شبانه", cityGroup: "tehran", orientationGroup: "arch-net", median: 430, p25: 340, p75: 560, maxSeen: 720, cards: null, guideHref: "/guides/tehran-night-vs-provincial-day-computer-master-1406" },
  { id: "sup-shiraz", university: "دانشگاه شیراز", program: "هوش مصنوعی و نرم‌افزار", period: "روزانه", cityGroup: "province", orientationGroup: "ai", median: 560, p25: 420, p75: 760, maxSeen: 950, cards: null, guideHref: "/articles/master-computer-shiraz-admission" },
  { id: "sup-tabriz", university: "دانشگاه تبریز", program: "نرم‌افزار و هوش مصنوعی", period: "روزانه", cityGroup: "province", orientationGroup: "software", median: 680, p25: 520, p75: 900, maxSeen: 1150, cards: null, guideHref: "/guides/ferdowsi-vs-iut-vs-shiraz-vs-tabriz-computer-master" },
  { id: "sup-pardis-tehran", university: "پردیس البرز دانشگاه تهران و کیش شریف", program: "هوش / نرم‌افزار", period: "پردیس خودگردان", cityGroup: "tehran", orientationGroup: "ai", median: 520, p25: 320, p75: 850, maxSeen: 1350, cards: null, guideHref: "/guides/master-computer-pardis-sharif-tehran-amirkabir" },
  { id: "sup-guilan-babol", university: "گیلان و صنعتی نوشیروانی بابل", program: "نرم‌افزار / هوش مصنوعی", period: "روزانه", cityGroup: "province", orientationGroup: "software", median: 880, p25: 650, p75: 1180, maxSeen: 1450, cards: null, guideHref: "/guides/master-computer-guilan-university" },
  { id: "sup-semnan-yazd", university: "سمنان، یزد، چمران اهواز و باهنر کرمان", program: "هوش / نرم‌افزار / معماری", period: "روزانه", cityGroup: "province", orientationGroup: "arch-net", median: 1150, p25: 850, p75: 1550, maxSeen: 1950, cards: null, guideHref: "/guides/master-computer-provincial-state-universities" },
  { id: "sup-virtual-state", university: "مجازی دولتی (تهران، علم‌وصنعت، شیراز)", program: "نرم‌افزار / هوش مصنوعی", period: "مجازی دولتی", cityGroup: "tehran", orientationGroup: "software", median: 1250, p25: 850, p75: 1850, maxSeen: 2600, cards: null, guideHref: "/guides/master-computer-virtual-and-elearning-universities-1406" },
  { id: "sup-nonprofit", university: "غیرانتفاعی برتر (علم و فرهنگ، خاتم، سجاد)", program: "نرم‌افزار / هوش / رایانش امن", period: "غیرانتفاعی", cityGroup: "tehran", orientationGroup: "security", median: 1650, p25: 1050, p75: 2500, maxSeen: 3600, cards: null, guideHref: "/guides/master-computer-top-nonprofit-universities-1406" },
  { id: "sup-azad-srb", university: "دانشگاه آزاد علوم و تحقیقات تهران", program: "هوش مصنوعی / نرم‌افزار", period: "دانشگاه آزاد", cityGroup: "tehran", orientationGroup: "ai", median: 1100, p25: 700, p75: 1800, maxSeen: 2900, cards: null, guideHref: "/guides/master-computer-azad-science-and-research" },
  { id: "sup-azad-tehran", university: "آزاد تهران مرکز، شمال، جنوب، کرج و نجف‌آباد", program: "نرم‌افزار / هوش / معماری", period: "دانشگاه آزاد", cityGroup: "tehran", orientationGroup: "software", median: 1900, p25: 1200, p75: 3100, maxSeen: 4600, cards: null, guideHref: "/guides/master-computer-azad-tehran-central-north-south" },
];

const ALL_ROWS: AdmissionBenchmarkRow[] = [...EMPIRICAL_ROWS, ...SUPPLEMENTAL_ROWS];

const SELECTION_FAQS = [
  {
    question: "شبیه‌ساز انتخاب رشته ارشد کامپیوتر ۱۴۰۶ بر چه اساسی شانس قبولی را دسته‌بندی می‌کند؟",
    answer:
      "۲۸ رشته‌محل هسته‌ای مستقیم از میانه (Median) و چارک‌های ۲۵ و ۷۵ درصد ۱٬۹۸۲ کارنامهٔ واقعی ۱۴۰۰ تا ۱۴۰۵ استخراج شده‌اند و ۱۲ گروه مکمل (شبانه، پردیس، استانی، مجازی دولتی، غیرانتفاعی و آزاد) از روی ۶۸۵ کدرشته‌محل رسمی و تحلیل روند پذیرش تکمیل شده‌اند.",
  },
  {
    question: "بهترین نسبت چیدمان انتخاب‌های خوش‌بینانه، منطقی و مطمئن در فرم سنجش چیست؟",
    answer:
      "قاعدهٔ امن در انتخاب رشتهٔ ارشد کامپیوتر (حداکثر ۱۰۰ کدرشته‌محل در سنجش) چیدمان ۲۰ درصد اول روی انتخاب‌های خوش‌بینانه، ۵۰ تا ۶۰ درصد میانی روی انتخاب‌های منطقی متناسب با بازهٔ چارکی رتبه، و ۲۰ تا ۳۰ درصد پایانی روی انتخاب‌های مطمئن است.",
  },
  {
    question: "کدام دوره‌ها در شبیه‌ساز مشمول محرومیت کنکور سال بعد نمی‌شوند؟",
    answer:
      "فقط قبولی در دورهٔ «روزانه» و ثبت‌نام نکردن در آن موجب محرومیت یک‌ساله از آزمون سال بعد می‌شود؛ قبولی در نوبت دوم (شبانه)، پردیس خودگردان، مجازی دولتی، پیام‌نور، غیرانتفاعی و دانشگاه آزاد هیچ محرومیتی ایجاد نمی‌کند.",
  },
  {
    question: "اگر هنوز کنکور نداده‌ام و فقط درصد آزمون آزمایشی دارم چطور از این شبیه‌ساز استفاده کنم؟",
    answer:
      "ابتدا درصدهای فعلی و معدلت را در ابزار تخمین رتبهٔ ۱۴۰۶ (/rank-calculator/master-computer-engineering) وارد کن تا بازهٔ رتبهٔ تخمینی‌ات مشخص شود، سپس همان رتبه را در این شبیه‌ساز بگذار تا دقیقاً ببینی کدام دانشگاه‌ها در دسترس تو هستند.",
  },
  {
    question: "آیا نتایج این شبیه‌ساز تضمینی برای قبولی قطعی در سال ۱۴۰۶ است؟",
    answer:
      "خیر؛ ظرفیت نهایی سال ۱۴۰۶، میزان تقاضای هر گرایش (به‌ویژه هوش مصنوعی و نرم‌افزار) و یکپارچه‌شدن ضرایب ۱-۲-۴ می‌تواند مرز رتبه‌ها را جابه‌جا کند. این ابزار یک قطب‌نمای داده‌محور برای چیدمان هوشمندانه کنار دفترچهٔ رسمی سنجش است.",
  },
] as const;

export default function SelectionSimulatorPage() {
  const url = absoluteUrl(PATH);
  const breadcrumbs = [
    { name: "خانه", href: "/" },
    { name: "انتخاب رشته", href: "/admissions" },
    { name: "شبیه‌ساز انتخاب رشته ۱۴۰۶" },
  ];
  const faqSchema = faqSchemaFromPairs([...SELECTION_FAQS], url);

  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "@id": `${url}#app`,
      name: TITLE,
      description: DESCRIPTION,
      url,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any",
      inLanguage: "fa-IR",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: 0, priceCurrency: "IRR" },
      provider: { "@id": absoluteUrl("/#organization") },
    },
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: "چطور با رتبهٔ ارشد کامپیوتر ۱۴۰۶ فهرست انتخاب رشته بچینیم؟",
      description: "تبدیل رتبهٔ سهمیه به سه سبد خوش‌بینانه، منطقی و مطمئن با فیلتر گرایش، شهر و دورهٔ شهریه‌پرداز یا رایگان.",
      step: [
        { "@type": "HowToStep", position: 1, name: "وارد کردن رتبه و سهمیه", text: "رتبهٔ سهمیهٔ آزاد یا ۵٪ خود را در ورودی بالای صفحه تنظیم کن." },
        { "@type": "HowToStep", position: 2, name: "فیلتر گرایش، شهر و دوره", text: "بر اساس اولویت گرایش (هوش، نرم‌افزار، معماری، امنیت) و دوره (روزانه یا بدون محرومیت) گزینه‌ها را غربال کن." },
        { "@type": "HowToStep", position: 3, name: "ساخت پیش‌نویس سه سبدی و خروجی PDF", text: "انتخاب‌های هدف منطقی، مطمئن و خوش‌بینانه را به پیش‌نویس اضافه کن و متن یا PDF آن را ذخیره کن." },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map((item, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: item.name,
        item: absoluteUrl(item.href ?? PATH),
      })),
    },
    ...(faqSchema ? [faqSchema] : []),
  ];

  return (
    <main className="ss-page">
      <StructuredData data={schemas} />
      <PublicBreadcrumbs items={breadcrumbs} />

      <header className="ss-hero">
        <p className="ss-eyebrow">ابزار رایگان انتخاب رشته ۱۴۰۶ · بدون ثبت‌نام</p>
        <h1>شبیه‌ساز انتخاب رشته و احتمال قبولی کنکور ارشد کامپیوتر ۱۴۰۶</h1>
        <p>
          رتبهٔ هدف یا تخمینی‌ات را وارد کن تا بر پایهٔ <strong>۲۸ رشته‌محل دارای کارنامهٔ واقعی (۱٬۹۸۲ کارنامهٔ ۱۴۰۰ تا ۱۴۰۵)</strong>{" "}
          و <strong>۶۸۵ کد رشته‌محل رسمی</strong>، دانشگاه‌های در دسترس تو در سه سبد <strong>مطمئن، منطقی و خوش‌بینانه</strong> تفکیک شوند.
        </p>
      </header>

      <SelectionSimulatorClient rows={ALL_ROWS} />

      <section className="ss-sec" aria-labelledby="ss-method-title">
        <h2 id="ss-method-title">نکات طلایی چیدمان انتخاب رشته در سال ۱۴۰۶ (ساختار یکپارچهٔ ۱-۲-۴)</h2>
        <p>
          در کنکور ارشد مهندسی کامپیوتر ۱۴۰۶ (کد ۱۲۷۷)، برخلاف سال‌های قبل که چهار کد ضریب جداگانه وجود داشت، همهٔ گرایش‌ها با یک رتبهٔ واحد رقابت می‌کنند. این یعنی هم‌پوشانی تقاضا در انتخاب رشته بیشتر از قبل خواهد بود و چیدن انتخاب‌های منطقی کنار گزینه‌های جایگزین (شبانهٔ تهران، قطب‌های استانی و گرایش‌های مکمل مثل رایانش امن و معماری) اهمیت دوچندان پیدا می‌کند.
        </p>
        <div className="ss-links">
          <Link href="/">مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶ ←</Link>
          <Link href="/rank-calculator/master-computer-engineering">تخمین رتبه رایگان ۱۴۰۶ ←</Link>
          <Link href="/gpa-calculator">محاسبه‌گر اثر ۲۰٪ معدل و تراز ←</Link>
          <Link href="/universities">مقایسهٔ دانشگاه‌های ارشد کامپیوتر ←</Link>
          <Link href="/programs">جست‌وجوگر ۶۸۵ کد و ۶٬۸۹۰ ظرفیت ←</Link>
          <Link href="/report-cards">بانک ۱٬۹۸۲ کارنامهٔ واقعی ←</Link>
          <Link href="/study-planner">برنامه‌ریز مطالعه تا ۱۶ اردیبهشت ←</Link>
          <Link href="/poster-1406">پوستر چاپی A4 نقشهٔ ۱۴۰۶ ←</Link>
        </div>
      </section>

      <section className="ss-sec ss-faq" aria-labelledby="ss-faq-title">
        <h2 id="ss-faq-title">پرسش‌های پرتکرار دربارهٔ شبیه‌ساز انتخاب رشته ۱۴۰۶</h2>
        {SELECTION_FAQS.map((item) => (
          <details key={item.question} open={item === SELECTION_FAQS[0]}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </section>

      <CiteDataBox
        url={url}
        label="شبیه‌ساز انتخاب رشته ارشد کامپیوتر ۱۴۰۶ بر پایهٔ ۱٬۹۸۲ کارنامه — کنکور کامپیوتر"
        datasetRepoUrl="https://github.com/Mrostami97/iran-cs-admissions-1405-open-data"
        zenodoUrl="https://zenodo.org/records/25452641"
        zenodoDoi="10.5281/zenodo.25452641"
        huggingFaceUrl="https://huggingface.co/datasets/error1997/iran-cs-admissions-1405-capacities"
        kaggleUrl="https://www.kaggle.com/datasets/muhammadrostami/iran-cs-1405-capacities-685-and-rank-medians"
      />
    </main>
  );
}
