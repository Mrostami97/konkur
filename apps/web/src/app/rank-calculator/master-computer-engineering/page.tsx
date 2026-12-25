import type { Metadata } from "next";
import Link from "next/link";
import { CiteDataBox } from "../../../components/CiteDataBox";
import { PublicBreadcrumbs } from "../../../components/PublicContent";
import { StructuredData } from "../../../components/StructuredData";
import budgetJson from "../../../content/budget-data.json";
import modelJson from "../../../content/rank-model-1277.json";
import { formatPersianNumber, toPersianDigits } from "../../../lib/format";
import { BOXES, CODE_LABELS, CODES, type RankModel } from "../../../lib/rank-model";
import { absoluteUrl, pageMetadata, SITE_NAME } from "../../../lib/seo";
import { Calculator } from "./Calculator";
import "./rank-calculator.css";

const model = modelJson as unknown as RankModel;
const rankMap1404 = budgetJson.rankMap["1404"];
const rankMap1405 = budgetJson.rankMap["1405"];
const rankMap1404TotalCards = rankMap1404.bands.reduce((sum, band) => sum + band.n, 0);
const rankMap1405TotalCards = rankMap1405.bands.reduce((sum, band) => sum + band.n, 0);
const BAND_LABELS: Record<string, string> = {
  "1-30": "رتبهٔ ۱ تا ۳۰",
  "31-100": "رتبهٔ ۳۱ تا ۱۰۰",
  "101-300": "رتبهٔ ۱۰۱ تا ۳۰۰",
  "301-1000": "رتبهٔ ۳۰۱ تا ۱۰۰۰",
  "1001-3000": "رتبهٔ ۱۰۰۱ تا ۳۰۰۰",
};
const PATH = "/rank-calculator/master-computer-engineering";
const fa = (value: number, digits = 0) => formatPersianNumber(value, { maximumFractionDigits: digits });

const cardCount = model.years.reduce((sum, year) => sum + year.cards, 0);
const firstYear = Math.min(...model.years.map((year) => year.year));
const lastYear = Math.max(...model.years.map((year) => year.year));
const freeShifts = model.years.filter((year) => year.quota === "free").map((year) => year.gpaShift);
const { sameYearMedianErrorPct, sameYearChecks, nextYearMedianErrorPct } = model.accuracy;

const title = "تخمین رتبه کنکور ارشد کامپیوتر ۱۴۰۶ رایگان (۱٬۹۸۲ کارنامه)";
const description = `تخمین رتبه کنکور ارشد کامپیوتر ۱۴۰۶ رایگان و بدون ثبت‌نام با ضرایب ۱-۲-۴ و معدل؛ مقایسهٔ فوری درصدهایت با ${fa(cardCount)} کارنامهٔ واقعی ${toPersianDigits(firstYear)} تا ${toPersianDigits(lastYear)}.`;

export const metadata: Metadata = pageMetadata({ title, description, path: PATH });

