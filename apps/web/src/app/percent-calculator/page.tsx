import type { Metadata } from "next";
import Link from "next/link";
import { CiteDataBox } from "../../components/CiteDataBox";
import { PublicBreadcrumbs } from "../../components/PublicContent";
import { StructuredData } from "../../components/StructuredData";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { absoluteUrl, pageMetadata, SITE_NAME } from "../../lib/seo";
import { PercentCalculatorClient } from "./PercentCalculatorClient";
import "./percent-calculator.css";

export const revalidate = 300;

const PATH = "/percent-calculator";
const TITLE = "محاسبه درصد کنکور ارشد و دکتری ۱۴۰۶ (نمره منفی و زمان)";
const DESCRIPTION =
  "ماشین‌حساب آنلاین و رایگان درصد نمرهٔ منفی کنکور ارشد و دکتری کامپیوتر ۱۴۰۶، محاسبهٔ میانگین وزنی ۱-۲-۴ و ۱-۵-۵، هدف‌گذاری تعداد تست خالص و زمان‌بندی جلسه.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

const FAQS = [
  {
    question: "فرمول دقیق محاسبهٔ درصد کنکور ارشد و دکتری با نمرهٔ منفی چیست؟",
    answer:
      "در تمام آزمون‌های سازمان سنجش، هر ۳ پاسخ غلط یک پاسخ درست را خنثی می‌کند؛ بنابراین درصد واقعی برابر است با: ((۳ × تعداد درست − تعداد غلط) ÷ (۳ × تعداد کل سؤالات)) × ۱۰۰. اگر تعداد غلط‌ها از ۳ برابر درست‌ها بیشتر شود، درصد منفی ثبت می‌شود.",
  },
  {
    question: "میانگین وزنی کنکور ارشد کامپیوتر ۱۴۰۶ (کد ۱۲۷۷) چطور محاسبه می‌شود؟",
    answer:
      "در ساختار یکپارچهٔ ۱۴۰۶ برای تمام گرایش‌های مهندسی و علم کامپیوتر (۱۲۷۷)، ضریب زبان ۱، ضریب بستهٔ ریاضیات ۲ و ضریب بستهٔ دروس تخصصی ۴ است (مجموع ضرایب ۷). بنابراین میانگین وزنی برابر (زبان + ۲×ریاضیات + ۴×تخصصی) ÷ ۷ خواهد بود.",
  },
  {
    question: "در کنکور دکتری کامپیوتر ۱۴۰۶ (۲۳۵۴ و ۲۳۵۸) ضرایب جدید بدون GMAT چقدر است؟",
    answer:
      "با حذف استعداد تحصیلی (GMAT) در دکتری ۱۴۰۶، زبان ضریب ۱، مجموعهٔ ریاضیات ضریب ۵ و مجموعهٔ دروس تخصصی ضریب ۵ دارند (مجموع ضرایب ۱۱). بنابراین بیش از ۹۰ درصد وزن آزمون کتبی روی ریاضیات و تخصصی است.",
  },
  {
    question: "چه زمانی زدن تست شک‌دار از نظر ریاضی به نفع داوطلب است؟",
    answer:
      "اگر بین ۲ گزینه مردد هستید (احتمال ۵۰٪ درست و ۵۰٪ غلط)، امید ریاضی تست برابر +۰٫۳۳ نمره است و در بلندمدت به نفع شماست؛ اما حدس بین ۴ گزینه (احتمال ۲۵٪) امید ریاضی دقیقاً صفر دارد و فقط نوسان و ریسک منفی شدن تراز را بالا می‌برد.",
  },
  {
    question: "برای رتبهٔ زیر ۱۰۰ در ارشد کامپیوتر ۱۴۰۶ چند تست خالص در بستهٔ تخصصی لازم است؟",
    answer:
      "بر پایهٔ کارنامه‌های واقعی ۱۴۰۴ و ۱۴۰۵ سایت کنکور کامپیوتر، رتبه‌های ۳۱ تا ۱۰۰ معمولاً در دروس تخصصی هسته‌ای میانگین ۵۰ تا ۵۵ درصد ثبت کرده‌اند؛ یعنی در یک بستهٔ ۷۵ سؤالی، حدود ۳۸ تا ۴۲ تست خالص (مثلاً ۴۲ درست و ۱۲ غلط یا ۳۹ درست و بدون غلط).",
  },
  {
    question: "بهترین روش مدیریت زمان در جلسهٔ کنکور ارشد کامپیوتر ۱۴۰۶ چیست؟",
    answer:
      "نگه‌داشتن ۱۰ تا ۱۵ دقیقه ذخیره در انتهای جلسه، رعایت قانون «توقف روی تست‌های زمان‌بر بیش از ۲ دقیقه» (تکنیک ضربدر و منها) و شروع از قوی‌ترین بستهٔ تخصصی که ضریب ۴ دارد، از اشتباهات رایج کمبود وقت در پایان دفترچه جلوگیری می‌کند.",
  },
] as const;

