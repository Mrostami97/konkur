import type { Metadata } from "next";
import Link from "next/link";
import { CiteDataBox } from "../../components/CiteDataBox";
import { PublicBreadcrumbs } from "../../components/PublicContent";
import { StructuredData } from "../../components/StructuredData";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { absoluteUrl, pageMetadata } from "../../lib/seo";
import { TermGpaClient } from "./TermGpaClient";
import "./term-gpa.css";

export const revalidate = 300;

const PATH = "/term-gpa";
const TITLE = "محاسبه معدل ترم، معدل کل و شرط مشروطی و ۲۴ واحد دانشگاه";
const DESCRIPTION =
  "محاسبه‌گر رایگان معدل ترم و معدل کل دانشجویی (گلستان و آموزشیار): شبیه‌ساز مشروطی، شرط معدل ۱۷ برای ۲۴ واحد و استعداد درخشان + اثر حذف اضطراری یک درس.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

const TERM_GPA_FAQS = [
  {
    question: "حداقل معدل برای جلوگیری از مشروطی در کارشناسی و کارشناسی ارشد چقدر است؟",
    answer:
      "بر اساس آیین‌نامهٔ آموزشی دانشگاه‌های ایران، در مقطع کارشناسی معدل ترم زیر ۱۲ و در مقطع کارشناسی ارشد معدل ترم زیر ۱۴ مشروطی محسوب می‌شود. همچنین حداقل نمرهٔ قبولی هر درس در کارشناسی ۱۰ و در ارشد ۱۲ است.",
  },
  {
    question: "با چه معدلی می‌توان در ترم آینده ۲۴ واحد اخذ کرد؟",
    answer:
      "در مقطع کارشناسی اگر معدل ترم قبلی دانشجو ۱۷٫۰۰ یا بالاتر باشد، مجاز به اخذ تا ۲۴ واحد در ترم آینده خواهد بود. در حالت عادی سقف انتخاب واحد ۲۰ واحد و در صورت مشروطی ۱۴ واحد است.",
  },
  {
    question: "آیا حذف اضطراری یک درس در معدل ترم اثر منفی می‌گذارد؟",
    answer:
      "خیر؛ با حذف اضطراری تک‌درس (تا سقف مجاز و مشروط به اینکه واحدهای باقی‌مانده از کف ۱۲ واحد کمتر نشود)، آن درس بدون نمره از کارنامهٔ ترم حذف می‌شود و هیچ اثر منفی در معدل ترم یا معدل کل ندارد.",
  },
  {
    question: "آیا نمرهٔ درس افتاده در معدل کل محاسبه می‌شود؟",
    answer:
      "در کارنامهٔ نیمسال (معدل ترم)، نمرهٔ مردودی معمولاً محاسبه می‌شود (و می‌تواند باعث مشروطی شود) اما مطابق آیین‌نامهٔ جدید بسیاری از دانشگاه‌ها پس از گذراندن مجدد درس، نمرهٔ قبلی در معدل کل بلااثر می‌شود یا صرفاً در ریزنمرات ثبت می‌ماند. جزئیات را در سامانهٔ گلستان یا آموزشیار دانشگاه خودت چک کن.",
  },
  {
    question: "تفاوت این ابزار با صفحهٔ «محاسبه‌گر اثر معدل در کنکور ارشد» (/gpa-calculator) چیست؟",
    answer:
      "این صفحه ویژهٔ دانشجویان فعلی دانشگاه برای محاسبهٔ معدل ترم، معدل کل، بررسی ریسک مشروطی و برنامه‌ریزی ترم‌های آینده است؛ اما صفحهٔ /gpa-calculator اثر ۲۰ درصدی معدل کارشناسی روی رتبه و تراز کنکور ارشد کامپیوتر ۱۴۰۶ را محاسبه می‌کند.",
  },
  {
    question: "چطور معدل از ۲۰ را برای اپلای به GPA 4.0 و استاندارد WES تبدیل کنم؟",
    answer:
      "برای اپلای دانشگاه‌های آمریکا، کانادا یا آلمان نباید معدل ۲۰ را صرفاً بر ۵ تقسیم کنی؛ از ابزار مبدل درس‌به‌درس WES و فرمول باواریایی آلمان در صفحهٔ /gpa-convert استفاده کن.",
  },
] as const;