const faqs = [
  {
    question: "چرا برای ارشد کامپیوتر ۱۴۰۶ فقط یک رتبه می‌بینم؟",
    answer: "در جدول اعلام‌شده برای مجموعهٔ مهندسی و علم کامپیوتر (۱۲۷۷)، ضرایب برای همهٔ گرایش‌ها یکسان است. زبان ضریب ۱، ریاضیات ضریب ۲ و دروس تخصصی ضریب ۴ دارند. برای دیدن رتبهٔ چهار کد قدیمی، گزینهٔ «۱۴۰۰ تا ۱۴۰۵» را انتخاب کن.",
  },
  {
    question: "تخمین رتبهٔ ۱۴۰۶ چقدر دقیق است؟",
    answer: `هنوز کارنامهٔ ۱۴۰۶ در دسترس نیست. سختی سؤال‌ها و ترکیب داوطلبان هم تغییر می‌کند. حتی در ساختار قبلی، میانهٔ خطا در ${fa(sameYearChecks)} مقایسهٔ درون یک سال ${fa(sameYearMedianErrorPct, 1)}٪ بود و وقتی مدل یک سال را برای سال بعد به کار بردیم به ${fa(nextYearMedianErrorPct)}٪ رسید. این اعداد دقت تخمین ۱۴۰۶ را نشان نمی‌دهند.`,
  },
  {
    question: "اگر درصد هر درس تخصصی را جدا دارم چه کار کنم؟",
    answer: "تعداد سؤال‌ها، پاسخ‌های درست و پاسخ‌های غلط همهٔ درس‌های تخصصی را جداگانه جمع کن و در حالت «درست و غلط» بنویس. اگر فقط درصدها را داری، درصد هر درس را در تعداد سؤال‌هایش ضرب کن و مجموع را بر تعداد کل سؤال‌های تخصصی تقسیم کن.",
  },
  {
    question: "معدل چطور روی نتیجه اثر می‌گذارد؟",
    answer: `معدل، میانگین وزنی سه بسته را تغییر نمی‌دهد. برای مقایسهٔ رتبه، اثر معدل را از کارنامه‌های همان سال و سهمیه می‌گیریم. در سهمیهٔ آزاد، هر نمرهٔ معدل در سال‌های مختلف معادل حدود ${fa(Math.min(...freeShifts), 2)} تا ${fa(Math.max(...freeShifts), 2)} واحد درصد در میانگین وزنی بوده است.`,
  },
  {
    question: "چرا گاهی رتبه نمایش داده نمی‌شود؟",
    answer: "برای بعضی میانگین‌ها دادهٔ کافی نداریم. مثلاً کارنامه‌های سال ۱۴۰۵ بیشتر مربوط به رتبه‌های برتر سهمیهٔ آزادند. سال دیگری را امتحان کن. برای سهمیهٔ ۲۵٪ هم تعداد کارنامه‌ها برای مقایسه کافی نیست.",
  },
  {
    question: "اطلاعاتم کجا ذخیره می‌شود؟",
    answer: "محاسبه در مرورگر خودت انجام می‌شود. اطلاعات هر فرم جداگانه روی همین دستگاه می‌ماند و برای محاسبه به سرور فرستاده نمی‌شود. برای حذف ورودی‌ها در هر فرم، «پاک کردن» را بزن.",
  },
  {
    question: "آیا این ابزار تخمین رتبه ارشد کاملاً رایگان و بدون ثبت‌نام است؟",
    answer: "بله؛ تخمین رتبهٔ کنکور ارشد کامپیوتر ۱۴۰۶ و مقایسه با ۱٬۹۸۲ کارنامهٔ واقعی در سایت کنکور کامپیوتر به‌طور کامل رایگان، نامحدود و بدون نیاز به شمارهٔ موبایل یا پرداخت است. سیاست ما این است که اول همهٔ ابزارها، دفترچه‌ها و تست‌های نمونه را رایگان امتحان کنی و تنها در صورت رضایت با حداقل هزینه تک‌درس یا بانک کامل را تهیه کنی.",
  },
];

