import type { Metadata } from "next";
import Link from "next/link";
import { CiteDataBox } from "../../components/CiteDataBox";
import { PublicBreadcrumbs } from "../../components/PublicContent";
import { StructuredData } from "../../components/StructuredData";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { absoluteUrl, pageMetadata } from "../../lib/seo";
import "./universities.css";

const UNIVERSITIES_PAGE_TITLE = "دانشگاه‌های کنکور ارشد کامپیوتر ۱۴۰۶؛ رتبه قبولی و مقایسه";
const UNIVERSITIES_PAGE_DESCRIPTION =
  "راهنمای جامع دانشگاه‌های کنکور ارشد کامپیوتر ۱۴۰۶: مقایسهٔ شریف، تهران، امیرکبیر، علم‌وصنعت، بهشتی، دولتی استان‌ها، آزاد و پردیس با رتبهٔ قبولی و ظرفیت.";

export const metadata: Metadata = pageMetadata({
  title: UNIVERSITIES_PAGE_TITLE,
  description: UNIVERSITIES_PAGE_DESCRIPTION,
  path: "/universities",
});

const TOP_UNIVERSITY_BENCHMARKS = [
  {
    name: "دانشگاه صنعتی شریف",
    city: "تهران",
    dayBand: "رتبه ۱ تا ۹۵ (هوش و نرم‌افزار زیر ۴۵)",
    nightOrPardis: "پردیس کیش و بین‌الملل",
    href: "/articles/master-computer-sharif-admission",
  },
  {
    name: "دانشگاه تهران",
    city: "تهران",
    dayBand: "رتبه ۲۵ تا ۲۰۰ (دانشکدهٔ برق و کامپیوتر)",
    nightOrPardis: "نوبت دوم، پردیس البرز و کیش",
    href: "/articles/admitted-ranks-by-university",
  },
  {
    name: "دانشگاه صنعتی امیرکبیر (پلی‌تکنیک)",
    city: "تهران",
    dayBand: "رتبه ۴۰ تا ۲۶۰ (روزانه)",
    nightOrPardis: "نوبت دوم و پردیس خودگردان",
    href: "/guides/amirkabir-vs-iust-vs-beheshti-computer-master",
  },
  {
    name: "دانشگاه علم و صنعت ایران",
    city: "تهران",
    dayBand: "رتبه ۹۰ تا ۳۸۰ (روزانه)",
    nightOrPardis: "نوبت دوم و آموزش الکترونیکی",
    href: "/guides/amirkabir-vs-iust-vs-beheshti-computer-master",
  },
  {
    name: "دانشگاه شهید بهشتی",
    city: "تهران",
    dayBand: "رتبه ۱۱۰ تا ۴۲۰ (روزانه)",
    nightOrPardis: "نوبت دوم و پردیس",
    href: "/guides/amirkabir-vs-iust-vs-beheshti-computer-master",
  },
  {
    name: "خواجه‌نصیرالدین طوسی و تربیت مدرس",
    city: "تهران",
    dayBand: "رتبه ۱۸۰ تا ۶۵۰ (روزانه)",
    nightOrPardis: "شبانه خواجه‌نصیر / پژوهش‌محور مدرس",
    href: "/guides/kntu-vs-tarbiat-modares-vs-kharazmi-computer-master",
  },
  {
    name: "فردوسی مشهد، صنعتی اصفهان، شیراز و تبریز",
    city: "قطب‌های استانی",
    dayBand: "رتبه ۲۵۰ تا ۹۵۰ (روزانه)",
    nightOrPardis: "نوبت دوم و پردیس استانی",
    href: "/guides/ferdowsi-vs-iut-vs-shiraz-vs-tabriz-computer-master",
  },
  {
    name: "دانشگاه آزاد (علوم و تحقیقات و واحدهای تهران)",
    city: "تهران و مراکز استان",
    dayBand: "پذیرش با رتبه و تراز جداگانهٔ آزاد",
    nightOrPardis: "شهریه‌پرداز بدون محرومیت روزانه",
    href: "/guides/master-computer-azad-science-and-research",
  },
] as const;

