import type { Metadata } from "next";
import Link from "next/link";
import { CiteDataBox } from "../../components/CiteDataBox";
import { PublicBreadcrumbs } from "../../components/PublicContent";
import { StructuredData } from "../../components/StructuredData";
import { CS_CURRICULA } from "../../content/cs-curricula";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { absoluteUrl, pageMetadata } from "../../lib/seo";
import { CurriculumPlannerClient } from "./CurriculumPlannerClient";
import "./curriculum.css";

export const revalidate = 300;

const PATH = "/curriculum";
const TITLE = "چارت درسی مهندسی کامپیوتر و گراف پیش‌نیاز انتخاب واحد ۱۴۰۵";
const DESCRIPTION =
  "چارت درسی تعاملی مهندسی کامپیوتر (سرفصل ۱۴۰۳ وزارت علوم، شریف، امیرکبیر، تهران و آزاد)، علوم کامپیوتر و IT: تیک دروس پاس‌شده، پیش‌نیازها و انتخاب واحد.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

const CURRICULUM_FAQS = [
  {
    question: "تفاوت اصلی چارت جدید مهندسی کامپیوتر ۱۴۰۳ وزارت علوم با چارت قدیم ۱۳۹۶ چیست؟",
    answer:
      "در سرفصل مصوب جدید مهندسی کامپیوتر (حدود ۱۴۰ تا ۱۴۲ واحد)، تفکیک صلب گرایش‌های کارشناسی حذف شده و دانشجو پس از گذراندن دروس پایه و اصلی، مسیر تخصصی خود را از طریق خوشه‌های تخصصی (نرم‌افزار، هوش مصنوعی، سیستم و معماری، شبکه و امنیت) شکل می‌دهد. همچنین درس جبر خطی و دروس داده و امنیت جایگاه پررنگ‌تری یافته‌اند.",
  },
  {
    question: "کدام دو زنجیرهٔ پیش‌نیاز در مهندسی کامپیوتر بیشترین خطر ایجاد ترم اضافه را دارند؟",
    answer:
      "زنجیرهٔ اول «مبانی برنامه‌سازی ← برنامه‌سازی پیشرفته ← ساختمان داده‌ها ← طراحی الگوریتم ← پروژهٔ کارشناسی» و زنجیرهٔ دوم «ریاضیات گسسته ← مدارهای منطقی ← معماری کامپیوتر ← سیستم‌های عامل ← شبکه‌های کامپیوتر» است. حذف یا افتادن هر درس در این دو ستون عملاً فارغ‌التحصیلی را حداقل یک ترم عقب می‌اندازد.",
  },
  {
    question: "چارت علوم کامپیوتر و فناوری اطلاعات (IT) چه فرقی با مهندسی کامپیوتر دارد؟",
    answer:
      "در علوم کامپیوتر (۱۳۸ واحد) تمرکز بر ریاضیات عمیق‌تر (منطق، گراف، آنالیز عددی، بهینه‌سازی و پیچیدگی محاسباتی) است و دروس مدار الکتریکی و ریزپردازنده حذف می‌شوند. در فناوری اطلاعات (۱۴۰ واحد) تمرکز بر شبکه، پایگاه داده، امنیت، وب و مدیریت کسب‌وکار دیجیتال است.",
  },
  {
    question: "آیا تیک‌های دروس پاس‌شده در این ابزار ذخیره می‌شود؟",
    answer:
      "بله؛ بدون نیاز به ثبت‌نام یا ورود، وضعیت هر چارت به‌طور خودکار در حافظهٔ مرورگر شما ذخیره می‌شود و هر زمان می‌توانید پیشنهاد انتخاب واحد ترم آینده را کپی کنید یا خروجی چاپی PDF بگیرید.",
  },
  {
    question: "کدام دروس چارت کارشناسی دقیقاً در کنکور ارشد کامپیوتر ۱۴۰۶ (کد ۱۲۷۷) می‌آیند؟",
    answer:
      "در کنار دروس مشترک با برچسب بنفش «کنکور ارشد» در همین چارت، مبانی برنامه‌سازی، ساختمان داده و الگوریتم، مدار منطقی، معماری کامپیوتر، سیستم‌عامل، نظریهٔ زبان‌ها و هوش مصنوعی با ضریب ۴ و گسسته، جبر خطی و آمار با ضریب ۲ در مجموعهٔ ۱۲۷۷ سنجیده می‌شوند.",
  },
  {
    question: "آیا چارت این ابزار جایگزین چارت مصوب سامانهٔ آموزش دانشگاه من است؟",
    answer:
      "خیر؛ برخی دانشگاه‌ها کد درس یا ترتیب ترم‌بندی یک یا دو درس اختیاری را اختصاصی تنظیم می‌کنند. این ابزار نقشهٔ دقیق پیش‌نیازها و چیدمان بهینه را به شما می‌دهد و پیش از ثبت نهایی در گلستان یا آموزشیار، تطبیق نهایی با سرفصل ورودی خودتان توصیه می‌شود.",
  },
] as const;

