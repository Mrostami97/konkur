import type { Metadata } from "next";
import Link from "next/link";
import { CiteDataBox } from "../../components/CiteDataBox";
import { PublicBreadcrumbs } from "../../components/PublicContent";
import { StructuredData } from "../../components/StructuredData";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { absoluteUrl, pageMetadata } from "../../lib/seo";
import { BrilliantTalentsClient } from "./BrilliantTalentsClient";
import "./brilliant-talents.css";

export const revalidate = 300;

const PATH = "/brilliant-talents";
const TITLE = "ارزیاب شانس استعداد درخشان ارشد کامپیوتر ۱۴۰۶ (بدون کنکور)";
const DESCRIPTION =
  "ابزار رایگان محاسبهٔ شانس پذیرش بدون کنکور استعداد درخشان ارشد کامپیوتر: بررسی شرط ۲۰٪ برتر، ۳/۴ واحد ترم ۶، ضریب دانشگاه مبدأ و شانس شریف تا آزاد.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

const BRILLIANT_FAQS = [
  {
    question: "شروط اصلی پذیرش بدون کنکور استعداد درخشان کارشناسی ارشد چیست؟",
    answer:
      "بر اساس آیین‌نامهٔ وزارت علوم، متقاضی باید پس از گذراندن حداقل سه چهارم واحدهای دوره (معمولاً ۱۰۵ تا ۱۰۷ واحد از ۱۴۲ واحد) تا پایان نیمسال ششم، جزو ۲۰ درصد برتر دانشجویان هم‌ورودی رشتهٔ خود باشد و حداکثر در ۸ نیمسال فارغ‌التحصیل شود.",
  },
  {
    question: "تفاوت ۱۰ درصد برتر با ۱۰ تا ۲۰ درصد برتر در فراخوان دانشگاه‌های برتر چیست؟",
    answer:
      "دانشجویان ۱۰ درصد برتر اولویت اصلی پذیرش در خود دانشگاه و دانشگاه‌های سطح ۱ (شریف، تهران، امیرکبیر) هستند؛ دانشجویان ۱۰ تا ۲۰ درصد برتر معمولاً پس از تکمیل ظرفیت ۱۰ درصد اول بررسی می‌شوند یا در خود دانشگاه و دانشگاه‌های سطح ۲ شانس قوی‌تری دارند.",
  },
  {
    question: "آیا دانشجویان دانشگاه آزاد، پیام‌نور و غیرانتفاعی هم می‌توانند برای استعداد درخشان دولتی اقدام کنند؟",
    answer:
      "بخش زیادی از فراخوان‌های دانشگاه‌های دولتی سطح ۱ شرط تحصیل در دورهٔ کارشناسی دانشگاه‌های دولتی (یا سطح‌بندی مشخص) را لحاظ می‌کنند، اما پذیرش استعداد درخشان داخلی دانشگاه آزاد برای ۲۰ درصد برتر واحدهای آزاد بسیار در دسترس است.",
  },
  {
    question: "زمان فراخوان‌های استعداد درخشان ارشد دانشگاه‌های ایران معمولاً چه ماهی است؟",
    answer:
      "بیشتر دانشگاه‌های برتر (شریف، تهران، امیرکبیر، علم‌وصنعت، بهشتی، فردوسی و صنعتی اصفهان) فراخوان استعداد درخشان را بین آبان تا بهمن هر سال منتشر می‌کنند و اعلام نتایج اولیه معمولاً در بهار و پیش یا هم‌زمان با کنکور ارشد است.",
  },
  {
    question: "آیا با وجود شانس خوب در استعداد درخشان باز هم باید در کنکور ارشد ثبت‌نام کنیم؟",
    answer:
      "قطعاً بله؛ ثبت‌نام در کنکور ارشد هیچ محدودیتی برای استعداد درخشان ایجاد نمی‌کند و بهترین بیمه در برابر تغییرات ظرفیت یا سخت‌گیری ناگهانی دانشگاه‌های هدف است.",
  },
] as const;