const COMPARISON_GUIDES = [
  {
    tag: "جدول رتبه‌های تراز اول",
    title: "با چه رتبه‌ای شریف، تهران و امیرکبیر قبول می‌شویم؟ (جدول ۱۴۰۶)",
    summary: "میانه و چارک ۲۵٪ تا ۷۵٪ رتبهٔ قبولی ۱۵ گرایش روزانه و شبانه از ۱٬۹۸۲ کارنامهٔ واقعی.",
    href: "/guides/master-computer-rank-needed-for-sharif-tehran-amirkabir-1406",
  },
  {
    tag: "مقایسهٔ قطب‌های تهران",
    title: "مقایسهٔ امیرکبیر، علم و صنعت و شهید بهشتی در ارشد کامپیوتر",
    summary: "مقایسهٔ رتبهٔ قبولی، فضای آزمایشگاهی، گرایش‌های هوش و نرم‌افزار و مسیر اپلای.",
    href: "/guides/amirkabir-vs-iust-vs-beheshti-computer-master",
  },
  {
    tag: "مقایسهٔ قطب‌های استانی",
    title: "مقایسهٔ فردوسی مشهد، صنعتی اصفهان، شیراز و تبریز",
    summary: "انتخاب میان چهار دانشگاه برتر خارج از تهران از نظر رتبه، هیئت‌علمی و هزینهٔ زندگی.",
    href: "/guides/ferdowsi-vs-iut-vs-shiraz-vs-tabriz-computer-master",
  },
  {
    tag: "تهران ردهٔ دوم",
    title: "مقایسهٔ خواجه‌نصیر، تربیت مدرس، خوارزمی و الزهرا",
    summary: "تفاوت دورهٔ پژوهش‌محور تربیت مدرس با مهندسی خواجه‌نصیر و گزینه‌های خوارزمی.",
    href: "/guides/kntu-vs-tarbiat-modares-vs-kharazmi-computer-master",
  },
  {
    tag: "تصمیم استراتژیک",
    title: "شبانهٔ تهران یا روزانهٔ شهرستان؟ تحلیل هزینه، خوابگاه و رزومه",
    summary: "مقایسهٔ عددی شهریه، خوابگاه، اعتبار مدرک و دسترسی به بازار کار تهران.",
    href: "/guides/tehran-night-vs-provincial-day-computer-master-1406",
  },
] as const;

const STATE_UNIVERSITY_GUIDES = [
  { tag: "تهران", title: "ارشد کامپیوتر دانشگاه شاهد", href: "/guides/master-computer-shahed-university" },
  { tag: "تهران", title: "ارشد کامپیوتر و IT دانشگاه علامه طباطبائی", href: "/guides/master-computer-allameh-tabatabaee-university" },
  { tag: "تهران", title: "ارشد کامپیوتر دانشگاه تربیت دبیر شهید رجایی", href: "/guides/master-computer-srttu-university" },
  { tag: "شمال", title: "ارشد کامپیوتر دانشگاه گیلان", href: "/guides/master-computer-guilan-university" },
  { tag: "شمال", title: "ارشد کامپیوتر دانشگاه صنعتی نوشیروانی بابل", href: "/guides/master-computer-noshirvani-babol-university" },
  { tag: "مرکز و شرق", title: "ارشد کامپیوتر دانشگاه سمنان", href: "/guides/master-computer-semnan-university" },
  { tag: "مرکز", title: "ارشد کامپیوتر دانشگاه یزد", href: "/guides/master-computer-yazd-university" },
  { tag: "غرب", title: "ارشد کامپیوتر دانشگاه بوعلی سینا همدان", href: "/guides/master-computer-bu-ali-sina-hamedan-university" },
  { tag: "جنوب غرب", title: "ارشد کامپیوتر دانشگاه شهید چمران اهواز", href: "/guides/master-computer-shahid-chamran-ahvaz-university" },
  { tag: "جنوب شرق", title: "ارشد کامپیوتر دانشگاه شهید باهنر کرمان", href: "/guides/master-computer-shahid-bahonar-kerman-university" },
  { tag: "شاهرود و مازندران", title: "ارشد کامپیوتر دانشگاه صنعتی شاهرود و مازندران", href: "/guides/master-computer-shahrood-and-mazandaran-universities" },
  { tag: "کاشان، زنجان، رازی و قزوین", title: "ارشد کامپیوتر کاشان، زنجان، رازی و بین‌المللی قزوین", href: "/guides/master-computer-kashan-zanjan-razi-qazvin-universities" },
  { tag: "استان‌های کشور", title: "راهنمای جامع ۱۶ دانشگاه دولتی استان‌ها", href: "/guides/master-computer-provincial-state-universities" },
  { tag: "شرق، غرب و جنوب", title: "دانشگاه‌های دولتی شرق، غرب و جنوب کشور", href: "/guides/master-computer-east-west-south-state-universities-1406" },
] as const;

