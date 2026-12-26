import type { Metadata } from "next";
import Link from "next/link";
import { CiteDataBox } from "../../components/CiteDataBox";
import { PublicBreadcrumbs } from "../../components/PublicContent";
import { StructuredData } from "../../components/StructuredData";
import { phase54Guides } from "../../content/phase54-student-hub";
import { phase55Guides } from "../../content/phase55-exam-night-and-labs";
import { phase57Guides } from "../../content/phase57-elite-and-career";
import { phase58Guides } from "../../content/phase58-postgrad-and-apply";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { absoluteUrl, pageMetadata } from "../../lib/seo";
import "./students.css";

export const revalidate = 300;

const PATH = "/students";
const TITLE = "مرجع دانشجویان مهندسی و علوم کامپیوتر؛ چارت و ابزار رایگان";
const DESCRIPTION =
  "هاب جامع دانشجویان کامپیوتر از ترم ۱ تا ارشد: چارت درسی تعاملی و گراف پیش‌نیاز، محاسبه‌گر معدل ترم و مشروطی، مبدل GPA 4.0 و قوانین آموزشی بدون ثبت‌نام.";

export const metadata: Metadata = pageMetadata({
  title: TITLE,
  description: DESCRIPTION,
  path: PATH,
});

const STUDENT_TOOLS = [
  {
    href: "/curriculum",
    badge: "۶ چارت کامل + گراف پیش‌نیاز",
    title: "چارت درسی تعاملی و انتخاب واحد کامپیوتر",
    desc: "چارت جدید ۱۴۰۳ وزارت علوم، شریف، تهران/امیرکبیر، آزاد، علوم کامپیوتر و IT؛ تیک دروس پاس‌شده، کشف زنجیره‌های گلوگاهی و پیشنهاد انتخاب واحد ترم بعد.",
  },
  {
    href: "/term-gpa",
    badge: "گلستان و آموزشیار",
    title: "محاسبه‌گر معدل ترم، معدل کل و مشروطی",
    desc: "محاسبهٔ دقیق معدل نیمسال و کل (کارشناسی و ارشد)، بررسی شرط ۲۴ واحد (معدل ۱۷+)، شبیه‌سازی حذف اضطراری یک درس و حل هدف معدل کل.",
  },
  {
    href: "/gpa-convert",
    badge: "WES + آلمان + انگلستان",
    title: "مبدل معدل ایران (از ۲۰) به GPA 4.0 برای اپلای",
    desc: "تبدیل سریع و درس‌به‌درس WES برای آمریکا و کانادا، فرمول باواریایی (Modified Bavarian) برای دانشگاه‌های آلمان و معادل انگلستان بدون خطای تقسیم خطی.",
  },
  {
    href: "/cs-tools",
    badge: "۴ ابزار فنی در ۱ صفحه",
    title: "جعبه ابزار مهندسی کامپیوتر (مبنا، IEEE-754، Subnet و کارنو)",
    desc: "تبدیل مبنا و مکمل ۲، رمزگذار ممیز شناور IEEE-754، محاسبه‌گر زیرشبکه IPv4/CIDR، ساده‌ساز جدول کارنو (K-Map) و جدول پیچیدگی Big-O.",
  },
  {
    href: "/brilliant-talents",
    badge: "بدون کنکور ارشد · ۲۰٪ برتر",
    title: "ارزیاب شانس استعداد درخشان ارشد کامپیوتر",
    desc: "بررسی ۳ شرط وزارت علوم (۲۰٪ برتر، ۳/۴ واحد ترم ۶ و ۸ ترمه)، اعمال ضریب همترازی دانشگاه مبدأ و تخمین شانس قبولی از شریف تا آزاد.",
  },
  {
    href: "/apply",
    badge: "۱٬۱۳۶ تصمیم واقعی · ۵۰ دانشگاه",
    title: "بانک آمار واقعی اپلای کامپیوتر و قالب Cold Email",
    desc: "۱۷۲ پروفایل ۱۰۰٪ ناشناس شریف و بهشتی، نرخ پذیرش و فاند ۵۰ دانشگاه دنیا، لیست دانشگاه‌های رایگان/Fee Waiver و قالب آمادهٔ Cold Email و SOP.",
  },
  {
    href: "/gpa-calculator",
    badge: "ویژهٔ متقاضیان ارشد",
    title: "محاسبه‌گر اثر ۲۰٪ معدل در کنکور ارشد",
    desc: "اگر قصد شرکت در کنکور ارشد کامپیوتر را داری، ببین معدل کارشناسی تو دقیقاً چقدر روی رتبه اثر می‌گذارد و با چند تست خالص قابل جبران است.",
  },
] as const;

