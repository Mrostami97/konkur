import type { Metadata } from "next";
import Link from "next/link";
import { CiteDataBox } from "../../components/CiteDataBox";
import { PublicBreadcrumbs } from "../../components/PublicContent";
import { StructuredData } from "../../components/StructuredData";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { absoluteUrl, pageMetadata } from "../../lib/seo";
import { GpaConvertClient } from "./GpaConvertClient";
import "./gpa-convert.css";

export const revalidate = 300;

const PATH = "/gpa-convert";
const TITLE = "تبدیل معدل ایران (از ۲۰) به GPA 4.0، روش WES و نمره آلمان";
const DESCRIPTION =
  "ابزار رایگان تبدیل معدل ۲۰ به GPA 4.0 برای اپلای آمریکا و کانادا (روش درس‌به‌درس WES و استاندارد) به‌همراه فرمول باواریایی آلمان و جدول معادل‌سازی.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

const CONVERT_FAQS = [
  {
    question: "چرا تقسیم کردن معدل ایران بر ۵ برای محاسبهٔ GPA 4.0 اشتباه است؟",
    answer:
      "در نظام نمره‌دهی ایران، نمرهٔ ۱۶ به بالا معادل عملکرد عالی (A) تلقی می‌شود، اما اگر معدل ۱۶٫۵۰ را به شکل خطی بر ۵ تقسیم کنی عدد ۳٫۳۰ به دست می‌آید که بسیار پایین‌تر از ارزش واقعی آن است. مؤسسات ارزیابی مثل WES هر درس را جداگانه تبدیل می‌کنند (۱۶ تا ۲۰ = A = 4.0) و در نتیجه GPA واقعی دانشجویان ایران معمولاً ۰٫۳ تا ۰٫۵ نمره بالاتر از تقسیم خطی است.",
  },
  {
    question: "تبدیل معدل ایران به نمرهٔ آلمان (فرمول باواریایی / Modified Bavarian) چطور محاسبه می‌شود؟",
    answer:
      "در آلمان نمرهٔ ۱٫۰ بهترین و ۴٫۰ حداقل قبولی است. فرمول باواریایی برابر است با: 1 + 3 × (20 − معدل) ÷ (20 − حداقل قبولی). برای کارشناسی ایران حداقل قبولی ۱۰ و برای ارشد ۱۲ قرار داده می‌شود؛ مثلاً معدل ۱۶٫۵ کارشناسی معادل ۲٫۰۵ (Gut) در آلمان است.",
  },
  {
    question: "در رزومهٔ اپلای (CV) و ایمیل به استاد، معدل را از ۲۰ بنویسیم یا از ۴؟",
    answer:
      "بهترین و حرفه‌ای‌ترین کار این است که ابتدا معدل رسمی را از ۲۰ بنویسی (مثلاً 16.80/20) و سپس در پرانتز معادل WES درس‌به‌درس را ذکر کنی (مثلاً 3.74/4.0 via WES scale)؛ هرگز در فرم رسمی دانشگاه قبل از مطمئن شدن از دستورالعمل همان دانشگاه معدل خطیِ کم‌شده را وارد نکن.",
  },
  {
    question: "آیا حداقل معدل خاصی برای اپلای کامپیوتر در آمریکا، کانادا و آلمان لازم است؟",
    answer:
      "بیشتر دانشگاه‌های آمریکا و کانادا کف GPA 3.0 از 4.0 (حدود معدل ۱۴ تا ۱۵ به روش WES) را اعلام می‌کنند و در آلمان نمرهٔ زیر ۲٫۵ (معدل حدود ۱۵ به بالا در کارشناسی) شانس پذیرش بسیار خوبی در رشته‌های مهندسی و علوم کامپیوتر دارد.",
  },
  {
    question: "اگر معدل کارشناسی پایین باشد، کنکور ارشد دانشگاه‌های برتر ایران به اپلای کمک می‌کند؟",
    answer:
      "بله؛ بسیاری از دانشجویان با معدل کارشناسی ۱۴ تا ۱۵٫۵ با قبولی در کارشناسی ارشد دانشگاه‌های برتر ایران (شریف، تهران، امیرکبیر، علم‌وصنعت و بهشتی) و کسب معدل ارشد بالای ۱۷٫۵ به‌همراه یک مقالهٔ معتبر، مستقیم فاند دکتری آمریکا، کانادا یا اروپا می‌گیرند.",
  },
  {
    question: "آیا حالت درس‌به‌درس WES این صفحه اطلاعات ریزنمرات را جایی ارسال می‌کند؟",
    answer:
      "خیر؛ تمام محاسبات ۱۰۰٪ درون مرورگر خود شما انجام می‌شود و بدون نیاز به ثبت‌نام یا ارسال داده به سرور، فقط به‌صورت محلی در مرورگر خودتان ذخیره می‌ماند.",
  },
] as const;

