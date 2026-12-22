import type { Metadata } from "next";
import Link from "next/link";
import { CiteDataBox } from "../../components/CiteDataBox";
import { PublicBreadcrumbs } from "../../components/PublicContent";
import { StructuredData } from "../../components/StructuredData";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { absoluteUrl, pageMetadata, SITE_NAME } from "../../lib/seo";
import { PosterActionsClient } from "./PosterActionsClient";
import "./poster-1406.css";

export const revalidate = 300;

const PATH = "/poster-1406";
const TITLE = "پوستر یک‌صفحه‌ای نقشه کنکور ارشد کامپیوتر ۱۴۰۶ (دانلود PDF)";
const DESCRIPTION =
  "نسخهٔ چاپی و دانلود رایگان پوستر یک‌صفحه‌ای A4 کنکور ارشد کامپیوتر ۱۴۰۶: ۱۱ درس و ضرایب ۱-۲-۴، ۵ درس حذف‌شده، بودجهٔ ۱۷ ساله، تقویم و رتبهٔ ۵ دانشگاه برتر.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

const POSTER_SUBJECT_ROWS = [
  ["زبان انگلیسی", "ضریب ۱ (۱۴٪)", "زبان عمومی و تخصصی (۲۰–۲۵ تست)", "واژگان پرتکرار + درک مطلب"],
  ["ریاضیات (۳ درس)", "ضریب ۲ (۲۹٪)", "گسسته، آمار و احتمال، جبر خطی (جدید)", "جبر خطی جایگزین ریاضی ۱ و ۲"],
  ["تخصصی — هستهٔ نرم‌افزار", "ضریب ۴", "داده‌ساختارها و الگوریتم‌ها + مبانی برنامه‌سازی (جدید)", "پرتست‌ترین محور کل آزمون"],
  ["تخصصی — سیستم و سخت‌افزار", "ضریب ۴", "سیستم‌های عامل، معماری کامپیوتر، مدارهای منطقی", "پایپ‌لاین، کش، CPU و حافظهٔ مجازی"],
  ["تخصصی — نظریه و هوش", "ضریب ۴ (جمع ۵۷٪)", "نظریهٔ زبان‌ها و ماشین‌ها + هوش مصنوعی", "حجم کم، بازده تراز بسیار بالا"],
] as const;

const TOP5_UNIVERSITIES = [
  ["صنعتی شریف", "۱۵ (هوش) · ۳۹ (نرم‌افزار)", "۵۸ (معماری) · ۶۶ (بیوانفورماتیک)", "میانگین ۵۵–۶۵٪"],
  ["دانشگاه تهران", "۴۲ (هوش) · ۶۸ (نرم‌افزار)", "نوبت دوم (شبانه): ~۲۲۰–۳۱۰", "میانگین ۴۸–۵۶٪"],
  ["صنعتی امیرکبیر", "۹۶ (هوش) · ۱۲۴ (نرم‌افزار)", "نوبت دوم (شبانه): ~۳۰۰–۴۲۰", "میانگین ۴۴–۵۲٪"],
  ["علم و صنعت ایران", "۱۵۴ (هوش) · ۱۸۶ (نرم‌افزار)", "معماری و امنیت: ~۲۳۰–۳۱۰", "میانگین ۴۰–۴۸٪"],
  ["شهید بهشتی", "۱۸۴ (هوش) · ۲۲۸ (نرم‌افزار)", "نوبت دوم (شبانه): ~۴۲۰–۵۸۰", "میانگین ۳۸–۴۶٪"],
] as const;

const RANK_TARGETS = [
  { band: "رتبه ۱ تا ۳۰", avg: "۵۵٪ تا ۶۵٪", note: "هوش و نرم‌افزار شریف / تهران" },
  { band: "رتبه ۳۱ تا ۱۰۰", avg: "۴۷٪ تا ۵۵٪", note: "روزانهٔ شریف، تهران، امیرکبیر" },
  { band: "رتبه ۱۰۱ تا ۳۰۰", avg: "۳۶٪ تا ۴۶٪", note: "روزانهٔ تهران/علم‌وصنعت/بهشتی" },
  { band: "رتبه ۳۰۱ تا ۱۰۰۰", avg: "۲۴٪ تا ۳۵٪", note: "روزانه مراکز استان / شبانه تهران" },
] as const;