const LIFECYCLE_STAGES = [
  {
    step: "مرحله ۱ · ترم ۱ تا ۴ کارشناسی",
    title: "پایه‌ریزی، انتخاب واحد و کنترل معدل",
    bullets: [
      "چیدمان درست مبانی، پیشرفته، گسسته، ساختمان داده و مدار منطقی برای پیشگیری از ترم اضافه",
      "آشنایی با قوانین حذف و اضافه، حذف اضطراری تک‌درس و شرط معدل ۱۷ برای ۲۴ واحد",
      "حفظ معدل کل بالای ۱۶٫۵ برای باز نگه داشتن مسیر استعداد درخشان و اپلای",
    ],
    links: [
      { href: "/curriculum", label: "چارت تعاملی" },
      { href: "/term-gpa", label: "محاسبهٔ معدل ترم" },
      { href: "/guides/university-academic-regulations-iran-cs-guide", label: "قوانین آموزشی" },
    ],
  },
  {
    step: "مرحله ۲ · ترم ۵ و ۶ کارشناسی",
    title: "دروس هستهٔ تخصصی و تکمیل ۳/۴ واحدها",
    bullets: [
      "پاس کردن سیستم‌عامل، پایگاه داده، شبکه، هوش مصنوعی و مهندسی نرم‌افزار با تعادل پروژه‌ها",
      "رسیدن به سقف ۳/۴ واحدها تا پایان ترم ۶ برای واجد شرایط شدن در استعداد درخشان",
      "انتخاب خوشهٔ تخصصی متناسب با بازار کار (نرم‌افزار، هوش، سیستم یا امنیت)",
    ],
    links: [
      { href: "/guides/computer-engineering-new-chart-1403-vs-1396", label: "خوشه‌های ۱۴۰۳" },
      { href: "/guides/unit-selection-guide-computer-engineering-students", label: "انتخاب واحد" },
      { href: "/subjects", label: "سرفصل دروس مشترک" },
    ],
  },
  {
    step: "مرحله ۳ · ترم ۷ و ۸ (دوراهی تصمیم)",
    title: "کارآموزی، پروژه، کنکور ارشد یا اپلای",
    bullets: [
      "سبک نگه داشتن ترم ۷ و ۸ برای پروژهٔ کارشناسی، کارآموزی ۲۴۰ ساعته یا مطالعهٔ ارشد",
      "ارزیابی مسیر ارشد داخل (کنکور / استعداد درخشان) در برابر کار تمام‌وقت و اپلای مستقیم",
      "تبدیل دقیق ریزنمرات به GPA 4.0 و مقایسهٔ گرایش‌ها و بازار کار",
    ],
    links: [
      { href: "/gpa-convert", label: "مبدل GPA 4.0" },
      { href: "/guides/master-computer-careers-and-apply-by-specialization", label: "بازار کار و اپلای" },
      { href: "/study-planner", label: "برنامه‌ریز ارشد" },
    ],
  },
  {
    step: "مرحله ۴ · دوران ارشد، سربازی و دکتری",
    title: "پایان‌نامه، استاد راهنما و نظام وظیفه",
    bullets: [
      "انتخاب استاد راهنما، درس سمینار، پروپوزال و مدیریت واحدهای دوران ارشد",
      "شناخت قوانین معافیت تحصیلی، سنوات و مسیرهای سربازی دانشجویان کامپیوتر",
      "آمادگی آزمون زبان و نقشهٔ راه دکتری کامپیوتر ۱۴۰۶",
    ],
    links: [
      { href: "/guides/master-computer-thesis-advisor-and-credits", label: "پایان‌نامه و استاد" },
      { href: "/guides/master-computer-military-service", label: "سربازی و نظام وظیفه" },
      { href: "/phd", label: "هاب دکتری ۱۴۰۶" },
    ],
  },
] as const;