export default function GpaConvertPage() {
  const url = absoluteUrl(PATH);
  const breadcrumbs = [
    { name: "خانه", href: "/" },
    { name: "مرجع دانشجویان کامپیوتر", href: "/students" },
    { name: "تبدیل معدل ۲۰ به GPA 4.0 و آلمان" },
  ];
  const faqSchema = faqSchemaFromPairs([...CONVERT_FAQS], url);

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
      name: "چطور معدل ایران (از ۲۰) را به GPA 4.0 (WES) و نمرهٔ آلمان تبدیل کنیم؟",
      description: "تبدیل سریع معدل کل یا وارد کردن تک‌تک دروس کارنامه برای محاسبهٔ دقیق WES، مقیاس A/A-/B+ و فرمول باواریایی آلمان.",
      step: [
        { "@type": "HowToStep", position: 1, name: "انتخاب حالت سریع یا درس‌به‌درس WES", text: "برای تخمین فوری از نوار معدل کل استفاده کن و برای عدد دقیق قابل درج در CV، تب درس‌به‌درس WES را انتخاب کن." },
        { "@type": "HowToStep", position: 2, name: "تنظیم حداقل قبولی آلمان", text: "برای کارشناسی ۱۰ و برای کارشناسی ارشد ۱۲ را انتخاب کن تا فرمول باواریایی دقیق محاسبه شود." },
        { "@type": "HowToStep", position: 3, name: "کپی یا ذخیرهٔ گزارش معادل‌سازی", text: "خروجی WES، باواریایی و UK را مقایسه کن و با یک کلیک گزارش را کپی یا PDF بگیر." },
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
    <main className="gcv-page">
      <StructuredData data={schemas} />
      <PublicBreadcrumbs items={breadcrumbs} />

      <header className="gcv-hero">
        <p className="gcv-eyebrow">ابزار رایگان اپلای دانشجویان ایران · WES + آلمان + انگلستان</p>
        <h1>تبدیل معدل ایران (از ۲۰) به GPA 4.0، روش درس‌به‌درس WES و نمرهٔ آلمان</h1>
        <p>
          معدل کارشناسی یا ارشدت را به مقیاس‌های بین‌المللی <strong>WES (آمریکا و کانادا)</strong>،
          <strong> فرمول باواریایی آلمان (Modified Bavarian)</strong> و <strong>رتبهٔ دانشگاه‌های انگلستان</strong>{" "}
          تبدیل کن و ببین چرا تقسیم خطی بر ۵ معدل دانشجویان ایرانی را غیرمنصفانه پایین نشان می‌دهد.
        </p>
      </header>

      <GpaConvertClient />

      <section className="gcv-sec" aria-labelledby="gcv-table-title">
        <h2 id="gcv-table-title">جدول راهنمای معادل‌سازی معدل ایران (از ۲۰) در کشورهای مقصد اپلای</h2>
        <p>
          مقایسهٔ رایج‌ترین بازه‌های معدل کارشناسی (با حداقل قبولی ۱۰) در چهار سیستم نمره‌دهی بین‌المللی:
        </p>
        <div className="gcv-table-wrap">
          <table className="gcv-table">
            <thead>
              <tr>
                <th scope="col">بازهٔ معدل ایران (از ۲۰)</th>
                <th scope="col">حرفی WES (تک‌درس)</th>
                <th scope="col">تخمین WES کل (از ۴)</th>
                <th scope="col">نمرهٔ آلمان (کارشناسی)</th>
                <th scope="col">معادل انگلستان (UK)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>۱۸٫۰۰ تا ۲۰٫۰۰</strong></td>
                <td dir="ltr">A (4.0)</td>
                <td dir="ltr">4.00</td>
                <td dir="ltr">1.00 – 1.60 (Sehr Gut)</td>
                <td dir="ltr">First-Class (1st)</td>
              </tr>
              <tr>
                <td><strong>۱۶٫۰۰ تا ۱۷٫۹۹</strong></td>
                <td dir="ltr">A (4.0)</td>
                <td dir="ltr">3.60 – 4.00</td>
                <td dir="ltr">1.60 – 2.20 (Gut)</td>
                <td dir="ltr">1st / Upper 2:1</td>
              </tr>
              <tr>
                <td><strong>۱۴٫۰۰ تا ۱۵٫۹۹</strong></td>
                <td dir="ltr">B (3.0)</td>
                <td dir="ltr">3.00 – 3.59</td>
                <td dir="ltr">2.20 – 2.80 (Gut / Befr.)</td>
                <td dir="ltr">Upper 2:1 / 2:2</td>
              </tr>
              <tr>
                <td><strong>۱۲٫۰۰ تا ۱۳٫۹۹</strong></td>
                <td dir="ltr">C (2.0)</td>
                <td dir="ltr">2.20 – 2.99</td>
                <td dir="ltr">2.80 – 3.40 (Befriedigend)</td>
                <td dir="ltr">Lower 2:2</td>
              </tr>
              <tr>
                <td><strong>۱۰٫۰۰ تا ۱۱٫۹۹</strong></td>
                <td dir="ltr">D (1.0)</td>
                <td dir="ltr">1.20 – 2.19</td>
                <td dir="ltr">3.40 – 4.00 (Ausreichend)</td>
                <td dir="ltr">Third-Class / Pass</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p>
          اگر قصد داری قبل از اپلای با قبولی در دانشگاه‌های برتر داخل ایران (شریف، تهران، امیرکبیر) رزومهٔ پژوهشی و
          معدل ارشدت را تقویت کنی، مسیر کامل را در <Link href="/">مرجع کنکور ارشد کامپیوتر ۱۴۰۶</Link> ببین.
        </p>
      </section>

      <section className="gcv-sec gcv-faq" aria-labelledby="gcv-faq-title">
        <h2 id="gcv-faq-title">پرسش‌های پرتکرار دربارهٔ تبدیل معدل ایران به GPA 4.0 و آلمان</h2>
        {CONVERT_FAQS.map((item) => (
          <details key={item.question} open={item === CONVERT_FAQS[0]}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </section>

      <CiteDataBox
        url={url}
        label="ابزار تبدیل معدل ایران (از ۲۰) به GPA 4.0، WES و فرمول باواریایی آلمان — کنکور کامپیوتر"
        datasetRepoUrl="https://github.com/Mrostami97/konkur-computer-1406"
        zenodoUrl="https://zenodo.org/records/25152419"
        zenodoDoi="10.5281/zenodo.25152419"
        huggingFaceUrl="https://huggingface.co/datasets/error1997/konkur-computer-1406-budget"
        kaggleUrl="https://www.kaggle.com/datasets/muhammadrostami/iran-computer-engineering-exam-konkur-1386-1405"
      />
    </main>
  );
}