const FAQS = [
  {
    question: "چطور پوستر نقشهٔ کنکور ارشد کامپیوتر ۱۴۰۶ را به‌صورت یک صفحه PDF A4 ذخیره کنیم؟",
    answer:
      "روی دکمهٔ «چاپ / ذخیره PDF یک‌صفحه‌ای (A4)» کلیک کنید و در پنجرهٔ چاپ مرورگر، گزینهٔ Save as PDF و سایز A4 را انتخاب کنید. استایل چاپ صفحه طوری تنظیم شده که تمام جدول‌ها، تاریخ‌ها و میانهٔ ۵ دانشگاه برتر دقیقاً در یک صفحهٔ تمیز جا بگیرند.",
  },
  {
    question: "آیا اعداد میانهٔ رتبهٔ ۵ دانشگاه برتر روی پوستر واقعی هستند؟",
    answer:
      "بله؛ تمام بازه‌ها و میانه‌های درج‌شده در پوستر از دیتاست واقعی ۱٬۹۸۲ کارنامهٔ پذیرفته‌شدگان کنکور ارشد کامپیوتر (۱۴۰۰ تا ۱۴۰۵) و کاتالوگ رسمی ۶۸۵ کدرشته‌محل سازمان سنجش در سایت کنکور کامپیوتر استخراج شده‌اند.",
  },
  {
    question: "کدام ۵ درس در پوستر ۱۴۰۶ از مجموعهٔ مهندسی کامپیوتر (۱۲۷۷) حذف شده‌اند؟",
    answer:
      "ریاضی عمومی ۱ و ۲، شبکه‌های کامپیوتری، پایگاه داده، سیگنال‌ها و سیستم‌ها و الکترونیک دیجیتال از مجموعهٔ ۱۲۷۷ حذف شده‌اند و به‌جای آن‌ها جبر خطی (ضریب ۲) و مبانی کامپیوتر و برنامه‌سازی (ضریب ۴) اضافه شده‌اند.",
  },
  {
    question: "آیا بازنشر این پوستر در کانال‌ها و گروه‌های درسی مجاز است؟",
    answer:
      "بله؛ این پوستر با مجوز باز CC BY 4.0 منتشر شده است و بازنشر فایل PDF یا تصویر آن با حفظ نام و نشانی سایت کنکور کامپیوتر (kunkurcomputer.ir) برای تمام داوطلبان و گروه‌های مطالعه کاملاً آزاد است.",
  },
  {
    question: "چطور بعد از دانلود پوستر، برنامهٔ ساعت مطالعهٔ هفتگی خودمان را بسازیم؟",
    answer:
      "پس از دیدن وزن هر درس روی پوستر، وارد ابزار رایگان «برنامه‌ریز مطالعه و روزشمار ۱۴۰۶» (/study-planner) شوید، ساعت هفتگی و سطح فعلی هر درس را بزنید تا تقسیم ساعت دقیق شما تا ۱۶ اردیبهشت ۱۴۰۶ تولید شود.",
  },
] as const;

