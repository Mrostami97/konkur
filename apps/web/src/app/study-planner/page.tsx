import type { Metadata } from "next";
import Link from "next/link";
import { CiteDataBox } from "../../components/CiteDataBox";
import { PublicBreadcrumbs } from "../../components/PublicContent";
import { StructuredData } from "../../components/StructuredData";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { absoluteUrl, pageMetadata, SITE_NAME } from "../../lib/seo";
import { StudyPlannerClient } from "./StudyPlannerClient";
import "./study-planner.css";

export const revalidate = 300;

const PATH = "/study-planner";
const TITLE = "روزشمار کنکور ارشد ۱۴۰۶ و برنامه‌ریز مطالعه کامپیوتر رایگان";
const DESCRIPTION =
  "روزشمار زندهٔ کنکور ارشد ۱۴۰۶ (۱۶ اردیبهشت) و برنامه‌ریز رایگان مطالعه کامپیوتر: تقسیم ساعت هفتگی با ضرایب ۱-۲-۴ و ۱-۵-۵، بودجهٔ ۱۷ ساله و خروجی PDF.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

const BENCHMARK_ROWS = [
  ["داوطلب شاغل یا دانشجوی پرمشغله", "۱۵ تا ۲۰ ساعت در هفته", "قبولی روزانه شهرستان / شبانه تهران", "تمرکز بر ۵ درس تخصصی اصلی + زبان؛ پرهیز از پراکنده‌خوانی"],
  ["برنامهٔ متعادل استاندارد", "۲۵ تا ۳۲ ساعت در هفته", "رتبهٔ ۱۰۰ تا ۳۰۰ (دولتی برتر تهران)", "تسلط کامل روی بستهٔ ضریب ۴ + دو درس قوی از ریاضیات + مرور منظم"],
  ["برنامهٔ رقابتی تمام‌وقت", "۳۸ تا ۴۵ ساعت در هفته", "رتبهٔ زیر ۱۰۰ (شریف، تهران، امیرکبیر)", "پوشش هر ۱۱ درس، حل کامل بانک تست ۱۳۸۹–۱۴۰۵ و آزمون جامع هفتگی"],
  ["داوطلب دکتری ۱۴۰۶ (آزمون ۱۶ بهمن)", "۲۰ تا ۳۵ ساعت در هفته", "دعوت به مصاحبه دانشگاه‌های برتر", "وزن مساوی روی ریاضیات (ضریب ۵) و تخصصی (ضریب ۵) پس از حذف GMAT"],
] as const;