const OTHER_TRACK_GUIDES = [
  { tag: "پردیس خودگردان", title: "پردیس خودگردان شریف، تهران و امیرکبیر", href: "/guides/master-computer-pardis-sharif-tehran-amirkabir" },
  { tag: "دانشگاه آزاد", title: "ارشد کامپیوتر دانشگاه آزاد علوم و تحقیقات", href: "/guides/master-computer-azad-science-and-research" },
  { tag: "دانشگاه آزاد", title: "آزاد تهران مرکز، تهران شمال و تهران جنوب", href: "/guides/master-computer-azad-tehran-central-north-south" },
  { tag: "دانشگاه آزاد", title: "آزاد کرج، مشهد، نجف‌آباد و قزوین", href: "/guides/master-computer-azad-karaj-mashhad-najafabad-qazvin" },
  { tag: "مجازی و الکترونیکی", title: "ارشد کامپیوتر مجازی دولتی (تهران، علم‌وصنعت، شیراز)", href: "/guides/master-computer-virtual-and-elearning-universities-1406" },
  { tag: "غیرانتفاعی", title: "بهترین مؤسسات غیرانتفاعی ارشد کامپیوتر ۱۴۰۶", href: "/guides/master-computer-top-nonprofit-universities-1406" },
  { tag: "پیام‌نور و شهریه‌پرداز", title: "مقایسهٔ روزانه، شبانه، پردیس، آزاد، پیام‌نور و مجازی", href: "/guides/master-computer-period-types-comparison-1406" },
  { tag: "مقطع دکتری", title: "دانشگاه‌ها و مراحل پذیرش دکتری کامپیوتر ۱۴۰۶", href: "/guides/phd-computer-universities-and-admission-stages-1406" },
] as const;

const UNI_FAQS = [
  {
    question: "برای قبولی در روزانهٔ دانشگاه‌های تراز اول تهران در کنکور ارشد کامپیوتر ۱۴۰۶ چه رتبه‌ای لازم است؟",
    answer:
      "بر اساس تحلیل ۱٬۹۸۲ کارنامهٔ واقعی ۱۴۰۰ تا ۱۴۰۵، برای روزانهٔ شریف و تهران در گرایش‌های پرمتقاضی هوش مصنوعی و نرم‌افزار معمولاً رتبهٔ زیر ۱۰۰ تا ۱۸۰ و برای امیرکبیر، علم‌وصنعت و بهشتی بازهٔ حدود ۵۰ تا ۴۲۰ (بسته به گرایش) شانس بالا دارد.",
  },
  {
    question: "چطور ظرفیت دقیق هر دانشگاه و گرایش را قبل از انتخاب رشته چک کنیم؟",
    answer:
      "در صفحهٔ جست‌وجوگر رشته‌محل‌ها (/programs) هر ۶۸۵ کد رشته‌محل و ۶٬۸۹۰ ظرفیت رسمی ارشد مهندسی کامپیوتر (۱۲۷۷)، فناوری اطلاعات (۱۲۷۶) و علوم کامپیوتر (۱۲۰۹) به تفکیک نام دانشگاه، شهر و دوره قابل فیلتر است.",
  },
  {
    question: "شبانهٔ دانشگاه‌های تهران بهتر است یا روزانهٔ دانشگاه‌های بزرگ استانی؟",
    answer:
      "اگر دسترسی به بازار کار فنی تهران و شبکهٔ شرکت‌ها اولویت اولت است و توان پرداخت شهریهٔ نوبت دوم را داری، شبانهٔ تهران/امیرکبیر/علم‌وصنعت گزینهٔ قدرتمندی است؛ اما برای صرفه‌جویی در هزینه و خوابگاه رایگان، روزانهٔ فردوسی مشهد، صنعتی اصفهان، شیراز یا تبریز انتخاب هوشمندانه‌تری است.",
  },
  {
    question: "آیا قبولی در دانشگاه آزاد، شبانه یا مجازی باعث محرومیت از کنکور سال بعد می‌شود؟",
    answer:
      "طبق آخرین رویهٔ دفترچهٔ سنجش، محرومیت یک‌ساله صرفاً در صورت قبولی در دورهٔ «روزانه» و ثبت‌نام نکردن یا انصراف رخ می‌دهد و قبولی در نوبت دوم (شبانه)، پردیس خودگردان، پیام‌نور، غیرانتفاعی، مجازی و دانشگاه آزاد موجب محرومیت از کنکور سال بعد نمی‌شود.",
  },
] as const;