export default function CurriculumPage() {
  const url = absoluteUrl(PATH);
  const breadcrumbs = [
    { name: "خانه", href: "/" },
    { name: "مرجع دانشجویان کامپیوتر", href: "/students" },
    { name: "چارت درسی و گراف پیش‌نیاز" },
  ];
  const faqSchema = faqSchemaFromPairs([...CURRICULUM_FAQS], url);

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
      name: "چطور با چارت تعاملی مهندسی کامپیوتر انتخاب واحد بدون ترم اضافه بچینیم؟",
      description: "انتخاب چارت دانشگاه یا رشته، تیک زدن دروس پاس‌شده، بررسی گراف پیش‌نیاز و دریافت پیشنهاد انتخاب واحد ترم بعد.",
      step: [
        { "@type": "HowToStep", position: 1, name: "انتخاب چارت رشته و دانشگاه", text: "از میان ۶ چارت (سرفصل ۱۴۰۳ وزارت علوم، شریف، تهران و امیرکبیر، دانشگاه آزاد، علوم کامپیوتر یا IT) مسیر خود را انتخاب کن." },
        { "@type": "HowToStep", position: 2, name: "تیک زدن دروس گذرانده‌شده", text: "درس‌هایی که پاس کرده‌ای تیک بزن یا از دکمه‌های پرکردن سریع پایان ترم ۲، ۴ و ۶ استفاده کن." },
        { "@type": "HowToStep", position: 3, name: "بررسی گراف پیش‌نیاز و چیدمان ترم بعد", text: "روی «نمایش گراف پیش‌نیاز» هر درس کلیک کن تا زنجیرهٔ گلوگاهی را ببینی و فهرست پیشنهادی ۱۸ تا ۱۹ واحدی ترم آینده را کپی یا چاپ کن." },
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
    <main className="cur-page">
      <StructuredData data={schemas} />
      <PublicBreadcrumbs items={breadcrumbs} />

      <header className="cur-hero">
        <p className="cur-eyebrow">ابزار رایگان دانشجویان کامپیوتر · ۶ چارت کامل بدون ثبت‌نام</p>
        <h1>چارت درسی تعاملی و گراف پیش‌نیاز مهندسی کامپیوتر، علوم کامپیوتر و IT</h1>
        <p>
          درس‌های پاس‌شده‌ات را تیک بزن تا بلافاصله <strong>دروس بازشده برای انتخاب واحد ترم بعد</strong>،
          <strong> طول زنجیرهٔ پیش‌نیازهای باقی‌مانده</strong> (برای پیشگیری از ترم اضافه) و
          <strong> درس‌های مشترک با کنکور ارشد ۱۴۰۶</strong> را یک‌جا ببینی.
        </p>
      </header>

      <CurriculumPlannerClient tracks={CS_CURRICULA} />

      <section className="cur-sec" aria-labelledby="cur-compare-title">
        <h2 id="cur-compare-title">مقایسهٔ سریع چارت کارشناسی مهندسی کامپیوتر، علوم کامپیوتر و IT</h2>
        <p>
          بسیاری از دانشجویان هنگام انتخاب واحد یا تصمیم برای تغییر رشته و کنکور ارشد می‌پرسند تفاوت دقیق ساختار واحدهای این سه رشته چیست. جدول زیر نمای فشردهٔ مقایسهٔ سه‌گانه است:
        </p>
        <div className="cur-table-wrap">
          <table className="cur-table">
            <thead>
              <tr>
                <th scope="col">شاخص آموزشی</th>
                <th scope="col">مهندسی کامپیوتر (CE)</th>
                <th scope="col">علوم کامپیوتر (CS)</th>
                <th scope="col">فناوری اطلاعات (IT)</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>مجموع واحد کارشناسی</strong></td>
                <td>۱۴۰ تا ۱۴۲ واحد</td>
                <td>۱۳۵ تا ۱۳۸ واحد</td>
                <td>۱۴۰ واحد</td>
              </tr>
              <tr>
                <td><strong>محور اصلی دروس</strong></td>
                <td>الگوریتم، سیستم، سخت‌افزار، هوش و نرم‌افزار</td>
                <td>ریاضیات، الگوریتم، پیچیدگی، یادگیری ماشین و نظریه</td>
                <td>شبکه، پایگاه داده، امنیت، وب و مدیریت کسب‌وکار IT</td>
              </tr>
              <tr>
                <td><strong>سخت‌افزار و مدار</strong></td>
                <td>مدار منطقی، الکتریکی، معماری و ریزپردازنده + آز</td>
                <td>فقط مبانی سیستم‌های کامپیوتری (سبک‌تر)</td>
                <td>مدار و معماری فشرده؛ تمرکز روی انتقال داده و شبکه</td>
              </tr>
              <tr>
                <td><strong>کد متناظر در کنکور ارشد ۱۴۰۶</strong></td>
                <td>مجموعهٔ ۱۲۷۷ (ضرایب ۱-۲-۴)</td>
                <td>مجموعهٔ ۱۲۰۹ (ریاضی و نظریه عمیق‌تر)</td>
                <td>مجموعهٔ ۱۲۷۶ (شبکه و پایگاه داده ضریب ۴)</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="cur-links">
          <Link href="/students">مرجع جامع دانشجویان کامپیوتر ←</Link>
          <Link href="/cs-tools">جعبه ابزار کامپیوتر (IEEE-754، Subnet و کارنو) ←</Link>
          <Link href="/term-gpa">محاسبه‌گر معدل ترم و مشروطی ←</Link>
          <Link href="/gpa-convert">تبدیل معدل ۲۰ به GPA 4.0 و WES ←</Link>
          <Link href="/guides/computer-engineering-new-chart-1403-vs-1396">مقایسهٔ چارت ۱۴۰۳ با ۱۳۹۶ ←</Link>
          <Link href="/guides/unit-selection-guide-computer-engineering-students">راهنمای انتخاب واحد ترم ۱ تا ۸ ←</Link>
          <Link href="/guides/university-academic-regulations-iran-cs-guide">قوانین حذف اضطراری، مشروطی و سنوات ←</Link>
          <Link href="/">مرجع کنکور ارشد کامپیوتر ۱۴۰۶ ←</Link>
        </div>
      </section>

      <section className="cur-sec cur-faq" aria-labelledby="cur-faq-title">
        <h2 id="cur-faq-title">پرسش‌های پرتکرار دربارهٔ چارت درسی و انتخاب واحد کامپیوتر</h2>
        {CURRICULUM_FAQS.map((item) => (
          <details key={item.question} open={item === CURRICULUM_FAQS[0]}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </section>

      <CiteDataBox
        url={url}
        label="چارت درسی تعاملی و گراف پیش‌نیاز مهندسی کامپیوتر، علوم کامپیوتر و IT — کنکور کامپیوتر"
        datasetRepoUrl="https://github.com/Mrostami97/konkur-computer-1406"
        zenodoUrl="https://zenodo.org/records/25152419"
        zenodoDoi="10.5281/zenodo.25152419"
        huggingFaceUrl="https://huggingface.co/datasets/error1997/konkur-computer-1406-budget"
        kaggleUrl="https://www.kaggle.com/datasets/muhammadrostami/iran-computer-engineering-exam-konkur-1386-1405"
      />
    </main>
  );
}