export default function RankCalculatorPage() {
  const url = absoluteUrl(PATH);
  return (
    <main className="rc">
      <StructuredData
        data={[
          {
            "@context": "https://schema.org",
            "@type": "WebPage",
            "@id": `${url}#webpage`,
            name: title,
            description,
            url,
            inLanguage: "fa-IR",
            isPartOf: { "@id": absoluteUrl("/#website") },
            mainEntity: { "@id": `${url}#app` },
          },
          {
            "@context": "https://schema.org",
            "@type": "WebApplication",
            "@id": `${url}#app`,
            name: title,
            url,
            applicationCategory: "EducationalApplication",
            operatingSystem: "Any",
            inLanguage: "fa-IR",
            isAccessibleForFree: true,
            isPartOf: { "@id": absoluteUrl("/#website") },
            offers: { "@type": "Offer", price: 0, priceCurrency: "IRR", availability: "https://schema.org/InStock" },
            provider: { "@id": absoluteUrl("/#organization") },
          },
          {
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })),
          },
          {
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: SITE_NAME, item: absoluteUrl("/") },
              { "@type": "ListItem", position: 2, name: "انتخاب رشته", item: absoluteUrl("/admissions") },
              { "@type": "ListItem", position: 3, name: "تخمین رتبهٔ ارشد مهندسی کامپیوتر", item: url },
            ],
          },
        ]}
      />

      <header className="rc-hero">
        <div className="rc-wrap">
          <PublicBreadcrumbs items={[{ name: "خانه", href: "/" }, { name: "انتخاب رشته", href: "/admissions" }, { name: "تخمین رتبه" }]} />
          <h1>تخمین رتبهٔ ارشد کامپیوتر <em>۱۴۰۶</em> (رایگان)</h1>
          <p className="rc-lead">درصدهایت را با ضرایب جدید بسنج و ببین با همین میانگین در سال‌های قبل چه رتبه‌ای می‌گرفتی.</p>
          <p className="rc-evidence">{fa(cardCount)} کارنامهٔ واقعی <span>·</span> مجموعهٔ ۱۲۷۷ <span>·</span> رایگان و بدون ثبت‌نام</p>
        </div>
      </header>

      <div className="rc-wrap">
        <Calculator />

        <article className="rc-article">
          <section aria-labelledby="rc-medians">
            <h2 id="rc-medians">برای هر رتبه در ارشد کامپیوتر چه درصدی لازم است؟ (میانهٔ {fa(rankMap1404TotalCards)} کارنامهٔ ۱۴۰۴)</h2>
            <p>
              قبل از وارد کردن درصدهای آزمایشی در محاسبه‌گر بالا، جدول زیر میانهٔ درصد واقعی داوطلبان سهمیهٔ آزاد در آزمون ۱۴۰۴ را در پنج بازهٔ رتبه‌ای نشان می‌دهد تا دقیق ببینی فاصلهٔ میان رتبهٔ ۱۰۰۰ و زیر ۳۰۰ یا زیر ۱۰۰ در کدام دروس ساخته می‌شود.
            </p>
            <div className="rc-table-wrap">
              <table className="rc-table">
                <caption>میانهٔ درصد هر درس در کارنامه‌های واقعی کنکور ارشد مهندسی کامپیوتر ۱۴۰۴ (به تفکیک بازهٔ رتبه)</caption>
                <thead>
                  <tr>
                    <th scope="col">بازهٔ رتبه (تعداد کارنامه)</th>
                    {rankMap1404.sections.map((section) => (
                      <th scope="col" key={section}>{section}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rankMap1404.bands.map((band) => (
                    <tr key={band.band}>
                      <th scope="row">
                        {BAND_LABELS[band.band] ?? toPersianDigits(band.band)}{" "}
                        <small>({toPersianDigits(band.n)} کارنامه)</small>
                      </th>
                      {band.cells.map((cell, index) => (
                        <td key={index} className="tnum">
                          {fa(cell.med, 1)}٪
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p>
              در کنکور ۱۴۰۶ (کد ۱۲۷۷) وزن بستهٔ تخصصی به ضریب ۴ رسیده است؛ یعنی همین شکاف درصد در درس‌های تخصصی هسته‌ای (ساختمان داده و الگوریتم، مدار منطقی، معماری، سیستم‌عامل، نظریه زبان‌ها، هوش مصنوعی و مبانی برنامه‌سازی) بیش از ۵۷ درصد نمرهٔ کل را تعیین می‌کند. برای مشاهدهٔ تعداد سؤال هر درس در ۱۷ سال اخیر و چارک‌های درصد هر بازه، <Link href="/budget">صفحهٔ بودجه‌بندی کنکور ارشد کامپیوتر ۱۴۰۶</Link> را ببین.
            </p>
          </section>

          <section aria-labelledby="rc-medians-1405">
            <h2 id="rc-medians-1405">میانهٔ درصد کارنامه‌های جدید کنکور ۱۴۰۵ ({fa(rankMap1405TotalCards)} کارنامه) و هدف‌گذاری ۱۴۰۶</h2>
            <p>
              برای مقایسهٔ به‌روزترین دورهٔ برگزارشده، جدول زیر میانهٔ درصد کارنامه‌های واقعی کنکور ارشد کامپیوتر ۱۴۰۵ و هدف‌گذاری تقریبی میانگین وزنی ۱-۲-۴ را برای سه سطح قبولی دانشگاه‌های برتر نشان می‌دهد:
            </p>
            <div className="rc-table-wrap">
              <table className="rc-table">
                <caption>میانهٔ درصد دروس در کارنامه‌های واقعی کنکور ارشد کامپیوتر ۱۴۰۵</caption>
                <thead>
                  <tr>
                    <th scope="col">بازهٔ رتبه ۱۴۰۵</th>
                    {rankMap1405.sections.map((section) => (
                      <th scope="col" key={section}>{section}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rankMap1405.bands.map((band) => (
                    <tr key={band.band}>
                      <th scope="row">
                        {BAND_LABELS[band.band] ?? toPersianDigits(band.band)}{" "}
                        <small>({toPersianDigits(band.n)} کارنامه)</small>
                      </th>
                      {band.cells.map((cell, index) => (
                        <td key={index} className="tnum">
                          {fa(cell.med, 1)}٪
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="rc-table-wrap" style={{ marginTop: "1rem" }}>
              <table className="rc-table">
                <caption>سناریوهای سریع هدف‌گذاری درصد در ساختار جدید ۱-۲-۴ (ارشد کامپیوتر ۱۴۰۶)</caption>
                <thead>
                  <tr>
                    <th scope="col">هدف دانشگاه و بازهٔ رتبه</th>
                    <th scope="col">زبان (ضریب ۱)</th>
                    <th scope="col">ریاضیات (ضریب ۲)</th>
                    <th scope="col">تخصصی (ضریب ۴)</th>
                    <th scope="col">میانگین وزنی ۱-۲-۴</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">رتبهٔ زیر ۵۰ (شریف و هوش تهران)</th>
                    <td className="tnum">۵۵٪</td>
                    <td className="tnum">۴۵٪</td>
                    <td className="tnum">۵۵٪</td>
                    <td className="tnum"><strong>۵۲٫۱٪</strong></td>
                  </tr>
                  <tr>
                    <th scope="row">رتبهٔ ۵۰ تا ۲۰۰ (تهران، امیرکبیر، علم‌وصنعت)</th>
                    <td className="tnum">۴۰٪</td>
                    <td className="tnum">۳۰٪</td>
                    <td className="tnum">۴۵٪</td>
                    <td className="tnum"><strong>۴۰٫۰٪</strong></td>
                  </tr>
                  <tr>
                    <th scope="row">رتبهٔ ۲۰۰ تا ۵۰۰ (بهشتی، خواجه‌نصیر، روزانه برتر)</th>
                    <td className="tnum">۳۰٪</td>
                    <td className="tnum">۲۰٪</td>
                    <td className="tnum">۳۵٪</td>
                    <td className="tnum"><strong>۳۰٫۰٪</strong></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section aria-labelledby="rc-how">
            <h2 id="rc-how">رتبهٔ مقایسه‌ای چطور حساب می‌شود؟</h2>
            <p>
              در مجموعهٔ «مهندسی و علم کامپیوتر» میانگین وزنی برای همهٔ گرایش‌ها یکسان است. اگر زبان را ۳۰٪، ریاضیات را ۲۰٪ و تخصصی را ۵۰٪ بزنی، میانگینت حدود ۳۸٫۵۷٪ می‌شود.
            </p>
            <p className="rc-equation">میانگین وزنی = (زبان + ۲ × ریاضیات + ۴ × تخصصی) ÷ ۷</p>
            <p>
              برای تخمین رتبه، همین میانگین و معدلت را در سهمیه و سالی که انتخاب می‌کنی، با داده‌های هر چهار کد قدیمی مقایسه می‌کنیم. از چهار رتبهٔ به‌دست‌آمده، میانگین دو رتبهٔ وسط را نشان می‌دهیم. دو سر بازه، بهترین و بدترین رتبهٔ این چهار کدند. اگر حتی یک کد دادهٔ کافی نداشته باشد، برای آن سال عددی نمی‌سازیم.
            </p>
            <p>
              این مقایسه برای برنامه‌ریزی پیش از آزمون است. دقت آن برای ۱۴۰۶ هنوز مشخص نیست. دروس و سختی آزمون تغییر می‌کنند و کارنامه‌های موجود بیشتر متعلق به رتبه‌های برترند. برای آخرین تغییرات دروس و گرایش‌ها، <Link href="/guides/master-computer-engineering-1406">راهنمای ارشد ۱۴۰۶</Link> و دفترچه و اصلاحیه‌های سنجش را بررسی کن.
            </p>
            <details className="rc-faq">
              <summary><h3>داده‌ها و ضرایب هر کد در سال‌های قبل</h3></summary>
              <p>
                از {fa(cardCount)} کارنامهٔ غیرتکراری سال‌های {toPersianDigits(firstYear)} تا {toPersianDigits(lastYear)} از بانک‌های عمومی کارنامه و شاگردان کنکور کامپیوتر استفاده کرده‌ایم. فقط داده‌های تجمیعی در این ابزار به کار می‌رود. سال ۱۴۰۴ در هر دو سهمیه بیشترین تعداد کارنامه را دارد و به همین دلیل سال مرجع پیش‌فرض است.
              </p>
              <div className="rc-table-wrap">
                <table className="rc-table rc-weights">
                  <caption>ضرایب هر کد در ۱۴۰۰ تا ۱۴۰۵ (جمع هر کد ۱۵)</caption>
                  <thead>
                    <tr>
                      <th scope="col">کد</th>
                      {BOXES.map((box) => <th scope="col" key={box.key}>{box.short}</th>)}
                    </tr>
                  </thead>
                  <tbody>
                    {CODES.map((code) => (
                      <tr key={code}>
                        <th scope="row">{toPersianDigits(code)} · {CODE_LABELS[code].title}</th>
                        {model.weights[code].map((weight, index) => <td key={index} className="tnum">{toPersianDigits(weight)}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p>
                در حالت ۱۴۰۰ تا ۱۴۰۵، میانگین هر کد را با همان شش درصد و ضرایب جدول حساب می‌کنیم. بازهٔ ۸۰ درصدی این حالت از خطاهای مدل در مقایسه با کارنامه‌هایی به دست آمده که در ساخت مدل استفاده نشده‌اند. این بازه فقط برای ساختار قدیمی محاسبه شده است.
              </p>
            </details>
          </section>

          <section aria-labelledby="rc-faq">
            <h2 id="rc-faq">پرسش‌های پرتکرار</h2>
            {faqs.map((item) => (
              <details key={item.question} className="rc-faq">
                <summary><h3>{item.question}</h3></summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </section>

          <section aria-labelledby="rc-next">
            <h2 id="rc-next">قدم بعدی</h2>
            <ul className="rc-next">
              <li><Link href="/">مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶ (دروس ۱-۲-۴، ۸٬۱۲۳ تست و ابزارها)</Link></li>
              <li><Link href="/guides/master-computer-engineering-subjects-1406">دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶ (کد ۱۲۷۷: ۱-۲-۴)</Link></li>
              <li><Link href="/articles/master-computer-references-1406">منابع کنکور ارشد کامپیوتر ۱۴۰۶؛ کتاب مرجع، جزوه و منابع رایگان</Link></li>
              <li><Link href="/topics">نقشهٔ ۱۳۷ مبحث پرتکرار کنکور ارشد و دکتری کامپیوتر ۱۴۰۶</Link></li>
              <li><Link href="/selection-simulator">شبیه‌ساز انتخاب رشته ارشد کامپیوتر ۱۴۰۶ (با رتبه‌ات کجا قبول می‌شوی؟)</Link></li>
              <li><Link href="/guides/master-computer-rank-needed-for-sharif-tehran-amirkabir-1406">جدول دقیق رتبهٔ قبولی شریف، تهران و امیرکبیر به تفکیک گرایش ۱۴۰۶</Link></li>
              <li><Link href="/gpa-calculator">محاسبه‌گر اثر ۲۰٪ معدل، جبران معدل پایین با تست و تراز تقریبی ۱-۲-۴</Link></li>
              <li><Link href="/study-planner">برنامه‌ریز هوشمند مطالعه و روزشمار ۱۶ اردیبهشت ۱۴۰۶ (خروجی PDF)</Link></li>
              <li><Link href="/poster-1406">پوستر یک‌صفحه‌ای A4 نقشهٔ کنکور ارشد کامپیوتر ۱۴۰۶ (چاپی PDF)</Link></li>
              <li><Link href="/universities">مقایسهٔ دانشگاه‌های ارشد کامپیوتر و رتبهٔ قبولی شریف، تهران، امیرکبیر و استان‌ها</Link></li>
              <li><Link href="/percent-calculator">ماشین‌حساب درصد نمرهٔ منفی، هدف‌گذاری تست خالص و زمان‌بندی جلسه ۱۴۰۶</Link></li>
              <li><Link href="/report-cards">کارنامه‌های کنکور ارشد کامپیوتر ۱۴۰۴ و ۱۴۰۵ (۱٬۹۸۲ کارنامهٔ واقعی)</Link></li>
              <li><Link href="/programs">جست‌وجوی ۶۸۵ کد رشته‌محل و ۶٬۸۹۰ ظرفیت رسمی ارشد ۱۴۰۵</Link></li>
              <li><Link href="/budget">بودجه‌بندی ۱۷ ساله و میانهٔ درصد رتبه‌های کنکور ارشد ۱۴۰۶</Link></li>
              <li><Link href="/english-vocab">بانک ۱۲۰ واژهٔ پرتکرار زبان + فلش‌کارت مرور فاصله‌دار رایگان</Link></li>
              <li><Link href="/phd">مرجع و محاسبه‌گر کنکور دکتری کامپیوتر ۱۴۰۶ (۱-۵-۵ بدون GMAT)</Link></li>
              <li><Link href="/articles/master-computer-admitted-ranks-full-table">جدول کامل رتبهٔ قبولی دانشگاه‌ها و گرایش‌های ارشد کامپیوتر</Link></li>
              <li><Link href="/articles/admitted-ranks-by-university">با چه رتبه‌ای کجا قبول شدند؟ رتبهٔ قبولی در ۲۶ رشته‌محل</Link></li>
              <li><Link href="/articles/read-exam-report-card">کارنامهٔ کنکور ارشد را چطور بخوانیم؟</Link></li>
              <li><Link href="/guides/master-computer-engineering-1406">راهنمای مجموعهٔ ۱۲۷۷ ارشد مهندسی کامپیوتر ۱۴۰۶ (دروس و منابع)</Link></li>
              <li><Link href="/consultations">رزرو مشاورهٔ تک‌جلسه‌ای کنکور ارشد و دکتری کامپیوتر</Link></li>
              <li><Link href="/admissions">مسیر انتخاب رشته</Link></li>
            </ul>
            <CiteDataBox
              url={url}
              label="تخمین رتبه کنکور ارشد کامپیوتر ۱۴۰۶ با درصد و معدل — کنکور کامپیوتر"
              datasetRepoUrl="https://github.com/Mrostami97/konkur-computer-rank-1406"
              zenodoUrl="https://zenodo.org/records/25452041"
              zenodoDoi="10.5281/zenodo.25452041"
              huggingFaceUrl="https://huggingface.co/spaces/error1997/konkur-computer-1406-calculator"
              huggingFaceLabel="Hugging Face Space"
              kaggleUrl="https://www.kaggle.com/datasets/muhammadrostami/iran-computer-engineering-exam-konkur-1386-1405"
              pypiUrl="https://pypi.org/project/konkur-computer-rank-1406/"
            />
          </section>
        </article>
      </div>
    </main>
  );
}
