import type { Metadata } from "next";
import Link from "next/link";
import { CiteDataBox } from "../../components/CiteDataBox";
import { PublicBreadcrumbs } from "../../components/PublicContent";
import { StructuredData } from "../../components/StructuredData";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { absoluteUrl, pageMetadata } from "../../lib/seo";
import { CsToolsClient } from "./CsToolsClient";
import "./cs-tools.css";

export const revalidate = 300;

const PATH = "/cs-tools";
const TITLE = "جعبه ابزار کامپیوتر؛ تبدیل مبنا، IEEE-754، Subnet و کارنو";
const DESCRIPTION =
  "۴ ابزار رایگان دانشجویان کامپیوتر بدون ثبت‌نام: تبدیل مبنا و ممیز شناور IEEE-754، محاسبه‌گر Subnetting و CIDR، ساده‌ساز جدول کارنو (K-Map) و جدول Big-O.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

const CS_TOOLS_FAQS = [
  {
    question: "چطور عدد اعشاری منفی مانند −13.625 در استاندارد IEEE-754 ۳۲-بیتی ذخیره می‌شود؟",
    answer:
      "بیت علامت ۱ است (منفی)، مقدار 13.625 در مبنای دو برابر 1101.101 = 1.101101 × 2³ است؛ بنابراین توان بایاس‌شده برابر 3 + 127 = 130 (10000010) و مانتیس برابر 101101 به‌همراه ۱۷ صفر می‌شود که خروجی هگز آن 0xC15A0000 است.",
  },
  {
    question: "در محاسبهٔ Subnetting تعداد میزبان‌های قابل استفاده چرا ۲ عدد کمتر از کل IPهاست؟",
    answer:
      "در هر زیرشبکهٔ IPv4 (به‌جز لینک‌های نقطه‌به‌نقطهٔ /31 و میزبان تک‌نقطه‌ای /32)، اولین آدرس برای Network ID و آخرین آدرس برای Broadcast رزرو است؛ بنابراین تعداد میزبان‌های قابل استفاده برابر 2^(32 − prefix) − 2 خواهد بود.",
  },
  {
    question: "ساده‌ساز جدول کارنو این صفحه چطور حالت‌های بی‌اهمیت (Don't Care / X) را مدیریت می‌کند؟",
    answer:
      "با کلیک دوم روی هر خانه می‌توانید مقدار آن را روی X قرار دهید. الگوریتم Quine-McCluskey از خانه‌های X تنها زمانی استفاده می‌کند که گروه‌های ۲، ۴ یا ۸ تایی بزرگ‌تر بسازند و عبارت SOP را کوتاه‌تر کنند.",
  },
  {
    question: "چرا در مقایسهٔ پیچیدگی زمانی (Big-O) سقف ۱۰⁸ عملیات مهم است؟",
    answer:
      "در تمرین‌های برنامه‌نویسی، مسابقات ICPC و داورهای آنلاین مثل Quera و Codeforces، یک برنامهٔ C++ استاندارد در ۱ ثانیه حدود ۱۰⁸ عملیات پایه انجام می‌دهد؛ بنابراین برای n = 10000 الگوریتم O(n²) لب مرز و برای n = 100000 حتماً نیازمند O(n log n) یا O(n) هستید.",
  },
  {
    question: "آیا این ۴ ابزار برای تمرین دروس کنکور ارشد کامپیوتر ۱۴۰۶ هم کاربرد دارند؟",
    answer:
      "بله؛ مکمل ۲ و IEEE-754 مستقیماً در معماری کامپیوتر (ضریب ۴)، جدول کارنو در مدارهای منطقی (ضریب ۴)، Big-O در داده‌ساختارها و الگوریتم‌ها (ضریب ۴) و Subnetting در کنکور ارشد فناوری اطلاعات ۱۲۷۶ (ضریب ۴) پرتکرارند.",
  },
] as const;

