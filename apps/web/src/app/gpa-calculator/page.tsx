import type { Metadata } from "next";
import Link from "next/link";
import { CiteDataBox } from "../../components/CiteDataBox";
import { PublicBreadcrumbs } from "../../components/PublicContent";
import { StructuredData } from "../../components/StructuredData";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { absoluteUrl, pageMetadata, SITE_NAME } from "../../lib/seo";
import { GpaCalculatorClient } from "./GpaCalculatorClient";
import "./gpa-calculator.css";

export const revalidate = 300;

const PATH = "/gpa-calculator";
const TITLE = "محاسبه اثر معدل و تراز کنکور ارشد کامپیوتر ۱۴۰۶ (رایگان)";
const DESCRIPTION =
  "ابزار رایگان محاسبهٔ اثر معدل (۲۰٪) و تراز کنکور ارشد کامپیوتر ۱۴۰۶: چطور معدل پایین را با تست خالص جبران کنیم + مقایسهٔ تراز دو کارنامهٔ آزمایشی.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

const GPA_OFFSET_ROWS = [
  ["معدل ۱۳٫۵۰ (مرتبط)", "−۳٫۰ نمره نسبت به ۱۶٫۵۰", "+۷٫۵٪ میانگین وزنی", "حدود ۱۰ تست خالص اضافه در بستهٔ تخصصی ×۴"],
  ["معدل ۱۴٫۵۰ (مرتبط)", "−۲٫۰ نمره نسبت به ۱۶٫۵۰", "+۵٫۰٪ میانگین وزنی", "حدود ۷ تست خالص اضافه در بستهٔ تخصصی ×۴"],
  ["معدل ۱۵٫۵۰ (مرتبط)", "−۱٫۰ نمره نسبت به ۱۶٫۵۰", "+۲٫۵٪ میانگین وزنی", "حدود ۴ تست خالص اضافه در بستهٔ تخصصی ×۴"],
  ["معدل ۱۶٫۵۰ (میانه)", "خط مبنا (صفر)", "۰٪", "میانهٔ رایج رقبای دانشگاه‌های برتر دولتی"],
  ["معدل ۱۸٫۰۰ (مرتبط)", "+۱٫۵ نمره امتیاز مثبت", "−۳٫۸٪ حاشیهٔ امن", "معادل حدود ۵ تست خالص امتیاز اولیه"],
] as const;

const FAQS = [
  {
    question: "تأثیر معدل کارشناسی در کنکور ارشد کامپیوتر ۱۴۰۶ دقیقاً چند درصد است؟",
    answer:
      "در کنکور کارشناسی ارشد ناپیوسته سازمان سنجش، سهم آزمون کتبی ۸۰ درصد و سهم معدل مؤثر همترازشده ۲۰ درصد از نمرهٔ کل نهایی است. بنابراین حتی با معدل پایین‌تر هم ۸۰ درصد نتیجه در اختیار درصدهای روز آزمون شماست.",
  },
  {
    question: "منظور از «معدل مؤثر همترازشده» در کارنامهٔ سنجش چیست؟",
    answer:
      "سازمان سنجش معدل خام شما را به‌تنهایی اعمال نمی‌کند، بلکه با توجه به میانگین و پراکندگی نمرات دانشگاه محل تحصیل و میزان ارتباط رشتهٔ کارشناسی با مجموعهٔ امتحانی (۱۲۷۷)، معدل را همتراز می‌کند تا رقابت بین دانشگاه‌های سخت‌گیر و آسان‌گیر عادلانه‌تر شود.",
  },
  {
    question: "چند تست خالص اضافه در بستهٔ تخصصی (ضریب ۴) معدل ۱۴ را جبران می‌کند؟",
    answer:
      "هر ۱ نمره اختلاف معدل مؤثر نسبت به رقیب حدود ۲٫۵ درصد در میانگین کل آزمون اثر دارد؛ بنابراین شکاف بین معدل ۱۴٫۵ و ۱۶٫۵ (۲ نمره) تنها با حدود ۷ تست خالص بیشتر در بستهٔ ۷۵ سؤالی تخصصی ضریب ۴ کاملاً جبران می‌شود.",
  },
  {
    question: "آیا معدل دانشجویان سال آخر (معدل تا پایان ترم ۶) در کارنامهٔ نهایی تغییر می‌کند؟",
    answer:
      "بله؛ هنگام ثبت‌نام معدل تا پایان ترم ۶ ثبت می‌شود اما در زمان قبولی نهایی و ثبت‌نام دانشگاه، معدل کل فارغ‌التحصیلی (تا ۳۱ شهریور) مبنای تطبیق قرار می‌گیرد و نباید بیش از سقف مجاز کمتر از معدل اعلامی باشد.",
  },
  {
    question: "چرا زدن ۴۰ درصد در زبان یا ریاضی تراز بیشتری از همان ۴۰ درصد در یک درس ساده می‌دهد؟",
    answer:
      "در محاسبهٔ تراز (نمرهٔ استاندارد Z)، نمرهٔ شما با میانگین و انحراف معیار کل داوطلبان مقایسه می‌شود؛ هرچه میانگین کل کشور در یک بسته پایین‌تر باشد (مانند زبان یا ریاضیات)، فاصلهٔ شما از میانگین بیشتر شده و تراز بالاتری می‌گیرید.",
  },
  {
    question: "آیا این محاسبه‌گر جایگزین تراز رسمی سازمان سنجش است؟",
    answer:
      "خیر؛ تراز دقیق فقط پس از برگزاری آزمون و با میانگین واقعی همان سال توسط سازمان سنجش محاسبه می‌شود. این ابزار یک شبیه‌ساز آموزشی و دقیق برای هدف‌گذاری تعداد تست و برنامه‌ریزی پیش از آزمون است.",
  },
] as const;