const EXTRA_STUDENT_GUIDES = [
  {
    slug: "computer-engineering-curriculum-chart-1406",
    category: "چارت و کنکور",
    title: "چارت درسی مهندسی کامپیوتر و هم‌پوشانی با دروس کنکور ارشد ۱۴۰۶",
    description: "کدام واحدهای کارشناسی دقیقاً در دفترچهٔ ارشد ۱۴۰۶ می‌آیند و چطور هم‌زمان برای دانشگاه و کنکور بخوانیم؟",
  },
  {
    slug: "master-computer-careers-and-apply-by-specialization",
    category: "بازار کار و اپلای",
    title: "مقایسهٔ بازار کار، درآمد و شانس اپلای گرایش‌های کامپیوتر",
    description: "بررسی واقع‌بینانهٔ نرم‌افزار، هوش مصنوعی، امنیت، شبکه و معماری در ایران و دانشگاه‌های خارج.",
  },
  {
    slug: "master-computer-thesis-advisor-and-credits",
    category: "دوران ارشد",
    title: "راهنمای واحدهای ارشد، انتخاب استاد راهنما و پایان‌نامه کامپیوتر",
    description: "ساختار ۳۲ واحدی کارشناسی ارشد، معیارهای انتخاب استاد راهنما و مدیریت زمان دفاع.",
  },
  {
    slug: "master-computer-military-service",
    category: "نظام وظیفه",
    title: "راهنمای معافیت تحصیلی، سنوات و سربازی دانشجویان کامپیوتر",
    description: "قوانین سقف سنوات کارشناسی و ارشد، مهلت معرفی پس از فراغت و مسیرهای دانش‌بنیان و نخبگان.",
  },
] as const;

const HUB_FAQS = [
  {
    question: "آیا استفاده از ابزارهای دانشجویی این بخش نیاز به ثبت‌نام یا پرداخت هزینه دارد؟",
    answer:
      "خیر؛ تمام ابزارهای این بخش از جمله چارت درسی تعاملی (/curriculum)، محاسبه‌گر معدل ترم و مشروطی (/term-gpa) و مبدل معدل به GPA 4.0 (/gpa-convert) کاملاً رایگان و بدون نیاز به ساخت حساب کاربری هستند و داده‌ها به‌صورت امن در مرورگر خودتان ذخیره می‌شوند.",
  },
  {
    question: "آیا این بخش فقط برای دانشجویان مهندسی کامپیوتر است یا علوم کامپیوتر و IT را هم پوشش می‌دهد؟",
    answer:
      "هر سه رشتهٔ مهندسی کامپیوتر (CE)، علوم کامپیوتر (CS) و مهندسی فناوری اطلاعات (IT) به‌طور کامل پوشش داده شده‌اند؛ در صفحهٔ /curriculum چارت مستقل هر سه رشته به‌همراه الگوی دانشگاه‌های شریف، تهران، امیرکبیر و آزاد موجود است.",
  },
  {
    question: "چطور دروس کارشناسی را طوری بخوانیم که برای کنکور ارشد و مصاحبهٔ فنی هم آماده شویم؟",
    answer:
      "در چارت تعاملی /curriculum روی دروس دارای برچسب «کنکور ارشد» (مثل ساختمان داده، الگوریتم، سیستم‌عامل، مدار، معماری، گسسته و جبر خطی) کلیک کن تا مستقیم به سرفصل، درس‌نامه و تست‌های رایگان همان درس هدایت شوی.",
  },
  {
    question: "تفاوت /term-gpa با /gpa-convert و /gpa-calculator چیست؟",
    answer:
      "صفحهٔ /term-gpa برای محاسبهٔ معدل ترم و مشروطی داخل دانشگاه است، صفحهٔ /gpa-convert معدل از ۲۰ را برای اپلای به GPA 4.0 (WES) و نمرهٔ آلمان تبدیل می‌کند، و صفحهٔ /gpa-calculator اثر ۲۰ درصدی معدل در رتبهٔ کنکور ارشد کامپیوتر را می‌سنجد.",
  },
  {
    question: "این مرجع کدام مراحل دوران دانشگاهی دانشجویان کامپیوتر را پوشش می‌دهد؟",
    answer:
      "تمام چرخهٔ ۴ تا ۶ سالهٔ دانشجوی کامپیوتر پوشش داده شده است: از چارت درسی ۶ مسیر و انتخاب واحد (/curriculum)، محاسبه‌گر معدل و مشروطی (/term-gpa)، جعبه ابزار فنی (/cs-tools) و تقلب‌نامه‌های شب امتحان تا ارزیاب استعداد درخشان (/brilliant-talents)، المپیاد/ICPC، کارآموزی، پایان‌نامه ارشد، آزمون زبان MSRT، سربازی دانش‌بنیان و بانک آمار واقعی اپلای (/apply).",
  },
] as const;

