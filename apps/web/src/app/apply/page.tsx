import type { Metadata } from "next";
import Link from "next/link";
import { CiteDataBox } from "../../components/CiteDataBox";
import { PublicBreadcrumbs } from "../../components/PublicContent";
import { StructuredData } from "../../components/StructuredData";
import applyDataset from "../../content/apply-dataset.json";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { absoluteUrl, datasetCreator, pageMetadata } from "../../lib/seo";
import {
  ApplyHubClient,
  type ApplyDatasetSummary,
  type ApplyProfile,
  type ApplyUniversityStat,
} from "./ApplyHubClient";
import "./apply.css";

export const revalidate = 300;

const PATH = "/apply";
const TITLE = "آمار واقعی اپلای کامپیوتر؛ ۱٬۱۳۶ تصمیم، ۵۰ دانشگاه و فاند";
const DESCRIPTION =
  "مرجع رایگان و ناشناس اپلای مهندسی و علوم کامپیوتر: ۱۷۲ پروفایل واقعی شریف و بهشتی، آمار ۱٬۱۳۶ تصمیم در ۵۰ دانشگاه، دانشگاه‌های رایگان و قالب Cold Email.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

const APPLY_FAQS = [
  {
    question: "داده‌های این صفحه از کجا جمع‌آوری شده‌اند و آیا حریم خصوصی افراد حفظ شده است؟",
    answer:
      "این دیتاست آماری از داک‌های عمومی و جامعه‌محور اپلای دانشجویان مهندسی کامپیوتر، علوم کامپیوتر و برق دانشگاه‌های صنعتی شریف و شهید بهشتی تجمیع شده است. برای حفظ کامل حریم خصوصی، تمامی نام‌ها، ایمیل‌ها، آیدی‌ها و اطلاعات هویتی به‌طور کامل حذف شده‌اند و تنها ارقام آماری ناشناس (معدل، نمره زبان، وضعیت مقاله و دانشگاه‌های مقصد) نمایش داده می‌شود.",
  },
  {
    question: "آیا بدون داشتن مقالهٔ چاپ‌شده (ISI یا کنفرانسی) می‌توان برای کامپیوتر اپلای و فاند گرفت؟",
    answer:
      "بله؛ در تحلیل ۱۷۲ پروفایل واقعی همین دیتاست، تنها ۳۳ درصد متقاضیان مقالهٔ چاپ‌شده داشته‌اند و بخش بزرگی از پذیرش‌های ارشد و دکتری (به‌ویژه در کانادا، آلمان، سوئیس و آمریکا) با معدل قوی، سابقهٔ TA، پروژهٔ پژوهشی قوی و توصیه‌نامهٔ معتبر حاصل شده است.",
  },
  {
    question: "کدام دانشگاه‌های دنیا بیشترین پذیرش و فاند را به دانشجویان کامپیوتر ایران داده‌اند؟",
    answer:
      "در میان ۱٬۱۳۶ تصمیم ثبت‌شده در این بانک داده، دانشگاه‌های Waterloo، Simon Fraser (SFU)، UBC، EPFL، USC، University of Toronto، ETH Zurich، McGill، UC Irvine، University of Alberta، Saarland/Max Planck و Rice بیشترین تعداد پذیرش واقعی را ثبت کرده‌اند.",
  },
  {
    question: "میانهٔ معدل و نمرهٔ زبان (TOEFL و IELTS) پذیرفته‌شدگان در این دیتاست چقدر بوده است؟",
    answer:
      "میانهٔ معدل ۱۷٫۴۷ از ۲۰، میانهٔ نمرهٔ تافل ۱۰۴ از ۱۲۰ و میانهٔ آیلتس ۷٫۵ بوده است؛ البته در بین پذیرفته‌شدگان ده‌ها پروفایل با معدل ۱۵ تا ۱۷ نیز حضور دارند که با نمره زبان خوب، پروژهٔ قوی یا انتخاب هدفمند دانشگاه‌های اروپا و کانادا پذیرش گرفته‌اند.",
  },
  {
    question: "تبدیل معدل ایران (از ۲۰) به GPA 4.0 و نمرهٔ آلمان برای اپلای چطور انجام می‌شود؟",
    answer:
      "هرگز معدل ۲۰ را به‌صورت خطی بر ۵ تقسیم نکن! از ابزار رایگان تبدیل درس‌به‌درس WES و فرمول باواریایی آلمان در صفحهٔ /gpa-convert استفاده کن.",
  },
  {
    question: "آیا قبولی در کارشناسی ارشد دانشگاه‌های برتر ایران شانس اپلای دکتری را بالا می‌برد؟",
    answer:
      "بله؛ برای متقاضیانی که معدل کارشناسی متوسط دارند یا فاقد مقاله و توصیه‌نامهٔ پژوهشی هستند، قبولی در ارشد دانشگاه‌های برتر ایران (از مسیر کنکور ارشد کامپیوتر ۱۴۰۶) و کسب معدل ارشد ۱۸+ همراه با یک مقالهٔ معتبر، شانس فاند مستقیم PhD را چندین برابر می‌کند.",
  },
] as const;

