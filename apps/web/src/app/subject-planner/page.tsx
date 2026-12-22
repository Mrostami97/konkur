import type { Metadata } from "next";
import Link from "next/link";
import { CiteDataBox } from "../../components/CiteDataBox";
import { PublicBreadcrumbs } from "../../components/PublicContent";
import { StructuredData } from "../../components/StructuredData";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { absoluteUrl, pageMetadata } from "../../lib/seo";
import { SubjectPlannerClient, type SubjectRoiSpec } from "./SubjectPlannerClient";
import "./subject-planner.css";

export const revalidate = 300;

const PATH = "/subject-planner";
const TITLE = "استراتژی حذف درس و ترکیب درصد ارشد کامپیوتر ۱۴۰۶";
const DESCRIPTION =
  "ابزار رایگان و بدون ثبت‌نام انتخاب و حذف استراتژیک ۱۱ درس کنکور ارشد کامپیوتر ۱۴۰۶ (ضرایب ۱-۲-۴): محاسبهٔ سقف نمره، بازده زمانی هر درس و تطبیق با رتبهٔ هدف.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

const SUBJECTS_1406: readonly SubjectRoiSpec[] = [
  {
    slug: "data-structures-algorithms",
    title: "داده‌ساختارها و الگوریتم‌ها",
    bundle: "specialty",
    estQuestions: 15,
    estStudyHours: 130,
    roiTier: "high",
    roiLabel: "بازده بسیار بالا (ستون اصلی)",
    defaultPct: 55,
    skipNote: "حذف آن برای زیر ۵۰۰ توصیه نمی‌شود",
  },
  {
    slug: "operating-systems",
    title: "سیستم‌های عامل",
    bundle: "specialty",
    estQuestions: 11,
    estStudyHours: 95,
    roiTier: "high",
    roiLabel: "بازده بالا (پرتکرار و قاعده‌مند)",
    defaultPct: 55,
    skipNote: "۴ فصل کلیدی ۸۰٪ تست‌ها را می‌پوشاند",
  },
  {
    slug: "digital-logic",
    title: "مدارهای منطقی",
    bundle: "specialty",
    estQuestions: 10,
    estStudyHours: 70,
    roiTier: "high",
    roiLabel: "بازده بسیار بالا (کم‌حجم)",
    defaultPct: 60,
    skipNote: "بهترین نسبت درصد به زمان مطالعه",
  },
  {
    slug: "computer-architecture",
    title: "معماری کامپیوتر",
    bundle: "specialty",
    estQuestions: 10,
    estStudyHours: 85,
    roiTier: "high",
    roiLabel: "بازده بالا (هم‌پوشان با مدار)",
    defaultPct: 50,
    skipNote: "کش، پایپ‌لاین و محاسبات بسیار ثابت‌اند",
  },
  {
    slug: "programming-fundamentals",
    title: "مبانی کامپیوتر و برنامه‌سازی (جدید)",
    bundle: "specialty",
    estQuestions: 10,
    estStudyHours: 55,
    roiTier: "high",
    roiLabel: "بازده بسیار بالا (جدید ۱۴۰۶)",
    defaultPct: 60,
    skipNote: "برای برنامه‌نویسان سریع‌ترین درصد ضریب ۴",
  },
  {
    slug: "automata",
    title: "نظریه زبان‌ها و ماشین‌ها",
    bundle: "specialty",
    estQuestions: 9,
    estStudyHours: 80,
    roiTier: "mid",
    roiLabel: "بازده متوسط تا بالا",
    defaultPct: 45,
    skipNote: "در ۹۰ روزه می‌توان فقط DFA/CFG را زد",
  },
  {
    slug: "artificial-intelligence",
    title: "هوش مصنوعی",
    bundle: "specialty",
    estQuestions: 10,
    estStudyHours: 95,
    roiTier: "mid",
    roiLabel: "بازده متوسط (مباحث گسترده)",
    defaultPct: 45,
    skipNote: "جست‌وجو، آلفابتا و CSP پربازده‌ترین‌اند",
  },
  {
    slug: "discrete-math",
    title: "ریاضیات گسسته",
    bundle: "math",
    estQuestions: 10,
    estStudyHours: 80,
    roiTier: "high",
    roiLabel: "بازده بالا (پایهٔ الگوریتم و نظریه)",
    defaultPct: 45,
    skipNote: "گراف و ترکیبیات هم‌افزایی بالا دارد",
  },
  {
    slug: "linear-algebra",
    title: "جبر خطی (جدید ۱۴۰۶)",
    bundle: "math",
    estQuestions: 10,
    estStudyHours: 65,
    roiTier: "high",
    roiLabel: "بازده بسیار بالا (جدید ۱۴۰۶)",
    defaultPct: 45,
    skipNote: "حجم کم؛ ماتریس و مقادیر ویژه پرتکرار",
  },
  {
    slug: "statistics",
    title: "آمار و احتمال مهندسی",
    bundle: "math",
    estQuestions: 10,
    estStudyHours: 85,
    roiTier: "mid",
    roiLabel: "بازده متوسط",
    defaultPct: 35,
    skipNote: "قابل حذف نسبی در برنامه‌های فشرده",
  },
  {
    slug: "english",
    title: "زبان عمومی و تخصصی انگلیسی",
    bundle: "language",
    estQuestions: 25,
    estStudyHours: 90,
    roiTier: "low",
    roiLabel: "ضریب ۱ (۱۴٫۳٪ نمرهٔ کل)",
    defaultPct: 30,
    skipNote: "کم‌هزینه‌ترین حذف برای پایهٔ ضعیف",
  },
];