const FAQS = [
  {
    question: "روزشمار کنکور ارشد کامپیوتر ۱۴۰۶ و دکتری ۱۴۰۶ دقیقاً چندم است؟",
    answer:
      "بر اساس تقویم رسمی سازمان سنجش آموزش کشور، آزمون کارشناسی ارشد ۱۴۰۶ در روزهای پنجشنبه و جمعه ۱۶ و ۱۷ اردیبهشت ۱۴۰۶ و آزمون دکتری ۱۴۰۶ در روز جمعه ۱۶ بهمن ۱۴۰۵ برگزار می‌شود. ابزار بالای صفحه به‌صورت خودکار تعداد روزها و هفته‌های باقی‌مانده تا آزمون شما را محاسبه می‌کند.",
  },
  {
    question: "چرا در برنامهٔ ارشد کامپیوتر ۱۴۰۶ (۱۲۷۷) بیش از ۷۰ درصد زمان به دروس تخصصی اختصاص می‌یابد؟",
    answer:
      "در ساختار جدید ۱۴۰۶، ضریب بستهٔ دروس تخصصی ۴، ضریب ریاضیات ۲ و ضریب زبان ۱ است؛ یعنی بیش از ۵۷ درصد وزن تراز مستقیماً از ۷ درس تخصصی می‌آید و علاوه‌بر آن، حجم سرفصل‌های تخصصی (مانند داده‌ساختارها، الگوریتم، سیستم‌عامل، معماری و هوش مصنوعی) نسبت به زبان و ریاضیات بیشتر است.",
  },
  {
    question: "اگر شاغل هستم و فقط ۱۸ ساعت در هفته وقت دارم، کدام درس‌ها را حذف کنم؟",
    answer:
      "یکی از اشتباهات رایج داوطلبان شاغل، مطالعهٔ ناقص هر ۱۱ درس و زدن درصد زیر ۱۰ در همهٔ آن‌هاست. بهتر است در جدول بالا دکمهٔ «حذف» را برای ۱ یا ۲ درس کم‌بازده‌تر یا دور از پیش‌زمینهٔ خودتان بزنید تا ساعت‌هایتان روی ۵ درس تخصصی هسته‌ای متمرکز شود و به درصدهای بالای ۴۵٪ برسید.",
  },
  {
    question: "چطور برنامهٔ ساخته‌شده را ذخیره یا چاپ کنیم؟",
    answer:
      "تنظیمات شما به‌صورت خودکار روی مرورگر خودتان ذخیره می‌شود و نیاز به ساخت حساب کاربری ندارد. همچنین با دکمهٔ «چاپ / ذخیره PDF» می‌توانید نسخهٔ چاپی تمیز بگیرید یا با «کپی برنامهٔ متنی» آن را در نوت‌بوک و تلگرام خودتان نگه دارید.",
  },
  {
    question: "در برنامهٔ دکتری کامپیوتر ۱۴۰۶ بعد از حذف استعداد تحصیلی (GMAT) چه تغییری لازم است؟",
    answer:
      "با حذف استعداد تحصیلی در دکتری ۱۴۰۶، ریاضیات و دروس تخصصی هر دو ضریب ۵ گرفته‌اند و زبان ضریب ۱ دارد؛ بنابراین اختصاص ندادن زمان کافی به ریاضیات گسسته، آمار و جبر خطی از اشتباهات رایج داوطلبانی است که با الگوی سال‌های قبل پیش می‌روند.",
  },
  {
    question: "چند درصد از ساعت هفتگی باید صرف حل تست شود؟",
    answer:
      "در فاز اول حدود ۳۰ تا ۴۰ درصد زمان هر درس باید به تست آموزشی بلافاصله بعد از مطالعهٔ فصل اختصاص یابد، در فاز دوم این سهم به ۵۵ تا ۶۵ درصد می‌رسد و در فاز پایانی بیش از ۸۰ درصد زمان روی آزمون‌های جامع، تحلیل پاسخ‌ها و مرور دفترچهٔ خطا می‌گذرد.",
  },
] as const;