export default function ApplyHubPage() {
  const url = absoluteUrl(PATH);
  const breadcrumbs = [
    { name: "خانه", href: "/" },
    { name: "مرجع دانشجویان کامپیوتر", href: "/students" },
    { name: "بانک آمار واقعی اپلای کامپیوتر" },
  ];
  const faqSchema = faqSchemaFromPairs([...APPLY_FAQS], url);

  const summary = applyDataset.summary as ApplyDatasetSummary;
  const topUniversities = applyDataset.topUniversities as readonly ApplyUniversityStat[];
  const profiles = applyDataset.profiles as readonly ApplyProfile[];

  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "Dataset",
      "@id": `${url}#dataset`,
      name: "دیتاست ناشناس آمار اپلای مهندسی کامپیوتر، علوم کامپیوتر و برق ایران (۱٬۱۳۶ تصمیم واقعی)",
      description: DESCRIPTION,
      url,
      inLanguage: "fa-IR",
      isAccessibleForFree: true,
      license: "https://creativecommons.org/licenses/by/4.0/",
      creator: datasetCreator(),
      variableMeasured: ["معدل ایران (از ۲۰)", "نمره TOEFL/IELTS", "وضعیت پذیرش (Accept/Reject)", "وضعیت فاند"],
    },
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
      name: "چطور با آمار واقعی اپلای، دانشگاه‌های هدف و قالب Cold Email مناسب خودمان را پیدا کنیم؟",
      description: "فیلتر ۱۷۲ پروفایل ناشناس بر اساس معدل و مقاله، بررسی نرخ پذیرش ۵۰ دانشگاه مقصد و استفاده از لیست دانشگاه‌های رایگان و قالب مکاتبه.",
      step: [
        { "@type": "HowToStep", position: 1, name: "فیلتر پروفایل‌های مشابه خودت", text: "بازهٔ معدل، مقطع هدف (PhD یا MSc) و وضعیت مقاله را انتخاب کن تا دانشگاه‌های پذیرش‌شدهٔ متقاضیان هم‌ترازت را ببینی." },
        { "@type": "HowToStep", position: 2, name: "مقایسهٔ ۵۰ دانشگاه مقصد و دانشگاه‌های رایگان", text: "نرخ پذیرش و سهم فاند ۵۰ دانشگاه پرتقاضا و جدول دانشگاه‌های بدون شهریه یا دارای Fee Waiver را بررسی کن." },
        { "@type": "HowToStep", position: 3, name: "تبدیل معدل و ارسال Cold Email استاندارد", text: "معدلت را در /gpa-convert به WES و آلمان تبدیل کن و از قالب آمادهٔ Cold Email و اسکلت SOP استفاده کن." },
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
    <main className="apl-page">
      <StructuredData data={schemas} />
      <PublicBreadcrumbs items={breadcrumbs} />

      <header className="apl-hero">
        <p className="apl-eyebrow">دیتاست واقعی و ۱۰۰٪ ناشناس اپلای ایران · بدون ثبت‌نام</p>
        <h1>بانک آمار واقعی اپلای مهندسی و علوم کامپیوتر؛ ۱٬۱۳۶ تصمیم، ۱۷۲ پروفایل و ۵۰ دانشگاه</h1>
        <p>
          به‌جای حدس و گمان دربارهٔ معدل و زبان لازم برای اپلای، در <strong>۱۷۲ پروفایل ناشناس‌شدهٔ واقعی</strong>{" "}
          دانشجویان صنعتی شریف و شهید بهشتی جست‌وجو کن، <strong>نرخ پذیرش و فاند ۵۰ دانشگاه برتر دنیا</strong> را
          ببین، لیست <strong>دانشگاه‌های رایگان و Fee Waiver</strong> را بررسی کن و قالب آمادهٔ{" "}
          <strong>Cold Email</strong> را کپی کن.
        </p>
      </header>

      <ApplyHubClient summary={summary} topUniversities={topUniversities} profiles={profiles} />

      <section className="apl-card" aria-labelledby="apl-seminar-title">
        <div className="apl-card-head">
          <div>
            <h2 id="apl-seminar-title">ویدیوی کامل همایش اپلای و هوش مصنوعی (دکتری دانشگاه میشیگان‌تک آمریکا)</h2>
            <p>
              همایش رایگان ۷۵ دقیقه‌ای با حضور <strong>سرکار خانم بهمنی</strong> (دانشجوی دکتری هوش مصنوعی دانشگاه Michigan Tech آمریکا)
              شامل ادامه تحصیل، اپلای کامپیوتر، بررسی گرایش هوش مصنوعی و پرسش‌وپاسخ؛ همراه با پیام صوتی ایشان دربارهٔ کسب نمرهٔ A (بالای ۹۴ از ۱۰۰) در درس PhD TOC.
            </p>
          </div>
          <Link className="apl-tab apl-tab-active" href="/evidence#bahmani-michigan-tech">
            تماشای همایش و شنیدن ویس ←
          </Link>
        </div>
      </section>

      <section className="apl-sec" aria-labelledby="apl-guides-title">
        <h2 id="apl-guides-title">راهنماهای تکمیلی اپلای، پژوهش ارشد، آزمون زبان و سربازی هوشمند</h2>
        <div className="apl-inline-links">
          <Link href="/guides/master-computer-universities-apply-and-phd-abroad-ranking">بهترین دانشگاه‌های ایران برای اپلای کامپیوتر و دکتری خارج (۱٬۱۳۶ داده) ←</Link>
          <Link href="/evidence#bahmani-michigan-tech">ویدیوی همایش اپلای دکتری میشیگان‌تک و شواهد دانشجویان ←</Link>
          <Link href="/guides/apply-computer-science-checklist-cold-email-sop-cv">چک‌لیست ۱۲ ماههٔ اپلای کامپیوتر (SOP، CV و فاند) ←</Link>
          <Link href="/guides/master-thesis-seminar-proposal-and-isi-paper-guide-cs">راهنمای سمینار، پایان‌نامه ارشد و نگارش مقاله ISI ←</Link>
          <Link href="/guides/msrt-tolimo-ielts-toefl-comparison-iran-cs-phd">مقایسهٔ MSRT، تولیمو، MHLE، آیلتس و تافل ←</Link>
          <Link href="/guides/military-service-knowledge-based-and-elites-cs-iran">راهنمای سربازی دانش‌بنیان (سرباز فناور) و نخبگان ←</Link>
          <Link href="/gpa-convert">مبدل معدل ۲۰ به GPA 4.0، WES و آلمان ←</Link>
          <Link href="/students">مرجع جامع دانشجویان کامپیوتر ←</Link>
          <Link href="/products">تقویت پایه برای ارشد و دکتری (اول رایگان، بعد خرید با حداقل هزینه) ←</Link>
          <Link href="/">مرجع کنکور ارشد کامپیوتر ۱۴۰۶ ←</Link>
        </div>
      </section>

      <section className="apl-sec apl-faq" aria-labelledby="apl-faq-title">
        <h2 id="apl-faq-title">پرسش‌های پرتکرار دربارهٔ آمار و مسیر اپلای کامپیوتر</h2>
        {APPLY_FAQS.map((item) => (
          <details key={item.question} open={item === APPLY_FAQS[0]}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </section>

      <CiteDataBox
        url={url}
        label="بانک آمار واقعی و ناشناس اپلای مهندسی و علوم کامپیوتر (۱٬۱۳۶ تصمیم در ۵۰ دانشگاه) — کنکور کامپیوتر"
        datasetRepoUrl="https://github.com/Mrostami97/iran-cs-apply-1136-open-data"
        zenodoUrl="https://zenodo.org/records/25643550"
        zenodoDoi="10.5281/zenodo.25643550"
        huggingFaceUrl="https://huggingface.co/datasets/error1997/iran-cs-apply-1136-decisions"
        kaggleUrl="https://www.kaggle.com/datasets/muhammadrostami/iran-cs-apply-1136-decisions-and-137-konkur-topics"
      />
    </main>
  );
}