export default function UniversitiesHubPage() {
  const breadcrumbs = [
    { name: "خانه", href: "/" },
    { name: "انتخاب رشته", href: "/admissions" },
    { name: "دانشگاه‌های ارشد کامپیوتر" },
  ];
  const faqSchema = faqSchemaFromPairs([...UNI_FAQS], absoluteUrl("/universities"));
  const allGuideItems = [...COMPARISON_GUIDES, ...STATE_UNIVERSITY_GUIDES, ...OTHER_TRACK_GUIDES];

  const schemas = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${absoluteUrl("/universities")}#webpage`,
      url: absoluteUrl("/universities"),
      name: UNIVERSITIES_PAGE_TITLE,
      description: UNIVERSITIES_PAGE_DESCRIPTION,
      inLanguage: "fa-IR",
      isPartOf: { "@id": absoluteUrl("/#website") },
      mainEntity: {
        "@type": "ItemList",
        name: "فهرست راهنماها و مقایسه‌های دانشگاهی کنکور ارشد کامپیوتر ۱۴۰۶",
        numberOfItems: allGuideItems.length,
        itemListElement: allGuideItems.map((item, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          name: item.title,
          url: absoluteUrl(item.href),
        })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        item: absoluteUrl(item.href ?? "/universities"),
      })),
    },
    ...(faqSchema ? [faqSchema] : []),
  ];

  return (
    <main className="uni-page">
      <StructuredData data={schemas} />
      <PublicBreadcrumbs items={breadcrumbs} />

      <header className="uni-hero">
        <p className="uni-eyebrow">مرجع دانشگاه‌ها و انتخاب رشته ۱۴۰۶</p>
        <h1>راهنمای جامع دانشگاه‌های کنکور ارشد کامپیوتر ۱۴۰۶</h1>
        <p>
          مقایسهٔ داده‌محور دانشگاه‌های برتر تهران، قطب‌های استانی، پردیس خودگردان، دانشگاه آزاد، مجازی و غیرانتفاعی بر پایهٔ{" "}
          <strong>۶۸۵ کد رشته‌محل رسمی</strong> و <strong>۱٬۹۸۲ کارنامهٔ واقعی ۱۴۰۰ تا ۱۴۰۵</strong>.
        </p>
        <div className="uni-hero-actions">
          <Link href="/selection-simulator" className="uni-btn uni-btn-primary">
            شبیه‌ساز انتخاب رشته با رتبه ←
          </Link>
          <Link href="/programs" className="uni-btn uni-btn-ghost">
            جست‌وجو در ۶۸۵ کد و ۶٬۸۹۰ ظرفیت
          </Link>
          <Link href="/report-cards" className="uni-btn uni-btn-ghost">
            بانک ۱٬۹۸۲ کارنامهٔ قبولی
          </Link>
          <Link href="/rank-calculator/master-computer-engineering" className="uni-btn uni-btn-ghost">
            تخمین رتبهٔ رایگان ۱۴۰۶
          </Link>
        </div>
      </header>

      <section className="uni-kpis" aria-label="آمار دانشگاهی کنکور ارشد کامپیوتر">
        <div className="uni-kpi">
          <span>کدهای رشته‌محل رسمی</span>
          <strong>۶۸۵ کد قابل جست‌وجو</strong>
        </div>
        <div className="uni-kpi">
          <span>ظرفیت کل کشور</span>
          <strong>۶٬۸۹۰ صندلی رسمی</strong>
        </div>
        <div className="uni-kpi">
          <span>کارنامه‌های مبنای رتبه</span>
          <strong>۱٬۹۸۲ کارنامه (۱۴۰۰–۱۴۰۵)</strong>
        </div>
        <div className="uni-kpi">
          <span>پروفایل و مقایسهٔ تحلیلی</span>
          <strong>۲۶ راهنمای اختصاصی دانشگاه</strong>
        </div>
      </section>

      <section className="uni-sec" aria-labelledby="uni-table-title">
        <h2 id="uni-table-title">جدول سریع بازهٔ رتبهٔ قبولی دانشگاه‌های پرمتقاضی ارشد کامپیوتر</h2>
        <p className="uni-sec-lead">
          بازه‌های زیر برآورد تقریبی بر پایهٔ کارنامه‌های ۱۴۰۰ تا ۱۴۰۵ در مجموعهٔ مهندسی کامپیوتر (۱۲۷۷) هستند و بسته به گرایش (هوش مصنوعی، نرم‌افزار، معماری، شبکه، الگوریتم) تغییر می‌کنند.
        </p>
        <div className="uni-table-wrap">
          <table className="uni-table">
            <thead>
              <tr>
                <th scope="col">دانشگاه / گروه دانشگاهی</th>
                <th scope="col">شهر / قطب</th>
                <th scope="col">بازهٔ تقریبی رتبهٔ روزانه</th>
                <th scope="col">دوره‌های مکمل</th>
                <th scope="col">راهنمای کامل</th>
              </tr>
            </thead>
            <tbody>
              {TOP_UNIVERSITY_BENCHMARKS.map((row) => (
                <tr key={row.name}>
                  <td><strong>{row.name}</strong></td>
                  <td>{row.city}</td>
                  <td>{row.dayBand}</td>
                  <td>{row.nightOrPardis}</td>
                  <td><Link href={row.href}>مشاهدهٔ تحلیل ←</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="uni-sec" aria-labelledby="uni-compare-title">
        <h2 id="uni-compare-title">مقایسه‌های دو‌به‌دو و انتخاب‌های کلیدی</h2>
        <p className="uni-sec-lead">
          اگر بین دو دانشگاه هم‌تراز یا بین شبانهٔ تهران و روزانهٔ شهرستان مردد هستی، تحلیل‌های مقایسه‌ای زیر را ببین:
        </p>
        <div className="uni-cards">
          {COMPARISON_GUIDES.map((item) => (
            <Link key={item.href} href={item.href} className="uni-card">
              <span className="uni-card-tag">{item.tag}</span>
              <h3>{item.title}</h3>
              <p>{item.summary}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="uni-sec" aria-labelledby="uni-state-title">
        <h2 id="uni-state-title">پروفایل دانشگاه‌های دولتی تهران و مراکز استان</h2>
        <div className="uni-cards">
          {STATE_UNIVERSITY_GUIDES.map((item) => (
            <Link key={item.href} href={item.href} className="uni-card">
              <span className="uni-card-tag">{item.tag}</span>
              <h3>{item.title}</h3>
            </Link>
          ))}
        </div>
      </section>

      <section className="uni-sec" aria-labelledby="uni-other-title">
        <h2 id="uni-other-title">پردیس خودگردان، دانشگاه آزاد، مجازی، غیرانتفاعی و دکتری</h2>
        <div className="uni-cards">
          {OTHER_TRACK_GUIDES.map((item) => (
            <Link key={item.href} href={item.href} className="uni-card">
              <span className="uni-card-tag">{item.tag}</span>
              <h3>{item.title}</h3>
            </Link>
          ))}
        </div>
      </section>

      <section className="uni-sec uni-faq" aria-labelledby="uni-faq-title">
        <h2 id="uni-faq-title">پرسش‌های پرتکرار دربارهٔ دانشگاه‌های ارشد کامپیوتر ۱۴۰۶</h2>
        {UNI_FAQS.map((item) => (
          <details key={item.question} open={item === UNI_FAQS[0]}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </section>

      <aside className="uni-root-strip">
        برای دیدن نقشهٔ یکپارچهٔ دروس و ضرایب ۱-۲-۴، بانک ۸٬۱۲۳ تست و ابزارهای رایگان، به{" "}
        <Link href="/">مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶</Link> برگرد یا همین الان{" "}
        <Link href="/selection-simulator">شبیه‌ساز انتخاب رشته با رتبه</Link>،{" "}
        <Link href="/gpa-calculator">اثر ۲۰٪ معدل و تراز تقریبی</Link>،{" "}
        <Link href="/study-planner">برنامهٔ مطالعهٔ هفتگی تا ۱۶ اردیبهشت</Link> و{" "}
        <Link href="/products">دوره‌ها و بانک تست (اول رایگان امتحان کن، بعد با حداقل هزینه بخر)</Link> را ببین.
      </aside>

      <CiteDataBox
        url={absoluteUrl("/universities")}
        label="راهنمای دانشگاه‌ها و رتبه‌های قبولی کنکور ارشد کامپیوتر ۱۴۰۶ (kunkurcomputer.ir)"
        datasetRepoUrl="https://github.com/Mrostami97/iran-cs-admissions-1405-open-data"
        zenodoUrl="https://zenodo.org/records/25452641"
        zenodoDoi="10.5281/zenodo.25452641"
        huggingFaceUrl="https://huggingface.co/datasets/error1997/iran-cs-admissions-1405-capacities"
        kaggleUrl="https://www.kaggle.com/datasets/muhammadrostami/iran-cs-1405-capacities-685-and-rank-medians"
      />
    </main>
  );
}