const PLANNER_FAQS = [
  {
    question: "در کنکور ارشد کامپیوتر ۱۴۰۶ حذف زبان انگلیسی (ضریب ۱) منطقی است؟",
    answer:
      "اگر پایهٔ زبان ضعیفی داری و کمتر از ۴ ماه وقت مانده، حذف یا محدود کردن زبان به ۱۲۰ واژهٔ پرتکرار منطقی است؛ چون زبان فقط ۱۴٫۳٪ نمرهٔ کل را می‌سازد و با ۱۰ درصد افزایش در بستهٔ تخصصی (ضریب ۴) تقریباً معادل ۴۰ درصد زبان جبران می‌شود.",
  },
  {
    question: "کدام درس‌های ضریب ۴ را هرگز نباید در ۱۴۰۶ حذف کنیم؟",
    answer:
      "داده‌ساختارها و الگوریتم‌ها (بیشترین سهم سؤال)، مدارهای منطقی (کم‌حجم‌ترین درس ضریب ۴)، سیستم‌عامل و مبانی برنامه‌سازی C/C++ بالاترین نسبت درصد به ساعت مطالعه را دارند و حذف آن‌ها سقف رتبه را به‌شدت محدود می‌کند.",
  },
  {
    question: "با حذف ۲ یا ۳ درس باز هم می‌توان رتبهٔ زیر ۲۰۰ یا زیر ۵۰۰ گرفت؟",
    answer:
      "بله؛ در ساختار یکپارچهٔ ۱-۲-۴، برای رتبهٔ زیر ۲۰۰ میانگین وزنی حدود ۴۳ تا ۴۷ درصد کافی است. اگر زبان و یک درس از ریاضی یا تخصصی را حذف کنی اما در ۸ درس باقی‌مانده به تسلط ۵۵ تا ۶۵ درصدی برسی، رسیدن به زیر ۲۰۰ کاملاً شدنی است.",
  },
  {
    question: "آیا جبر خطی و مبانی برنامه‌سازی که تازه به ۱۴۰۶ اضافه شده‌اند ارزش خواندن دارند؟",
    answer:
      "قطعاً بله؛ در سال اول ورود یک درس جدید به دفترچهٔ سنجش معمولاً سؤالات استانداردتر و کتابی‌ترند. جبر خطی در ضریب ۲ (با حجم کمتر از ریاضی عمومی قدیم) و مبانی برنامه‌سازی در ضریب ۴ جزو پربازده‌ترین سرمایه‌گذاری‌های ۱۴۰۶ هستند.",
  },
  {
    question: "تفاوت این ابزار با برنامه‌ریز هفتگی مطالعه (/study-planner) چیست؟",
    answer:
      "در این صفحه ابتدا تصمیم می‌گیری کدام دروس را نگه داری و کدام‌ها را حذف کنی تا از نظر ریاضی به رتبهٔ هدفت برسی؛ سپس در صفحهٔ /study-planner ساعت مطالعهٔ هفتگی دقیق همان دروس انتخاب‌شده را تا ۱۶ اردیبهشت ۱۴۰۶ زمان‌بندی می‌کنی.",
  },
] as const;