export default function StudyPlannerPage() {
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
      name: "برنامه‌ریز هوشمند مطالعه و روزشمار کنکور ارشد و دکتری کامپیوتر ۱۴۰۶",
      description: DESCRIPTION,
      url,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Any",
      inLanguage: "fa-IR",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: 0, priceCurrency: "IRR", availability: "https://schema.org/InStock" },
      provider: { "@id": absoluteUrl("/#organization") },
    },
    {
      "@context": "https://schema.org",
      "@type": "HowTo",
      name: "نحوهٔ ساخت برنامهٔ مطالعهٔ شخصی کنکور کامپیوتر ۱۴۰۶",
      description: "تنظیم برنامهٔ هفتگی مطالعه بر پایهٔ ضرایب ۱۴۰۶، بودجه‌بندی ۱۷ ساله و زمان باقی‌مانده تا آزمون.",
      inLanguage: "fa-IR",
      step: [
        { "@type": "HowToStep", position: 1, name: "انتخاب مجموعهٔ امتحانی", text: "مجموعهٔ ۱۲۷۷ (مهندسی کامپیوتر)، ۱۲۷۶ (فناوری اطلاعات)، ۱۲۰۹ (علوم کامپیوتر) یا دکتری ۲۳۵۴ را انتخاب کنید." },
        { "@type": "HowToStep", position: 2, name: "تنظیم ساعت هفتگی و هدف رتبه‌ای", text: "ساعت مطالعهٔ واقعی در دسترس (۱۰ تا ۵۵ ساعت) و بازهٔ رتبهٔ هدف خود را مشخص کنید." },
        { "@type": "HowToStep", position: 3, name: "مشخص کردن سطح فعلی هر درس", text: "برای هر درس سطح صفر، متوسط، قوی یا حذف موقت را بزنید تا ساعت‌ها خودکار بازتوزیع شوند." },
        { "@type": "HowToStep", position: 4, name: "ذخیره، چاپ و اجرای سه‌فازه", text: "برنامهٔ شخصی‌شده را کپی یا چاپ PDF بگیرید و تست هر فصل را از بانک تست فصل‌به‌فصل شروع کنید." },
      ],
    },
    ...(faqSchema ? [faqSchema] : []),
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: SITE_NAME, item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "راهنماهای ۱۴۰۶", item: absoluteUrl("/guides") },
        { "@type": "ListItem", position: 3, name: "برنامه‌ریز مطالعه و روزشمار ۱۴۰۶", item: url },
      ],
    },
  ];

  return (
    <main className="sp-page">
      <StructuredData data={structured} />
      <header className="sp-hero">
        <div className="sp-wrap">
          <PublicBreadcrumbs
            items={[
              { name: "خانه", href: "/" },
              { name: "ابزارها و برنامه‌ریزی", href: "/guides" },
              { name: "برنامه‌ریز مطالعه و روزشمار ۱۴۰۶" },
            ]}
          />
          <h1>برنامه‌ریز مطالعه و روزشمار کنکور ارشد و دکتری کامپیوتر ۱۴۰۶</h1>
          <p className="sp-lead">
            ببین دقیقاً چند روز و چند هفته تا آزمون ۱۶ اردیبهشت ۱۴۰۶ (ارشد) یا ۱۶ بهمن ۱۴۰۵ (دکتری) زمان داری، ساعت مطالعهٔ هفتگی‌ات را وارد کن و جدول تقسیم ساعت دروس را دقیقاً بر پایهٔ ضرایب جدید ۱-۲-۴ و ۱-۵-۵، بودجه‌بندی ۱۷ ساله و سطح فعلی خودت بساز.
          </p>
          <div className="sp-facts">
            <span>روزشمار زندهٔ <b>ارشد (۱۶ اردیبهشت ۱۴۰۶) و دکتری (۱۶ بهمن)</b></span>
            <span>پشتیبانی کامل <b>۱۲۷۷، ۱۲۷۶، ۱۲۰۹ و ۲۳۵۴</b></span>
            <span>رایگان، ذخیرهٔ خودکار و خروجی چاپی PDF</span>
          </div>
        </div>
      </header>

      <div className="sp-wrap sp-body">
        <StudyPlannerClient />

        <section className="sp-panel" aria-labelledby="sp-bench-title">
          <div>
            <h2 id="sp-bench-title">الگوی واقعی ساعت مطالعهٔ هفتگی در ۴ تیپ داوطلب ۱۴۰۶</h2>
            <p className="sp-sub">
              برنامهٔ خوب برنامه‌ای است که در هفته‌های پرفشار دانشگاه یا محل کار هم قابل اجرا بماند. جدول زیر بر پایهٔ تجربهٔ رتبه‌های برتر و آمار ۱٬۹۸۲ کارنامهٔ واقعی، سقف واقع‌بینانهٔ هر الگو را نشان می‌دهد:
            </p>
          </div>
          <div className="sp-table-wrap">
            <table className="sp-table">
              <caption>مقایسهٔ ۴ الگوی ساعت مطالعهٔ هفتگی برای کنکور ارشد و دکتری کامپیوتر ۱۴۰۶</caption>
              <thead>
                <tr>
                  <th scope="col">تیپ داوطلب</th>
                  <th scope="col">ساعت هفتگی پیشنهادی</th>
                  <th scope="col">هدف رتبه‌ای واقع‌بینانه</th>
                  <th scope="col">اولویت کلیدی اجرا</th>
                </tr>
              </thead>
              <tbody>
                {BENCHMARK_ROWS.map((row) => (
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
        </section>

        <section className="sp-panel" aria-labelledby="sp-next-title">
          <h2 id="sp-next-title">ابزارها و راهنماهای مکمل در کنار برنامهٔ مطالعهٔ شما</h2>
          <div className="sp-handoff">
            <Link className="sp-handoff-card" href="/">
              <strong>مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶ ←</strong>
              <span>جدول یکپارچهٔ ۱۱ درس با ضرایب ۱-۲-۴، بانک ۸٬۱۲۳ تست تشریحی و همهٔ ابزارهای رایگان.</span>
            </Link>
            <Link className="sp-handoff-card" href="/subject-planner">
              <strong>سازندهٔ ترکیب درصد و استراتژی حذف درس ۱۴۰۶ ←</strong>
              <span>پیش از زمان‌بندی هفتگی، بسنج حذف کدام دروس سقف رتبهٔ هدفت را نمی‌سوزاند.</span>
            </Link>
            <Link className="sp-handoff-card" href="/selection-simulator">
              <strong>شبیه‌ساز انتخاب رشته ۱۴۰۶ (خوش‌بینانه، منطقی، مطمئن) ←</strong>
              <span>با رتبهٔ هدفت ببین کدام گرایش‌های شریف، تهران، امیرکبیر، استانی و آزاد در دسترس‌اند.</span>
            </Link>
            <Link className="sp-handoff-card" href="/guides/master-computer-1406-registration-checklist-and-mistakes">
              <strong>چک‌لیست ثبت‌نام ارشد ۱۴۰۶ (۳۰ آذر تا ۶ دی) ←</strong>
              <span>کد ۱۲۷۷/۱۲۷۶/۱۲۰۹، رشتهٔ شناور، معدل ترم آخر و اشتباهات رایج فرم سنجش.</span>
            </Link>
            <Link className="sp-handoff-card" href="/guides/registration-calendar-1406">
              <strong>تقویم رسمی ثبت‌نام و روزشمار ۱۴۰۶ ←</strong>
              <span>تاریخ دقیق ثبت‌نام (۳۰ آذر تا ۶ دی)، زمان آزمون و لینک اطلاعیه‌های رسمی سازمان سنجش.</span>
            </Link>
            <Link className="sp-handoff-card" href="/poster-1406">
              <strong>پوستر یک‌صفحه‌ای A4 نقشهٔ ۱۴۰۶ (چاپی PDF) ←</strong>
              <span>جدول ۱۱ درس و ضرایب ۱-۲-۴، ۵ درس حذف‌شده و میانهٔ رتبهٔ ۵ دانشگاه برتر در یک صفحه.</span>
            </Link>
            <Link className="sp-handoff-card" href="/percent-calculator">
              <strong>ماشین‌حساب درصد نمرهٔ منفی و زمان‌بندی ←</strong>
              <span>درصد آزمون‌های آزمایشی را با نمرهٔ منفی ۱/۳ حساب کن و زمان جلسه را دقیقه‌ای ببند.</span>
            </Link>
            <Link className="sp-handoff-card" href="/budget">
              <strong>بودجه‌بندی ۱۷ سالهٔ کنکور ارشد ۱۴۰۶ ←</strong>
              <span>نقشهٔ حرارتی تعداد تست هر درس از ۱۳۸۹ تا ۱۴۰۵ و میانهٔ درصد رتبه‌های برتر.</span>
            </Link>
            <Link className="sp-handoff-card" href="/english-vocab">
              <strong>۱۲۰ واژهٔ پرتکرار زبان + فلش‌کارت رایگان ←</strong>
              <span>مرور روزانهٔ ۱۵ دقیقه‌ای واژگان کنکور کامپیوتر بدون نیاز به ثبت‌نام.</span>
            </Link>
            <Link className="sp-handoff-card" href="/articles/exam-1405-analysis">
              <strong>تحلیل کامل کنکور ارشد کامپیوتر ۱۴۰۵ ←</strong>
              <span>سطح دشواری هر درس در دفترچهٔ ۱۴۰۵، درصد رتبه‌ها و کدام تست‌ها برای ۱۴۰۶ کلیدی‌اند.</span>
            </Link>
            <Link className="sp-handoff-card" href="/guides/booklets-and-answer-keys">
              <strong>دانلود رایگان ۳۱۰ دفترچه و کلید رسمی ←</strong>
              <span>آرشیو PDF سال‌های ۱۳۸۴ تا ۱۴۰۵ برای شبیه‌سازی فاز جمع‌بندی.</span>
            </Link>
            <Link className="sp-handoff-card" href="/products">
              <strong>محصولات و دوره‌های تک‌درس (شروع رایگان) ←</strong>
              <span>اول همهٔ ابزارها، ویدیوهای نمونه و تست‌ها را رایگان امتحان کن، بعد اگر راضی بودی با حداقل هزینه بخر.</span>
            </Link>
          </div>
        </section>

        <section className="sp-panel" aria-labelledby="sp-faq-title" id="faq">
          <h2 id="sp-faq-title">پرسش‌های پرتکرار دربارهٔ برنامه‌ریزی کنکور کامپیوتر ۱۴۰۶</h2>
          <div className="sp-faq-list">
            {FAQS.map((item) => (
              <article className="sp-faq-item" key={item.question}>
                <h3>{item.question}</h3>
                <p>{item.answer}</p>
              </article>
            ))}
          </div>
        </section>

        <CiteDataBox
          url={url}
          label="برنامه‌ریز مطالعه و روزشمار کنکور ارشد و دکتری کامپیوتر ۱۴۰۶ — کنکور کامپیوتر"
          datasetRepoUrl="https://github.com/Mrostami97/konkur-computer-rank-1406"
          zenodoUrl="https://zenodo.org/records/25452041"
          zenodoDoi="10.5281/zenodo.25452041"
          pypiUrl="https://pypi.org/project/konkur-computer-rank-1406/"
        />
      </div>
    </main>
  );
}