export default function GpaCalculatorPage() {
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
      name: "محاسبه‌گر اثر معدل (۲۰٪)، جبران معدل پایین و تراز کنکور ارشد کامپیوتر ۱۴۰۶",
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
        { "@type": "ListItem", position: 3, name: "محاسبهٔ اثر معدل و تراز", item: url },
      ],
    },
  ];

  return (
    <main className="gc-page">
      <StructuredData data={structured} />
      <header className="gc-hero">
        <div className="gc-wrap">
          <PublicBreadcrumbs
            items={[
              { name: "خانه", href: "/" },
              { name: "ابزارهای کنکور ۱۴۰۶", href: "/admissions" },
              { name: "محاسبهٔ اثر معدل و تراز ۱۴۰۶" },
            ]}
          />
          <h1>محاسبه اثر معدل و تراز کنکور ارشد کامپیوتر ۱۴۰۶ (رایگان)</h1>
          <p className="gc-lead">
            ببین معدل کارشناسی‌ات دقیقاً چقدر در نمرهٔ کل (سهم ۲۰٪ معدل و ۸۰٪ آزمون) اثر دارد، برای جبران معدل پایین چند تست خالص اضافه در بستهٔ تخصصی ضریب ۴ لازم داری و پیشرفت دو آزمون آزمایشی‌ات را دقیق با هم مقایسه کن.
          </p>
          <div className="gc-facts">
            <span>ترکیب رسمی سنجش: <b>۸۰٪ آزمون + ۲۰٪ معدل همتراز</b></span>
            <span>منطبق با <b>ضرایب یکپارچه ۱-۲-۴ سال ۱۴۰۶</b></span>
            <span>رایگان، آنی و بدون ثبت‌نام</span>
          </div>
        </div>
      </header>

      <div className="gc-wrap gc-body">
        <GpaCalculatorClient />

        <section className="gc-panel" aria-labelledby="gc-offset-title">
          <div>
            <h2 id="gc-offset-title">جدول سریع جبران معدل پایین در کنکور ارشد کامپیوتر ۱۴۰۶</h2>
            <p className="gc-sub">
              یکی از اشتباهات رایج داوطلبان با معدل ۱۳ تا ۱۵، ناامید شدن از قبولی دانشگاه‌های برتر تهران است؛ درحالی‌که جدول زیر نشان می‌دهد کل شکاف معدل فقط با چند تست خالص در دروس ضریب ۴ قابل جبران است:
            </p>
          </div>
          <div className="gc-table-wrap">
            <table className="gc-table">
              <caption>تعداد تست خالص لازم در بستهٔ تخصصی (ضریب ۴) برای جبران اختلاف معدل نسبت به ۱۶٫۵۰</caption>
              <thead>
                <tr>
                  <th scope="col">معدل کارشناسی</th>
                  <th scope="col">فاصله تا میانهٔ ۱۶٫۵۰</th>
                  <th scope="col">اثر معادل روی میانگین آزمون</th>
                  <th scope="col">معادل تست خالص در تخصصی ×۴</th>
                </tr>
              </thead>
              <tbody>
                {GPA_OFFSET_ROWS.map((row) => (
                  <tr key={row[0]}>
                    <th scope="row">{row[0]}</th>
                    <td>{row[1]}</td>
                    <td><strong>{row[2]}</strong></td>
                    <td>{row[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="gc-panel" aria-labelledby="gc-links-title">
          <h2 id="gc-links-title">ابزارها و راهنماهای مکمل در کنار محاسبه‌گر معدل و تراز</h2>
          <div className="gc-handoff">
            <Link className="gc-handoff-card" href="/">
              <strong>مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶ ←</strong>
              <span>جدول ۱۱ درس و ضرایب ۱-۲-۴، بانک ۸٬۱۲۳ تست تشریحی و دسترسی به کل ۱۲ ابزار رایگان.</span>
            </Link>
            <Link className="gc-handoff-card" href="/rank-calculator/master-computer-engineering">
              <strong>تخمین رتبه رایگان ارشد کامپیوتر ۱۴۰۶ ←</strong>
              <span>درصدها و معدلت را وارد کن و بازهٔ رتبه را روی ۱٬۹۸۲ کارنامهٔ واقعی ببین.</span>
            </Link>
            <Link className="gc-handoff-card" href="/percent-calculator">
              <strong>ماشین‌حساب درصد نمرهٔ منفی و زمان‌بندی ←</strong>
              <span>محاسبهٔ نمرهٔ منفی ۱/۳ و هدف‌گذاری دقیق تعداد تست درست و غلط هر بسته.</span>
            </Link>
            <Link className="gc-handoff-card" href="/study-planner">
              <strong>برنامه‌ریز مطالعه و روزشمار ۱۴۰۶ ←</strong>
              <span>ساعت هفتگی دروس ضریب ۴ را برای جبران معدل و جهش رتبه تنظیم و چاپ PDF کن.</span>
            </Link>
            <Link className="gc-handoff-card" href="/guides/master-computer-low-gpa-compensation-guide-1406">
              <strong>راهنمای کامل جبران معدل پایین در ارشد ۱۴۰۶ ←</strong>
              <span>تحلیل کارنامه‌های واقعی پذیرفته‌شدگان با معدل زیر ۱۴ در دانشگاه‌های دولتی.</span>
            </Link>
            <Link className="gc-handoff-card" href="/poster-1406">
              <strong>پوستر یک‌صفحه‌ای A4 نقشهٔ ۱۴۰۶ ←</strong>
              <span>نسخهٔ چاپی یک‌صفحه‌ای ضرایب ۱-۲-۴ و میانهٔ رتبهٔ ۵ دانشگاه برتر.</span>
            </Link>
            <Link className="gc-handoff-card" href="/term-gpa">
              <strong>محاسبه‌گر معدل ترم، مشروطی و ۲۴ واحد ←</strong>
              <span>محاسبهٔ معدل نیمسال و کل داخل دانشگاه با شبیه‌ساز حذف اضطراری یک درس.</span>
            </Link>
            <Link className="gc-handoff-card" href="/gpa-convert">
              <strong>تبدیل معدل ۲۰ به GPA 4.0، WES و آلمان ←</strong>
              <span>معادل‌سازی دقیق درس‌به‌درس برای اپلای آمریکا، کانادا، آلمان و انگلستان.</span>
            </Link>
          </div>
        </section>

        <section className="gc-panel" aria-labelledby="gc-faq-title" id="faq">
          <h2 id="gc-faq-title">پرسش‌های پرتکرار دربارهٔ اثر معدل و تراز کنکور ارشد کامپیوتر</h2>
          <div className="gc-faq-list">
            {FAQS.map((item) => (
              <article className="gc-faq-item" key={item.question}>
                <h3>{item.question}</h3>
                <p>{item.answer}</p>
              </article>
            ))}
          </div>
        </section>

        <CiteDataBox
          url={url}
          label="محاسبه‌گر اثر معدل (۲۰٪) و تراز کنکور ارشد کامپیوتر ۱۴۰۶ — کنکور کامپیوتر"
          datasetRepoUrl="https://github.com/Mrostami97/konkur-computer-rank-1406"
          zenodoUrl="https://zenodo.org/records/25452041"
          zenodoDoi="10.5281/zenodo.25452041"
          pypiUrl="https://pypi.org/project/konkur-computer-rank-1406/"
        />
      </div>
    </main>
  );
}