const PENALTY_REFERENCE_ROWS = [
  ["بستهٔ ۲۵ سؤالی (زبان)", "۱۲ درست، ۰ غلط", "۴۸٫۰٪", "۱۲ درست، ۶ غلط", "۴۰٫۰٪ (افت ۸٪)"],
  ["بستهٔ ۳۰ سؤالی (ریاضیات)", "۱۵ درست، ۰ غلط", "۵۰٫۰٪", "۱۵ درست، ۹ غلط", "۴۰٫۰٪ (افت ۱۰٪)"],
  ["بستهٔ ۴۵ سؤالی (دکتری تخصصی)", "۲۴ درست، ۰ غلط", "۵۳٫۳٪", "۲۴ درست، ۹ غلط", "۴۶٫۷٪ (افت ۶٫۷٪)"],
  ["بستهٔ ۷۵ سؤالی (تخصصی ارشد)", "۴۰ درست، ۰ غلط", "۵۳٫۳٪", "۴۰ درست، ۱۵ غلط", "۴۶٫۷٪ (افت ۶٫۷٪)"],
] as const;

export default function PercentCalculatorPage() {
  const url = absoluteUrl(PATH);
  const faqSchema = faqSchemaFromPairs([...FAQS], url);

  const structured: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      name: TITLE,
      description: DESCRIPTION,
      url,
      inLanguage: "fa-IR",
      isPartOf: { "@id": absoluteUrl("/#website") },
      mainEntity: { "@id": `${url}#app` },
    },
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      "@id": `${url}#app`,
      name: "ماشین‌حساب درصد نمرهٔ منفی، هدف‌گذاری تست و زمان‌بندی کنکور ۱۴۰۶",
      description: DESCRIPTION,
      url,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any",
      inLanguage: "fa-IR",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: 0, priceCurrency: "IRR", availability: "https://schema.org/InStock" },
      provider: { "@id": absoluteUrl("/#organization") },
    },
    ...(faqSchema ? [faqSchema] : []),
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE_NAME, item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "ابزارهای کنکور ۱۴۰۶", item: absoluteUrl("/admissions") },
        { "@type": "ListItem", position: 3, name: "محاسبهٔ درصد و زمان‌بندی آزمون", item: url },
      ],
    },
  ];

  return (
    <main className="pc-page">
      <StructuredData data={structured} />
      <header className="pc-hero">
        <div className="pc-wrap">
          <PublicBreadcrumbs
            items={[
              { name: "خانه", href: "/" },
              { name: "انتخاب رشته و ابزارها", href: "/admissions" },
              { name: "محاسبهٔ درصد و زمان‌بندی ۱۴۰۶" },
            ]}
          />
          <h1>محاسبه درصد کنکور ارشد و دکتری کامپیوتر ۱۴۰۶ (نمره منفی و زمان)</h1>
          <p className="pc-lead">
            درصد واقعی هر بسته را با نمرهٔ منفی ۱/۳ سنجش و میانگین وزنی ۱۴۰۶ (ضرایب ۱-۲-۴ ارشد و ۱-۵-۵ دکتری بدون GMAT) حساب کن، دقیق ببین برای درصد هدفت چند تست خالص لازم داری و زمان جلسهٔ آزمون را دقیقه‌ای برنامه‌ریزی کن.
          </p>
          <div className="pc-facts">
            <span>فرمول نمرهٔ منفی: <b>۳ غلط = حذف ۱ درست</b></span>
            <span>پشتیبانی کامل <b>۱۲۷۷، ۱۲۷۶، ۱۲۰۹ و دکتری ۲۳۵۴/۲۳۵۸</b></span>
            <span>رایگان، آنی و بدون ثبت‌نام</span>
          </div>
        </div>
      </header>

      <div className="pc-wrap pc-body">
        <PercentCalculatorClient />

        <section className="pc-panel" aria-labelledby="pc-penalty-table-title">
          <div>
            <h2 id="pc-penalty-table-title">جدول سریع اثر نمرهٔ منفی در دفترچهٔ ارشد و دکتری ۱۴۰۶</h2>
            <p className="pc-sub">
              یکی از اشتباهات رایج در آزمون‌های آزمایشی و روز کنکور، زدن تست‌های شانسی برای «بالا بردن تعداد پاسخ‌ها» است. جدول زیر نشان می‌دهد چند غلط اضافی دقیقاً چند واحد درصد از کارنامه کم می‌کند:
            </p>
          </div>
          <div className="pc-table-wrap">
            <table className="pc-table">
              <caption>مقایسهٔ درصد با نمرهٔ منفی و بدون نمرهٔ منفی در بسته‌های استاندارد کنکور کامپیوتر</caption>
              <thead>
                <tr>
                  <th scope="col">بستهٔ امتحانی</th>
                  <th scope="col">سناریوی دقیق (بدون غلط)</th>
                  <th scope="col">درصد خالص</th>
                  <th scope="col">سناریوی پرریسک (با غلط)</th>
                  <th scope="col">درصد نهایی با نمرهٔ منفی</th>
                </tr>
              </thead>
              <tbody>
                {PENALTY_REFERENCE_ROWS.map((row) => (
                  <tr key={row[0]}>
                    <th scope="row">{row[0]}</th>
                    <td>{row[1]}</td>
                    <td><strong>{row[2]}</strong></td>
                    <td>{row[3]}</td>
                    <td>{row[4]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="pc-panel pc-faq" id="faq" aria-labelledby="pc-faq-title">
          <h2 id="pc-faq-title">پرسش‌های پرتکرار دربارهٔ محاسبهٔ درصد، نمرهٔ منفی و زمان‌بندی ۱۴۰۶</h2>
          <div>
            {FAQS.map((item) => (
              <details key={item.question}>
                <summary><h3>{item.question}</h3></summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="pc-panel" aria-labelledby="pc-next-title">
          <h2 id="pc-next-title">ابزارها و راهنماهای مکمل برای تحلیل کارنامهٔ ۱۴۰۶</h2>
          <ul className="pc-links">
            <li><Link href="/rank-calculator/master-computer-engineering">تخمین رتبه رایگان ارشد کامپیوتر ۱۴۰۶ با معدل و ۱٬۹۸۲ کارنامه</Link></li>
            <li><Link href="/study-planner">برنامه‌ریز هوشمند مطالعه و روزشمار کنکور کامپیوتر ۱۴۰۶ (خروجی PDF)</Link></li>
            <li><Link href="/articles/exam-1405-analysis">تحلیل کنکور ارشد کامپیوتر ۱۴۰۵ (کلید، دشواری و درصد قبولی)</Link></li>
            <li><Link href="/report-cards">بانک ۱٬۹۸۲ کارنامهٔ واقعی ۱۴۰۴ و ۱۴۰۵ + میانهٔ ۲۸ رشته‌محل</Link></li>
            <li><Link href="/phd">مرجع و محاسبه‌گر کنکور دکتری کامپیوتر ۱۴۰۶ (۱-۵-۵ بدون GMAT)</Link></li>
            <li><Link href="/budget">بودجه‌بندی ۱۷ ساله و میانهٔ درصد هر بازهٔ رتبه</Link></li>
            <li><Link href="/programs">بانک ۶۸۵ کد رشته‌محل و ۶٬۸۹۰ ظرفیت رسمی ۱۴۰۵</Link></li>
            <li><Link href="/english-vocab">بانک ۱۲۰ واژهٔ پرتکرار زبان + فلش‌کارت رایگان</Link></li>
            <li><Link href="/guides/master-computer-taraz-and-key-objection">فرمول تراز، نمرهٔ منفی و نحوهٔ اعتراض به کلید سنجش</Link></li>
            <li><Link href="/guides/master-computer-mock-exams-and-analysis-1406">راهنمای آزمون آزمایشی و تحلیل کارنامهٔ ارشد ۱۴۰۶</Link></li>
            <li><Link href="/guides/master-computer-1406-exam-session-time-management-and-order">مدیریت زمان و ترتیب پاسخگویی دروس کنکور ارشد ۱۴۰۶ (ساختار ۱-۲-۴)</Link></li>
            <li><Link href="/guides/master-computer-1406-study-mistakes-and-percentage-recovery">۱۰ اشتباه مرگبار کنکور ارشد کامپیوتر ۱۴۰۶ و راه جبران درصد</Link></li>
            <li><Link href="/products">محصولات و بانک تست کنکور کامپیوتر (اول رایگان، بعد خرید کم‌هزینه)</Link></li>
          </ul>
          <CiteDataBox
            url={url}
            label="ماشین‌حساب درصد نمرهٔ منفی و زمان‌بندی کنکور ارشد و دکتری ۱۴۰۶ — کنکور کامپیوتر"
            datasetRepoUrl="https://github.com/Mrostami97/konkur-computer-rank-1406"
            zenodoUrl="https://zenodo.org/records/25452041"
            zenodoDoi="10.5281/zenodo.25452041"
            huggingFaceUrl="https://huggingface.co/spaces/error1997/konkur-computer-1406-calculator"
            huggingFaceLabel="Hugging Face Space"
            kaggleUrl="https://www.kaggle.com/datasets/muhammadrostami/iran-cs-1405-capacities-685-and-rank-medians"
            pypiUrl="https://pypi.org/project/konkur-computer-rank-1406/"
          />
        </section>
      </div>
    </main>
  );
}