export default function Poster1406Page() {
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
      mainEntity: { "@id": `${url}#poster` },
    },
    {
      "@context": "https://schema.org",
      "@type": "DigitalDocument",
      "@id": `${url}#poster`,
      name: "پوستر یک‌صفحه‌ای A4 نقشهٔ کامل کنکور ارشد کامپیوتر ۱۴۰۶ (کد ۱۲۷۷)",
      description: DESCRIPTION,
      url,
      inLanguage: "fa-IR",
      isAccessibleForFree: true,
      license: "https://creativecommons.org/licenses/by/4.0/",
      author: { "@id": absoluteUrl("/#organization") },
    },
    ...(faqSchema ? [faqSchema] : []),
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE_NAME, item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "برنامه‌ریز و ابزارها", item: absoluteUrl("/study-planner") },
        { "@type": "ListItem", position: 3, name: "پوستر نقشهٔ ۱۴۰۶", item: url },
      ],
    },
  ];

  return (
    <main className="ps-page">
      <StructuredData data={structured} />
      <header className="ps-hero">
        <div className="ps-wrap">
          <PublicBreadcrumbs
            items={[
              { name: "خانه", href: "/" },
              { name: "برنامه‌ریز ۱۴۰۶", href: "/study-planner" },
              { name: "پوستر یک‌صفحه‌ای A4 کنکور ارشد کامپیوتر ۱۴۰۶" },
            ]}
          />
          <h1>پوستر یک‌صفحه‌ای نقشهٔ کامل کنکور ارشد کامپیوتر ۱۴۰۶ (چاپی A4)</h1>
          <p className="ps-lead">
            تمام اطلاعات حیاتی کنکور ارشد کامپیوتر ۱۴۰۶ (کد ۱۲۷۷) در یک صفحهٔ استاندارد A4 برای میز مطالعه و ذخیرهٔ PDF: جدول ۱۱ درس و ضرایب ۱-۲-۴، ۵ درس حذف‌شده، تقویم رسمی سنجش و میانهٔ رتبهٔ قبولی ۵ دانشگاه برتر از ۱٬۹۸۲ کارنامه.
          </p>
        </div>
      </header>

      <div className="ps-wrap ps-body">
        <PosterActionsClient />

        <article className="ps-sheet" id="poster-a4-sheet" aria-label="پوستر یک‌صفحه‌ای کنکور ارشد کامپیوتر ۱۴۰۶">
          <header className="ps-sheet-head">
            <div>
              <h2>نقشهٔ کامل کنکور ارشد مهندسی کامپیوتر ۱۴۰۶ (مجموعهٔ ۱۲۷۷)</h2>
              <p>ساختار یکپارچهٔ ضرایب ۱-۲-۴ · تقویم رسمی سنجش · میانهٔ رتبهٔ ۵ دانشگاه برتر (۱٬۹۸۲ کارنامه)</p>
            </div>
            <div className="ps-brand-tag">
              <span>کنکور کامپیوتر · محمد رستمی</span>
              <small dir="ltr">kunkurcomputer.ir</small>
            </div>
          </header>

          <div className="ps-dates-strip">
            <div className="ps-date-box">
              <span>ثبت‌نام ارشد ۱۴۰۶</span>
              <strong>۳۰ آذر تا ۶ دی ۱۴۰۵</strong>
            </div>
            <div className="ps-date-box">
              <span>آزمون ارشد ۱۴۰۶</span>
              <strong>۱۶ و ۱۷ اردیبهشت ۱۴۰۶</strong>
            </div>
            <div className="ps-date-box">
              <span>آزمون دکتری ۱۴۰۶</span>
              <strong>۱۶ بهمن ۱۴۰۵ (بدون GMAT)</strong>
            </div>
            <div className="ps-date-box">
              <span>ظرفیت کل کشور</span>
              <strong>۶٬۸۹۰ صندلی · ۶۸۵ کد</strong>
            </div>
          </div>

          <div className="ps-two-col">
            <div className="ps-block">
              <h3>۱. جدول رسمی ۱۱ درس و ضرایب یکپارچه ۱۴۰۶ (زبان ۱ · ریاضی ۲ · تخصصی ۴)</h3>
              <div className="ps-table-wrap">
                <table className="ps-table">
                  <thead>
                    <tr>
                      <th scope="col">بسته</th>
                      <th scope="col">ضریب</th>
                      <th scope="col">درس‌های رسمی ۱۴۰۶</th>
                      <th scope="col">نکتهٔ کلیدی</th>
                    </tr>
                  </thead>
                  <tbody>
                    {POSTER_SUBJECT_ROWS.map((row) => (
                      <tr key={row[0]}>
                        <th scope="row">{row[0]}</th>
                        <td><strong>{row[1]}</strong></td>
                        <td>{row[2]}</td>
                        <td>{row[3]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="ps-removed">
                <strong>۵ درس حذف‌شده از ۱۲۷۷ در ۱۴۰۶:</strong> ریاضی عمومی ۱ و ۲، شبکه‌های کامپیوتری، پایگاه داده، سیگنال‌ها و سیستم‌ها و الکترونیک دیجیتال. (توجه: شبکه و پایگاه داده در مجموعهٔ فناوری اطلاعات کد ۱۲۷۶ با ضریب ۴ باقی مانده‌اند.)
              </div>
            </div>

            <div className="ps-block">
              <h3>۲. میانهٔ رتبهٔ قبولی ۵ دانشگاه برتر (۱٬۹۸۲ کارنامهٔ واقعی)</h3>
              <div className="ps-table-wrap">
                <table className="ps-table">
                  <thead>
                    <tr>
                      <th scope="col">دانشگاه</th>
                      <th scope="col">هوش و نرم‌افزار روزانه</th>
                      <th scope="col">سایر گرایش‌ها / شبانه</th>
                      <th scope="col">میانگین مرجع</th>
                    </tr>
                  </thead>
                  <tbody>
                    {TOP5_UNIVERSITIES.map((row) => (
                      <tr key={row[0]}>
                        <th scope="row">{row[0]}</th>
                        <td><strong>{row[1]}</strong></td>
                        <td>{row[2]}</td>
                        <td>{row[3]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="ps-block">
            <h3>۳. نقشهٔ درصد هدف در ۴ بازهٔ رتبه‌ای (فرمول میانگین وزنی: (زبان + ۲×ریاضی + ۴×تخصصی) ÷ ۷)</h3>
            <div className="ps-ranks-grid">
              {RANK_TARGETS.map((item) => (
                <div className="ps-rank-card" key={item.band}>
                  <span>{item.band}</span>
                  <strong>{item.avg}</strong>
                  <small>{item.note}</small>
                </div>
              ))}
            </div>
          </div>

          <footer className="ps-sheet-foot">
            <span>
              ابزارهای رایگان: <b>kunkurcomputer.ir/study-planner</b> (برنامه‌ریز) · <b>kunkurcomputer.ir/rank-calculator</b> (تخمین رتبه) · <b>kunkurcomputer.ir/percent-calculator</b> (درصد منفی)
            </span>
            <span>بازنشر با ذکر منبع آزاد است (CC BY 4.0) · <b>kunkurcomputer.ir</b></span>
          </footer>
        </article>

        <section className="ps-panel" aria-labelledby="ps-faq-title" id="faq">
          <h2 id="ps-faq-title">پرسش‌های پرتکرار دربارهٔ پوستر و نقشهٔ کنکور ارشد کامپیوتر ۱۴۰۶</h2>
          <div className="ps-faq-list">
            {FAQS.map((item) => (
              <article className="ps-faq-item" key={item.question}>
                <h3>{item.question}</h3>
                <p>{item.answer}</p>
              </article>
            ))}
          </div>
          <p style={{ margin: 0, fontSize: ".88rem" }}>
            مسیرهای تکمیلی:{" "}
            <Link href="/">مرجع کنکور ارشد کامپیوتر ۱۴۰۶</Link> ·{" "}
            <Link href="/report-cards">بانک ۱٬۹۸۲ کارنامهٔ واقعی</Link> ·{" "}
            <Link href="/budget">بودجه‌بندی ۱۷ ساله</Link> ·{" "}
            <Link href="/guides/booklets-and-answer-keys">دانلود رایگان ۳۱۰ دفترچه PDF</Link>
          </p>
        </section>

        <CiteDataBox
          url={url}
          label="پوستر یک‌صفحه‌ای نقشهٔ کنکور ارشد کامپیوتر ۱۴۰۶ (A4 PDF) — کنکور کامپیوتر"
          datasetRepoUrl="https://github.com/Mrostami97/konkur-computer-1406"
          zenodoUrl="https://zenodo.org/records/25152419"
          zenodoDoi="10.5281/zenodo.25152419"
          pypiUrl="https://pypi.org/project/konkur-computer-rank-1406/"
        />
      </div>
    </main>
  );
}