export default function SubjectPlannerPage() {
  const url = absoluteUrl(PATH);
  const breadcrumbs = [
    { name: "خانه", href: "/" },
    { name: "برنامه‌ریزی ۱۴۰۶", href: "/study-planner" },
    { name: "استراتژی حذف درس و ترکیب درصد" },
  ];
  const faqSchema = faqSchemaFromPairs([...PLANNER_FAQS], url);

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
      name: "چطور ترکیب بهینهٔ دروس و حذف استراتژیک کنکور ارشد کامپیوتر ۱۴۰۶ را بسازیم؟",
      description: "تعیین رتبهٔ هدف و معدل، انتخاب یا حذف هر یک از ۱۱ درس کد ۱۲۷۷ و سنجش سقف میانگین وزنی ۱-۲-۴.",
      step: [
        { "@type": "HowToStep", position: 1, name: "تنظیم رتبهٔ هدف و معدل", text: "بازهٔ رتبهٔ هدف (از زیر ۵۰ تا زیر ۱۵۰۰) و معدل مؤثر کارشناسی را انتخاب کن." },
        { "@type": "HowToStep", position: 2, name: "انتخاب دروس حفظ‌شده و درصد واقع‌بینانه", text: "درس‌هایی که قصد حذف داری خاموش کن و برای دروس باقی‌مانده درصد هدف قابل‌دستیابی بگذار." },
        { "@type": "HowToStep", position: 3, name: "بررسی حاشیهٔ امن و ذخیرهٔ برگهٔ استراتژی", text: "مطمئن شو میانگین ۱-۲-۴ به آستانهٔ رتبهٔ هدف می‌رسد و خروجی متن یا PDF را ذخیره کن." },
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
    <main className="sjp-page">
      <StructuredData data={schemas} />
      <PublicBreadcrumbs items={breadcrumbs} />

      <header className="sjp-hero">
        <p className="sjp-eyebrow">ابزار رایگان تصمیم‌گیری درسی ۱۴۰۶ · بدون ثبت‌نام</p>
        <h1>سازندهٔ ترکیب درصد و استراتژی حذف درس کنکور ارشد کامپیوتر ۱۴۰۶</h1>
        <p>
          قبل از اینکه وقتت را پخش کنی، دقیق بسنج کدام‌یک از <strong>۱۱ درس رسمی مجموعهٔ ۱۲۷۷ (ضرایب ۱-۲-۴)</strong> را
          بخوانی و کدام را حذف کنی تا از نظر ریاضی با لحاظ <strong>اثر ۲۰٪ معدل</strong> به رتبهٔ هدفت برسی.
        </p>
      </header>

      <SubjectPlannerClient subjects={SUBJECTS_1406} />

      <section className="sjp-sec" aria-labelledby="sp-table-title">
        <h2 id="sp-table-title">مقایسهٔ بازده (ROI) هر ۱۱ درس در ضرایب یکپارچهٔ ۱۴۰۶</h2>
        <p>
          در ساختار جدید مجموعهٔ ۱۲۷۷، کل بستهٔ تخصصی ۵۷٫۱٪، بستهٔ ریاضیات ۲۸٫۶٪ و زبان انگلیسی ۱۴٫۳٪ نمرهٔ آزمون را می‌سازند. جدول زیر اولویت‌بندی عملی برای داوطلبان با وقت محدود است:
        </p>
        <div className="sjp-table-wrap">
          <table className="sjp-table">
            <thead>
              <tr>
                <th scope="col">اولویت</th>
                <th scope="col">گروه دروس</th>
                <th scope="col">نقش در رتبهٔ ۱۴۰۶</th>
                <th scope="col">سفارش حذف یا حفظ</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>لایه ۱ (ضروری)</strong></td>
                <td>داده‌ساختار و الگوریتم، مدار منطقی، سیستم‌عامل، مبانی C/C++</td>
                <td>ستون اصلی بستهٔ ضریب ۴ با بالاترین نسبت درصد به ساعت مطالعه</td>
                <td>حتی در برنامهٔ ۹۰ روزه و شاغل هم حفظ شوند</td>
              </tr>
              <tr>
                <td><strong>لایه ۲ (رتبه‌ساز)</strong></td>
                <td>معماری کامپیوتر، ریاضی گسسته، جبر خطی</td>
                <td>تکمیل‌کنندهٔ ضریب ۴ و ضریب ۲ با هم‌پوشانی بالا با لایه ۱</td>
                <td>برای هدف زیر ۵۰۰ حتماً در برنامه باشند</td>
              </tr>
              <tr>
                <td><strong>لایه ۳ (انتخابی)</strong></td>
                <td>نظریهٔ زبان‌ها، هوش مصنوعی، آمار و احتمال، زبان انگلیسی</td>
                <td>تفاوت‌ساز برای رتبه‌های زیر ۱۵۰؛ قابل گزینش مبحثی در زمان کم</td>
                <td>در کمبود وقت اول زبان یا آمار/هوش مبحثی غربال شوند</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="sjp-links">
          <Link href="/">مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶ ←</Link>
          <Link href="/guides/which-subjects-to-skip-in-master-computer-1406">راهنمای کامل کدام درس‌ها را حذف کنیم؟ ←</Link>
          <Link href="/study-planner">برنامه‌ریز هفتگی تا ۱۶ اردیبهشت ۱۴۰۶ ←</Link>
          <Link href="/rank-calculator/master-computer-engineering">تخمین رتبه با ۱٬۹۸۲ کارنامه ←</Link>
          <Link href="/selection-simulator">شبیه‌ساز انتخاب رشته ۱۴۰۶ ←</Link>
          <Link href="/gpa-calculator">محاسبه‌گر اثر ۲۰٪ معدل و تراز ←</Link>
          <Link href="/budget">بودجه‌بندی ۱۷ ساله دروس ←</Link>
        </div>
      </section>

      <section className="sjp-sec sp-faq" aria-labelledby="sp-faq-title">
        <h2 id="sp-faq-title">پرسش‌های پرتکرار دربارهٔ حذف درس در ارشد کامپیوتر ۱۴۰۶</h2>
        {PLANNER_FAQS.map((item) => (
          <details key={item.question} open={item === PLANNER_FAQS[0]}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </section>

      <CiteDataBox
        url={url}
        label="ابزار ترکیب درصد و استراتژی حذف درس کنکور ارشد کامپیوتر ۱۴۰۶ — کنکور کامپیوتر"
        datasetRepoUrl="https://github.com/Mrostami97/konkur-computer-1406"
        zenodoUrl="https://zenodo.org/records/25152419"
        zenodoDoi="10.5281/zenodo.25152419"
        huggingFaceUrl="https://huggingface.co/datasets/error1997/konkur-computer-1406-budget"
        kaggleUrl="https://www.kaggle.com/datasets/muhammadrostami/iran-computer-engineering-exam-konkur-1386-1405"
      />
    </main>
  );
}