export default function CsToolsPage() {
  const url = absoluteUrl(PATH);
  const breadcrumbs = [
    { name: "خانه", href: "/" },
    { name: "مرجع دانشجویان کامپیوتر", href: "/students" },
    { name: "جعبه ابزار مهندسی کامپیوتر" },
  ];
  const faqSchema = faqSchemaFromPairs([...CS_TOOLS_FAQS], url);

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
      name: "چطور از جعبه ابزار مهندسی کامپیوتر برای تمرین، آزمایشگاه و شب امتحان استفاده کنیم؟",
      description: "انتخاب یکی از ۴ ابزار تبدیل مبنا و IEEE-754، Subnetting، جدول کارنو یا Big-O و دریافت خروجی دقیق بدون ثبت‌نام.",
      step: [
        { "@type": "HowToStep", position: 1, name: "انتخاب تب ابزار موردنیاز", text: "یکی از ۴ تب تبدیل مبنا/IEEE-754، محاسبه‌گر Subnetting، ساده‌ساز جدول کارنو یا پیچیدگی Big-O را انتخاب کن." },
        { "@type": "HowToStep", position: 2, name: "ورود داده یا انتخاب نمونهٔ امتحانی", text: "عدد، آدرس IP، خانه‌های جدول کارنو یا مقدار n را تنظیم کن تا پاسخ دقیق و گام‌به‌گام فوری نمایش داده شود." },
        { "@type": "HowToStep", position: 3, name: "کپی یا ذخیرهٔ خروجی و تمرین بیشتر", text: "خروجی را کپی یا چاپ PDF کن و از لینک‌های پایین هر ابزار به تقلب‌نامهٔ شب امتحان و تست‌های همان درس برو." },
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
    <main className="cst-page">
      <StructuredData data={schemas} />
      <PublicBreadcrumbs items={breadcrumbs} />

      <header className="cst-hero">
        <p className="cst-eyebrow">۴ ابزار فنی روزمرهٔ دانشجوی کامپیوتر · بدون ثبت‌نام و ۱۰۰٪ دقیق</p>
        <h1>جعبه ابزار مهندسی کامپیوتر؛ تبدیل مبنا، IEEE-754، Subnetting، کارنو و Big-O</h1>
        <p>
          چهار محاسبه‌گر پرتکرار کلاس‌ها، آزمایشگاه‌ها و شب امتحان مهندسی و علوم کامپیوتر در یک صفحهٔ سریع:
          تبدیل مبنا و <strong>ممیز شناور IEEE-754</strong>، محاسبه‌گر <strong>IPv4 Subnetting</strong>،
          ساده‌ساز خودکار <strong>جدول کارنو (K-Map)</strong> و شبیه‌ساز <strong>پیچیدگی زمانی Big-O</strong>.
        </p>
      </header>

      <CsToolsClient />

      <section className="cst-sec" aria-labelledby="cst-map-title">
        <h2 id="cst-map-title">کدام ابزار دقیقاً برای کدام درس کارشناسی و کنکور به کار می‌آید؟</h2>
        <div className="cst-table-wrap">
          <table className="cst-table">
            <thead>
              <tr>
                <th>ابزار</th>
                <th>دروس کارشناسی مرتبط</th>
                <th>کاربرد در تمرین و امتحان</th>
                <th>جایگاه در کنکور ارشد ۱۴۰۶</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>تبدیل مبنا و IEEE-754</strong></td>
                <td>مبانی برنامه‌سازی، مدار منطقی، معماری کامپیوتر</td>
                <td>چک کردن پاسخ مکمل ۲، سرریز و نمایش ۳۲ بیتی اعداد اعشاری</td>
                <td>معماری کامپیوتر و مدار منطقی (ضریب ۴)</td>
              </tr>
              <tr>
                <td><strong>محاسبه‌گر Subnetting / CIDR</strong></td>
                <td>شبکه‌های کامپیوتری و آزمایشگاه شبکه</td>
                <td>تقسیم زیرشبکه، یافتن Network/Broadcast و تنظیم Packet Tracer</td>
                <td>ارشد فناوری اطلاعات ۱۲۷۶ (ضریب ۴)</td>
              </tr>
              <tr>
                <td><strong>ساده‌ساز جدول کارنو (K-Map)</strong></td>
                <td>مدارهای منطقی و آزمایشگاه مدار</td>
                <td>تأیید عبارت SOP کمینه و مدیریت حالات Don&apos;t Care (X)</td>
                <td>مدارهای منطقی ۱۲۷۷ (ضریب ۴)</td>
              </tr>
              <tr>
                <td><strong>مقایسه‌گر Big-O</strong></td>
                <td>ساختمان داده‌ها، طراحی الگوریتم و ICPC</td>
                <td>تحلیل پیچیدگی الگوریتم‌ها و جلوگیری از Time Limit Exceeded</td>
                <td>داده‌ساختار و الگوریتم ۱۲۷۷ (ضریب ۴)</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="cst-inline-links">
          <Link href="/students">مرجع جامع دانشجویان کامپیوتر ←</Link>
          <Link href="/curriculum">چارت درسی و گراف پیش‌نیاز ←</Link>
          <Link href="/term-gpa">محاسبه‌گر معدل ترم و مشروطی ←</Link>
          <Link href="/guides/databases-sql-and-normalization-exam-cheat-sheet">تقلب‌نامهٔ شب امتحان پایگاه داده ←</Link>
          <Link href="/guides/computer-networks-subnetting-and-protocols-cheat-sheet">تقلب‌نامهٔ شب امتحان شبکه ←</Link>
          <Link href="/guides/linux-wsl2-and-git-github-survival-guide-cs-students">راهنمای لینوکس (WSL2) و Git ←</Link>
          <Link href="/">مرجع کنکور ارشد کامپیوتر ۱۴۰۶ ←</Link>
        </div>
      </section>

      <section className="cst-sec cst-faq" aria-labelledby="cst-faq-title">
        <h2 id="cst-faq-title">پرسش‌های پرتکرار دربارهٔ ابزارهای فنی کامپیوتر</h2>
        {CS_TOOLS_FAQS.map((item) => (
          <details key={item.question} open={item === CS_TOOLS_FAQS[0]}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </section>

      <CiteDataBox
        url={url}
        label="جعبه ابزار مهندسی کامپیوتر (تبدیل مبنا، IEEE-754، Subnetting، کارنو و Big-O) — کنکور کامپیوتر"
        datasetRepoUrl="https://github.com/Mrostami97/konkur-computer-1406"
        zenodoUrl="https://zenodo.org/records/25152419"
        zenodoDoi="10.5281/zenodo.25152419"
        huggingFaceUrl="https://huggingface.co/datasets/error1997/konkur-computer-1406-budget"
        kaggleUrl="https://www.kaggle.com/datasets/muhammadrostami/iran-computer-engineering-exam-konkur-1386-1405"
      />
    </main>
  );
}