export default function BrilliantTalentsPage() {
  const url = absoluteUrl(PATH);
  const breadcrumbs = [
    { name: "خانه", href: "/" },
    { name: "مرجع دانشجویان کامپیوتر", href: "/students" },
    { name: "ارزیاب شانس استعداد درخشان" },
  ];
  const faqSchema = faqSchemaFromPairs([...BRILLIANT_FAQS], url);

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
      name: "چطور شانس پذیرش بدون کنکور استعداد درخشان ارشد کامپیوتر را بسنجیم؟",
      description: "بررسی ۳ شرط آیین‌نامه‌ای وزارت علوم، اعمال ضریب همترازی دانشگاه مبدأ و ارزیابی شانس پذیرش در دانشگاه‌های برتر.",
      step: [
        { "@type": "HowToStep", position: 1, name: "وارد کردن معدل و سطح دانشگاه مبدأ", text: "معدل کل تا پایان ترم ۶ و ردهٔ دانشگاه محل تحصیل کارشناسی را مشخص کن." },
        { "@type": "HowToStep", position: 2, name: "بررسی رتبهٔ ورودی و ۳/۴ واحدها", text: "بازهٔ رتبه در ورودی (۵٪ تا ۲۰٪) و تعداد واحدهای پاس‌شده تا پایان ترم ۶ را وارد کن." },
        { "@type": "HowToStep", position: 3, name: "ارزیابی شانس دانشگاه‌ها و تصمیم موازی کنکور", text: "شانس پذیرش در ۷ ردهٔ دانشگاهی را ببین و در صورت مرزی بودن، مسیر موازی کنکور ارشد ۱۴۰۶ را برنامه‌ریزی کن." },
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
    <main className="brt-page">
      <StructuredData data={schemas} />
      <PublicBreadcrumbs items={breadcrumbs} />

      <header className="brt-hero">
        <p className="brt-eyebrow">ابزار رایگان پذیرش بدون کنکور ارشد · ویژهٔ دانشجویان کامپیوتر</p>
        <h1>ارزیاب شانس پذیرش بدون کنکور استعداد درخشان ارشد کامپیوتر</h1>
        <p>
          بررسی کن آیا هر سه شرط <strong>آیین‌نامهٔ استعداد درخشان وزارت علوم</strong> (۲۰٪ برتر، سه چهارم واحدها تا
          ترم ۶ و فارغ‌التحصیلی ۸ ترمه) را داری و با توجه به <strong>ضریب همترازی دانشگاه مبدأ</strong>، در شریف، تهران،
          امیرکبیر، علم‌وصنعت و قطب‌های استانی چه شانسی داری.
        </p>
      </header>

      <BrilliantTalentsClient />

      <section className="brt-sec" aria-labelledby="brt-table-title">
        <h2 id="brt-table-title">مقایسهٔ خلاصهٔ معیارهای استعداد درخشان دانشگاه‌های برتر کامپیوتر</h2>
        <div className="brt-table-wrap">
          <table className="brt-table">
            <thead>
              <tr>
                <th>دانشگاه هدف</th>
                <th>بازهٔ معمول فراخوان</th>
                <th>معیار اصلی پذیرش</th>
                <th>نکتهٔ کلیدی</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>صنعتی شریف و تهران</strong></td>
                <td>آذر تا دی هر سال</td>
                <td>۱۰٪ برتر دانشگاه‌های سطح ۱ + همترازی معدل + رزومه</td>
                <td>المپیاد علمی، ICPC و مقاله امتیاز ویژه ایجاد می‌کند</td>
              </tr>
              <tr>
                <td><strong>امیرکبیر، علم‌وصنعت و بهشتی</strong></td>
                <td>آذر تا بهمن هر سال</td>
                <td>۱۵٪ تا ۲۰٪ برتر دولتی با همترازی دانشگاه مبدأ</td>
                <td>گزینهٔ عالی برای ۱۰٪ برتر دانشگاه‌های قطب استانی</td>
              </tr>
              <tr>
                <td><strong>فردوسی، صنعتی اصفهان، شیراز، تبریز</strong></td>
                <td>آذر تا اسفند هر سال</td>
                <td>۲۰٪ برتر دانشگاه‌های دولتی + اولویت داخلی</td>
                <td>نرخ پذیرش بسیار خوب برای دانشجویان ممتاز خود دانشگاه</td>
              </tr>
              <tr>
                <td><strong>دانشگاه آزاد (علوم و تحقیقات و واحدها)</strong></td>
                <td>بهار / هم‌زمان با انتخاب رشته</td>
                <td>معدل بالای ۱۷ (برخی رشته‌ها ۱۶) و شرط ۲۰٪ برتر آزاد</td>
                <td>مسیر مستقل از طریق سامانهٔ سنجش و پذیرش دانشگاه آزاد</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="brt-links">
          <Link href="/guides/brilliant-talents-master-computer-engineering-iran-guide">راهنمای جامع آیین‌نامهٔ استعداد درخشان ←</Link>
          <Link href="/guides/computer-engineering-student-olympiad-iran-guide">المپیاد علمی دانشجویی کامپیوتر ←</Link>
          <Link href="/guides/icpc-and-competitive-programming-roadmap-iran-cs">نقشهٔ راه ICPC و برنامه‌نویسی رقابتی ←</Link>
          <Link href="/students">مرجع جامع دانشجویان کامپیوتر ←</Link>
          <Link href="/">مرجع کنکور ارشد کامپیوتر ۱۴۰۶ ←</Link>
        </div>
      </section>

      <section className="brt-sec brt-faq" aria-labelledby="brt-faq-title">
        <h2 id="brt-faq-title">پرسش‌های پرتکرار دربارهٔ استعداد درخشان ارشد کامپیوتر</h2>
        {BRILLIANT_FAQS.map((item) => (
          <details key={item.question} open={item === BRILLIANT_FAQS[0]}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </section>

      <CiteDataBox
        url={url}
        label="ارزیاب شانس پذیرش بدون کنکور استعداد درخشان ارشد کامپیوتر — کنکور کامپیوتر"
        datasetRepoUrl="https://github.com/Mrostami97/konkur-computer-1406"
        zenodoUrl="https://zenodo.org/records/25152419"
        zenodoDoi="10.5281/zenodo.25152419"
        huggingFaceUrl="https://huggingface.co/datasets/error1997/konkur-computer-1406-budget"
        kaggleUrl="https://www.kaggle.com/datasets/muhammadrostami/iran-computer-engineering-exam-konkur-1386-1405"
      />
    </main>
  );
}