export default function TermGpaPage() {
  const url = absoluteUrl(PATH);
  const breadcrumbs = [
    { name: "خانه", href: "/" },
    { name: "مرجع دانشجویان کامپیوتر", href: "/students" },
    { name: "محاسبه‌گر معدل ترم و مشروطی" },
  ];
  const faqSchema = faqSchemaFromPairs([...TERM_GPA_FAQS], url);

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
      name: "چطور معدل ترم، معدل کل و اثر حذف اضطراری یک درس را دقیق محاسبه کنیم؟",
      description: "انتخاب مقطع کارشناسی یا ارشد، وارد کردن نمره و واحد دروس ترم جاری، تست حذف اضطراری و حل هدف معدل کل.",
      step: [
        { "@type": "HowToStep", position: 1, name: "انتخاب مقطع و سابقهٔ قبلی", text: "کارشناسی یا ارشد را انتخاب کن و معدل کل و تعداد واحدهای گذراندهٔ قبلی را وارد کن." },
        { "@type": "HowToStep", position: 2, name: "ثبت دروس و شبیه‌سازی حذف اضطراری", text: "نمره و واحد هر درس ترم را وارد کن و با دکمهٔ «حذف اضطراری» ببین حذف ضعیف‌ترین درس چقدر معدل را بالا می‌برد." },
        { "@type": "HowToStep", position: 3, name: "بررسی هدف ترم‌های آینده", text: "معدل کل هدف (مثلاً ۱۷ برای استعداد درخشان) و واحدهای باقی‌مانده را بزن تا حداقل معدل لازم هر ترم آینده محاسبه شود." },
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
    <main className="tgp-page">
      <StructuredData data={schemas} />
      <PublicBreadcrumbs items={breadcrumbs} />

      <header className="tgp-hero">
        <p className="tgp-eyebrow">ابزار رایگان دانشجویان دانشگاه · سازگار با گلستان و آموزشیار</p>
        <h1>محاسبه‌گر معدل ترم، معدل کل، مشروطی و شبیه‌ساز حذف اضطراری</h1>
        <p>
          معدل ترم و معدل کل جدیدت را دقیق حساب کن، ببین با <strong>حذف اضطراری یک درس سخت</strong> چقدر از مرز
          مشروطی فاصله می‌گیری یا به <strong>شرط معدل ۱۷ (اخذ ۲۴ واحد)</strong> می‌رسی، و محاسبه کن برای رسیدن به
          معدل هدفت در ترم‌های آینده چند باید بگیری.
        </p>
      </header>

      <TermGpaClient />

      <section className="tgp-sec" aria-labelledby="tgp-rules-title">
        <h2 id="tgp-rules-title">جدول خلاصهٔ آستانه‌های آیین‌نامهٔ آموزشی (کارشناسی و کارشناسی ارشد)</h2>
        <div className="tgp-table-wrap">
          <table className="tgp-table">
            <thead>
              <tr>
                <th scope="col">قاعدهٔ آموزشی</th>
                <th scope="col">مقطع کارشناسی پیوسته</th>
                <th scope="col">مقطع کارشناسی ارشد</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>حداقل نمرهٔ قبولی درس</strong></td>
                <td>۱۰ از ۲۰</td>
                <td>۱۲ از ۲۰</td>
              </tr>
              <tr>
                <td><strong>مرز مشروطی نیمسال</strong></td>
                <td>معدل ترم کمتر از ۱۲</td>
                <td>معدل ترم کمتر از ۱۴</td>
              </tr>
              <tr>
                <td><strong>کف و سقف واحد هر ترم</strong></td>
                <td>۱۲ تا ۲۰ واحد (معدل ۱۷+ تا ۲۴ واحد؛ مشروطی حداکثر ۱۴ واحد)</td>
                <td>۸ تا ۱۲ واحد (بسته به آیین‌نامهٔ دانشگاه تا ۱۴ واحد)</td>
              </tr>
              <tr>
                <td><strong>سنوات مجاز تحصیلی</strong></td>
                <td>۸ نیمسال (با امکان تمدید در کمیسیون موارد خاص)</td>
                <td>۴ نیمسال (تمدید تا ۶ نیمسال با موافقت دانشگاه)</td>
              </tr>
              <tr>
                <td><strong>استعداد درخشان (بدون کنکور ارشد)</strong></td>
                <td>جزء ۲۰٪ برتر ورودی پس از گذراندن ۳/۴ واحدها تا پایان ترم ۶</td>
                <td>ملاک ارزیابی در دکتری و پژوهش: معدل بالای ۱۷٫۵ + مقاله</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="tgp-links">
          <Link href="/students">مرجع جامع دانشجویان کامپیوتر ←</Link>
          <Link href="/curriculum">چارت درسی و گراف پیش‌نیاز ←</Link>
          <Link href="/gpa-convert">تبدیل معدل به GPA 4.0 و WES ←</Link>
          <Link href="/guides/university-academic-regulations-iran-cs-guide">راهنمای کامل قوانین آموزشی دانشگاه ←</Link>
          <Link href="/gpa-calculator">محاسبه‌گر اثر ۲۰٪ معدل در کنکور ارشد ←</Link>
          <Link href="/">مرجع کنکور ارشد کامپیوتر ۱۴۰۶ ←</Link>
        </div>
      </section>

      <section className="tgp-sec tgp-faq" aria-labelledby="tgp-faq-title">
        <h2 id="tgp-faq-title">پرسش‌های پرتکرار دربارهٔ معدل ترم، مشروطی و ۲۴ واحد</h2>
        {TERM_GPA_FAQS.map((item) => (
          <details key={item.question} open={item === TERM_GPA_FAQS[0]}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </section>

      <CiteDataBox
        url={url}
        label="محاسبه‌گر معدل ترم، معدل کل، مشروطی و شرط ۲۴ واحد دانشگاه — کنکور کامپیوتر"
        datasetRepoUrl="https://github.com/Mrostami97/konkur-computer-1406"
        zenodoUrl="https://zenodo.org/records/25152419"
        zenodoDoi="10.5281/zenodo.25152419"
        huggingFaceUrl="https://huggingface.co/datasets/error1997/konkur-computer-1406-budget"
        kaggleUrl="https://www.kaggle.com/datasets/muhammadrostami/iran-computer-engineering-exam-konkur-1386-1405"
      />
    </main>
  );
}