export default function StudentsHubPage() {
  const url = absoluteUrl(PATH);
  const breadcrumbs = [
    { name: "خانه", href: "/" },
    { name: "مرجع دانشجویان کامپیوتر" },
  ];
  const faqSchema = faqSchemaFromPairs([...HUB_FAQS], url);

  const allItems = [
    ...STUDENT_TOOLS.map((t) => ({ name: t.title, url: absoluteUrl(t.href) })),
    ...phase54Guides.map((g) => ({ name: g.title, url: absoluteUrl(`/guides/${g.slug}`) })),
    ...phase55Guides.map((g) => ({ name: g.title, url: absoluteUrl(`/guides/${g.slug}`) })),
    ...phase57Guides.map((g) => ({ name: g.title, url: absoluteUrl(`/guides/${g.slug}`) })),
    ...phase58Guides.map((g) => ({ name: g.title, url: absoluteUrl(`/guides/${g.slug}`) })),
  ];

  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${url}#webpage`,
      name: TITLE,
      description: DESCRIPTION,
      url,
      inLanguage: "fa-IR",
      isPartOf: { "@id": absoluteUrl("/#website") },
      mainEntity: {
        "@type": "ItemList",
        name: "ابزارها و راهنماهای دانشجویان مهندسی و علوم کامپیوتر",
        numberOfItems: allItems.length,
        itemListElement: allItems.map((item, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: item.name,
          url: item.url,
        })),
      },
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
    <main className="sth-page">
      <StructuredData data={schemas} />
      <PublicBreadcrumbs items={breadcrumbs} />

      <header className="sth-hero">
        <p className="sth-eyebrow">مرجع ۳۶۰ درجهٔ دانشجویان مهندسی کامپیوتر، علوم کامپیوتر و IT</p>
        <h1>مرجع جامع دانشجویان کامپیوتر؛ از چارت درسی ترم ۱ تا کارآموزی، اپلای و ارشد</h1>
        <p>
          تمام ابزارهای روزمرهٔ دوران دانشجویی — از <strong>چارت تعاملی و گراف پیش‌نیاز ۶ مسیر</strong> تا
          <strong> محاسبه‌گر معدل ترم و حذف اضطراری</strong>، <strong>مبدل GPA 4.0 و آلمان</strong> و
          <strong> راهنمای قوانین آموزشی دانشگاه‌ها</strong> — یک‌جا، رایگان و بدون نیاز به ثبت‌نام.
        </p>
        <div className="sth-hero-actions">
          <Link href="/curriculum" className="sth-cta-primary">
            باز کردن چارت درسی و گراف پیش‌نیاز ←
          </Link>
          <Link href="/term-gpa" className="sth-cta-secondary">
            محاسبه‌گر معدل ترم و مشروطی
          </Link>
          <Link href="/gpa-convert" className="sth-cta-secondary">
            تبدیل معدل به GPA 4.0 (WES)
          </Link>
          <Link href="/cs-tools" className="sth-cta-secondary">
            جعبه ابزار کامپیوتر (IEEE-754، شبکه، کارنو)
          </Link>
          <Link href="/brilliant-talents" className="sth-cta-secondary">
            ارزیاب شانس استعداد درخشان
          </Link>
          <Link href="/apply" className="sth-cta-secondary">
            بانک آمار واقعی اپلای (۱٬۱۳۶ تصمیم)
          </Link>
        </div>
      </header>

      <section className="sth-sec" aria-labelledby="sth-tools-title">
        <div className="sth-sec-head">
          <h2 id="sth-tools-title">ابزارهای تعاملی و رایگان دانشجویان کامپیوتر</h2>
          <p>بدون ثبت‌نام، سریع، موبایل‌فرندلی و همراه با ذخیرهٔ خودکار و خروجی چاپی PDF:</p>
        </div>
        <div className="sth-tools-grid">
          {STUDENT_TOOLS.map((tool) => (
            <Link key={tool.href} href={tool.href} className="sth-tool-card">
              <span className="sth-tool-badge">{tool.badge}</span>
              <h3>{tool.title}</h3>
              <p>{tool.desc}</p>
              <span className="sth-tool-go">ورود به ابزار ←</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="sth-sec" aria-labelledby="sth-lifecycle-title">
        <div className="sth-sec-head">
          <h2 id="sth-lifecycle-title">نقشهٔ راه ترم‌به‌ترم دانشجوی کامپیوتر (از ورودی جدید تا فارغ‌التحصیلی)</h2>
          <p>در هر مرحله از دانشگاه که هستی، مهم‌ترین تصمیم‌ها و ابزارهای همان دوره را اینجا ببین:</p>
        </div>
        <div className="sth-stages-grid">
          {LIFECYCLE_STAGES.map((stage) => (
            <article key={stage.step} className="sth-stage">
              <span className="sth-stage-step">{stage.step}</span>
              <h3>{stage.title}</h3>
              <ul>
                {stage.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              <div className="sth-stage-links">
                {stage.links.map((lnk) => (
                  <Link key={lnk.href} href={lnk.href}>
                    {lnk.label} ←
                  </Link>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="sth-sec" aria-labelledby="sth-guides-title">
        <div className="sth-sec-head">
          <h2 id="sth-guides-title">راهنماهای ضروری چارت، انتخاب واحد، قوانین آموزشی و مسیر شغلی</h2>
          <p>مطالب جامع و مبتنی بر آیین‌نامه‌های دانشگاهی ایران و سرفصل‌های جدید وزارت علوم:</p>
        </div>
        <div className="sth-guides-grid">
          {phase54Guides.map((guide) => (
            <Link key={guide.slug} href={`/guides/${guide.slug}`} className="sth-guide-card">
              <span className="sth-guide-cat">{guide.category}</span>
              <h3>{guide.title}</h3>
              <p>{guide.description}</p>
            </Link>
          ))}
          {EXTRA_STUDENT_GUIDES.map((guide) => (
            <Link key={guide.slug} href={`/guides/${guide.slug}`} className="sth-guide-card">
              <span className="sth-guide-cat">{guide.category}</span>
              <h3>{guide.title}</h3>
              <p>{guide.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="sth-sec" aria-labelledby="sth-cheats-title">
        <div className="sth-sec-head">
          <h2 id="sth-cheats-title">بستهٔ تقلب‌نامه‌های شب امتحان، آزمایشگاه و ابزارهای فنی</h2>
          <p>خلاصهٔ فرمول‌ها، اشتباهات رایج پایان‌ترم و راهنماهای عملی لینوکس، گیت و لاتک فارسی:</p>
        </div>
        <div className="sth-guides-grid">
          {phase55Guides.map((guide) => (
            <Link key={guide.slug} href={`/guides/${guide.slug}`} className="sth-guide-card">
              <span className="sth-guide-cat">{guide.category}</span>
              <h3>{guide.title}</h3>
              <p>{guide.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="sth-sec" aria-labelledby="sth-elite-title">
        <div className="sth-sec-head">
          <h2 id="sth-elite-title">استعداد درخشان، المپیاد، ICPC، لپ‌تاپ و ورود به بازار کار</h2>
          <p>راهنماهای جامع برای دانشجویان نخبه و مسیر شغلی از کارآموزی و پروژهٔ کارشناسی تا مصاحبهٔ فنی:</p>
        </div>
        <div className="sth-guides-grid">
          {phase57Guides.map((guide) => (
            <Link key={guide.slug} href={`/guides/${guide.slug}`} className="sth-guide-card">
              <span className="sth-guide-cat">{guide.category}</span>
              <h3>{guide.title}</h3>
              <p>{guide.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="sth-sec" aria-labelledby="sth-postgrad-title">
        <div className="sth-sec-head">
          <h2 id="sth-postgrad-title">پژوهش ارشد، پایان‌نامه، زبان، سربازی هوشمند و اپلای</h2>
          <p>از انتخاب استاد راهنما و چاپ مقاله ISI تا مقایسهٔ MSRT/آیلتس/تافل، سرباز فناور دانش‌بنیان و چک‌لیست ۱۲ ماههٔ اپلای:</p>
        </div>
        <div className="sth-guides-grid">
          {phase58Guides.map((guide) => (
            <Link key={guide.slug} href={`/guides/${guide.slug}`} className="sth-guide-card">
              <span className="sth-guide-cat">{guide.category}</span>
              <h3>{guide.title}</h3>
              <p>{guide.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="sth-bridge-box" aria-labelledby="sth-konkur-bridge">
        <h2 id="sth-konkur-bridge">آماده‌سازی هوشمند برای کنکور ارشد و دکتری هم‌زمان با دانشگاه</h2>
        <p>
          بخش بزرگی از دروس اصلی کارشناسی (مبانی برنامه‌سازی، ساختمان داده‌ها، طراحی الگوریتم، مدارهای منطقی، معماری
          کامپیوتر، سیستم‌های عامل، نظریهٔ زبان‌ها، هوش مصنوعی، گسسته و جبر خطی) دقیقاً ستون اصلی{" "}
          <strong>کنکور ارشد کامپیوتر ۱۴۰۶</strong> هستند. از ابزارهای زیر برای تمرین هم‌زمان همان دروس استفاده کن:
        </p>
        <div className="sth-bridge-links">
          <Link href="/">مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶ ←</Link>
          <Link href="/subjects">نقشهٔ ۱۷ درس و سرفصل‌ها ←</Link>
          <Link href="/questions/subjects">بانک رایگان ۸٬۱۲۳ تست تشریحی ←</Link>
          <Link href="/rank-calculator/master-computer-engineering">تخمین رتبه ارشد (۱٬۹۸۲ کارنامه) ←</Link>
          <Link href="/subject-planner">استراتژی حذف درس و ترکیب درصد ←</Link>
          <Link href="/selection-simulator">شبیه‌ساز انتخاب رشته ارشد ←</Link>
          <Link href="/phd">مرجع کنکور دکتری کامپیوتر ۱۴۰۶ ←</Link>
          <Link href="/products">دوره‌ها و بانک تست (اول رایگان امتحان کن، بعد با حداقل هزینه بخر) ←</Link>
        </div>
      </section>

      <section className="sth-faq" aria-labelledby="sth-faq-title">
        <h2 id="sth-faq-title">پرسش‌های پرتکرار دربارهٔ مرجع دانشجویان کامپیوتر</h2>
        {HUB_FAQS.map((item) => (
          <details key={item.question} open={item === HUB_FAQS[0]}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </section>

      <CiteDataBox
        url={url}
        label="مرجع جامع دانشجویان مهندسی و علوم کامپیوتر ایران — کنکور کامپیوتر"
        datasetRepoUrl="https://github.com/Mrostami97/konkur-computer-1406"
        zenodoUrl="https://zenodo.org/records/25643550"
        zenodoDoi="10.5281/zenodo.25643550"
        huggingFaceUrl="https://huggingface.co/datasets/error1997/iran-cs-apply-1136-decisions"
        kaggleUrl="https://www.kaggle.com/datasets/muhammadrostami/iran-cs-apply-1136-decisions-and-137-konkur-topics"
      />
    </main>
  );
}
