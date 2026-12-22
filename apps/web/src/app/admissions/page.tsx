import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "../../components/ui";
import { AdmissionsJourney } from "../../components/AdmissionsJourney";
import { StructuredData } from "../../components/StructuredData";
import { absoluteUrl, pageMetadata } from "../../lib/seo";

const decisionGuides = [
  {
    href: "/guides/computer-it-cs-comparison",
    eyebrow: "انتخاب مسیر",
    title: "مقایسهٔ مهندسی کامپیوتر، IT و علوم کامپیوتر",
    description: "تفاوت مواد رسمی ۱۴۰۶، ضرایب و جنس مسئله‌ها در مجموعه‌های ۱۲۷۷، ۱۲۷۶ و ۱۲۰۹.",
  },
  {
    href: "/guides/computer-engineering-master-specializations",
    eyebrow: "شناخت گرایش",
    title: "مقایسهٔ گرایش‌های ارشد مهندسی کامپیوتر",
    description: "چارچوب بررسی هوش، نرم‌افزار، معماری، شبکه و رایانش امن از روی چارت درس و استاد.",
  },
  {
    href: "/guides/information-technology-specializations-careers",
    eyebrow: "شناخت گرایش",
    title: "گرایش‌ها و مسیرهای فناوری اطلاعات (۱۲۷۶)",
    description: "تفکیک لایهٔ فنی (شبکه، داده، امنیت) از لایهٔ سازمانی بر پایهٔ سرفصل رسمی.",
  },
  {
    href: "/guides/computer-science-specializations-research",
    eyebrow: "شناخت گرایش",
    title: "گرایش‌ها و مسیر پژوهشی علوم کامپیوتر (۱۲۰۹)",
    description: "شاخه‌های نظری، الگوریتمی و محاسباتی و مقایسهٔ دو کد ضریب ۱۴۰۶.",
  },
  {
    href: "/guides/how-to-read-master-scorecard",
    eyebrow: "کارنامه",
    title: "راهنمای خواندن کارنامهٔ کنکور ارشد کامپیوتر",
    description: "تفکیک درصد خام، نمرهٔ کل، اثر معدل، رتبهٔ سهمیه و مجاز بودن بدون سوءتعبیر.",
  },
  {
    href: "/guides/percent-rank-scenarios",
    eyebrow: "تحلیل رتبه",
    title: "سناریوهای درصد و رتبه بدون دقت کاذب",
    description: "چرا تحلیل بازه‌ای (محافظه‌کارانه، میانه، خوش‌بینانه) بر پیش‌بینی تک‌عددی برتری دارد.",
  },
  {
    href: "/guides/compare-computer-universities",
    eyebrow: "مقایسه دانشگاه",
    title: "مقایسهٔ دانشگاه‌های کامپیوتر با معیار مستند",
    description: "ماتریس شخصی برای مقایسهٔ چارت، استادان فعال، دروس ارائه‌شده، شهر و هزینه.",
  },
  {
    href: "/guides/master-field-selection-guide",
    eyebrow: "انتخاب رشته",
    title: "اصول انتخاب‌رشتهٔ ارشد کامپیوتر و خطاهای رایج",
    description: "تبدیل کارنامه و ترجیح شخصی به ترتیب انتخاب با تفکیک علاقه از ریسک قبولی.",
  },
  {
    href: "/guides/master-exam-disqualification-1406",
    eyebrow: "قوانین آزمون",
    title: "محرومیت کنکور ارشد ۱۴۰۶ و دوره‌های بی‌محرومیت",
    description: "کدام قبولی‌ها محرومیت یک‌ساله دارند و تفاوت روزانه با شبانه، پردیس، مجازی و آزاد چیست.",
  },
  {
    href: "/guides/master-floating-majors-1406",
    eyebrow: "دو کد رشته",
    title: "رشته شناور ارشد کامپیوتر ۱۴۰۶ (۱۲۷۷ و ۱۲۷۶)",
    description: "ترکیب‌های مجاز ثبت‌نام هم‌زمان در ۱۴۰۶ و هم‌پوشانی دروس مهندسی کامپیوتر با فناوری اطلاعات.",
  },
  {
    href: "/guides/master-computer-azad-university",
    eyebrow: "دانشگاه آزاد",
    title: "رتبه و تراز قبولی ارشد کامپیوتر دانشگاه آزاد ۱۴۰۶",
    description: "دسته‌بندی سطح رقابت واحدهای علوم‌تحقیقات، تهران‌مرکز، جنوب، قزوین، نجف‌آباد و مقایسه با شبانه.",
  },
  {
    href: "/guides/master-computer-payam-noor-nonprofit-virtual",
    eyebrow: "مسیرهای پذیرش",
    title: "مقایسهٔ ارشد کامپیوتر پیام‌نور، غیرانتفاعی و مجازی",
    description: "ظرفیت رسمی ۶۸۵ رشته‌محل سنجش در دوره‌های مجازی دولتی، غیرانتفاعی و پیام‌نور و اعتبار مدرک.",
  },
  {
    href: "/guides/master-computer-provincial-state-universities",
    eyebrow: "دانشگاه‌های دولتی",
    title: "ظرفیت و قبولی ۱۶ دانشگاه دولتی استان‌ها در ارشد کامپیوتر",
    description: "آمار رسمی ظرفیت و گرایش‌های گیلان، مازندران، نوشیروانی بابل، سمنان، یزد، چمران، باهنر، قزوین و شاهد.",
  },
  {
    href: "/guides/master-computer-quota-25-percent",
    eyebrow: "سهمیه‌ها",
    title: "سهمیه ۲۵ درصد و ۵ درصد ایثارگران ارشد کامپیوتر",
    description: "قانون حد نصاب ۷۰ درصد نمرهٔ آخرین فرد آزاد، ترتیب گزینش ظرفیت‌ها و نکات انتخاب رشته.",
  },
  {
    href: "/phd",
    eyebrow: "دکتری ۱۴۰۶",
    title: "مرجع انتخاب مسیر، ضرایب و محاسبه‌گر دکتری کامپیوتر ۱۴۰۶",
    description: "جدول رسمی ۲۳۵۴، ۲۳۵۸ و ۲۲۴۷، شبیه‌ساز نمرهٔ ۵۰/۵۰ کتبی و مصاحبه، و ۱۷۷ دفترچهٔ رسمی.",
  },
  {
    href: "/guides/phd-computer-universities-and-admission-stages-1406",
    eyebrow: "پذیرش دکتری",
    title: "دانشگاه‌ها، دوره‌ها و مراحل پذیرش دکتری کامپیوتر ۱۴۰۶",
    description: "مقایسهٔ آموزشی-پژوهشی با پژوهش‌محور، دوره‌های روزانه، شبانه، پردیس و آزاد و تقویم انتخاب رشته.",
  },
  {
    href: "/guides/phd-computer-interview-scoring-and-gpa",
    eyebrow: "مصاحبه دکتری",
    title: "جدول امتیازدهی مصاحبه دکتری و شانس قبولی با معدل متوسط",
    description: "تفکیک سهم ۵۰٪ آزمون کتبی، ۲۰٪ سوابق و ۳۰٪ مصاحبهٔ علمی و راهکار جبران معدل یا دانشگاه معمولی.",
  },
  {
    href: "/guides/master-computer-azad-science-and-research",
    eyebrow: "آزاد علوم و تحقیقات",
    title: "ارشد کامپیوتر دانشگاه آزاد علوم و تحقیقات تهران ۱۴۰۶",
    description: "گرایش‌ها، سطح رقابت، مقایسه با نوبت دوم دولتی و راهنمای انتخاب رشته در سامانهٔ آزاد.",
  },
  {
    href: "/guides/master-computer-pardis-sharif-tehran-amirkabir",
    eyebrow: "پردیس خودگردان",
    title: "پردیس خودگردان و کیش تهران، امیرکبیر و شریف ۱۴۰۶",
    description: "ظرفیت رسمی ۵۳ نفر پردیس البرز تهران، ۴۰ مجازی کیش امیرکبیر و ۱۱ روزانهٔ فارابی قم.",
  },
  {
    href: "/guides/master-computer-period-types-comparison-1406",
    eyebrow: "مقایسهٔ ۶ دوره",
    title: "تفاوت روزانه، شبانه، پردیس، آزاد، پیام‌نور و غیرانتفاعی",
    description: "جدول واقعی ۶٬۸۹۰ ظرفیت رسمی، شهریه، خوابگاه، قانون محرومیت و اعتبار مدرک برای اپلای.",
  },
  {
    href: "/guides/master-computer-top-nonprofit-universities-1406",
    eyebrow: "غیرانتفاعی برتر",
    title: "بهترین دانشگاه‌های غیرانتفاعی ارشد کامپیوتر (۲٬۹۶۹ ظرفیت)",
    description: "جدول کد و ظرفیت علم و فرهنگ، خاتم، سجاد، امام رضا، مهرالبرز و مجازی ایرانیان.",
  },
  {
    href: "/selection-simulator",
    eyebrow: "ابزار شبیه‌ساز",
    title: "شبیه‌ساز انتخاب رشته ارشد کامپیوتر ۱۴۰۶ (خوش‌بینانه، منطقی، مطمئن)",
    description: "رتبه‌ات را وارد کن و بر پایهٔ ۲۸ رشته‌محل دارای کارنامهٔ واقعی و ۶۸۵ کد رسمی، فهرست انتخاب‌رشته بچین.",
  },
  {
    href: "/guides/master-computer-rank-needed-for-sharif-tehran-amirkabir-1406",
    eyebrow: "جدول رتبه‌های تراز اول",
    title: "با چه رتبه‌ای شریف، تهران و امیرکبیر قبول می‌شویم؟ (جدول گرایش‌ها)",
    description: "میانه و بازهٔ چارکی ۱۵ رشته‌محل برتر شریف، تهران و امیرکبیر به تفکیک هوش، نرم‌افزار، معماری و امنیت.",
  },
  {
    href: "/universities",
    eyebrow: "دایرکتوری دانشگاه‌ها",
    title: "دانشگاه‌های کنکور ارشد کامپیوتر ۱۴۰۶؛ رتبه قبولی و ۲۶ مقایسه",
    description: "مقایسهٔ یکپارچهٔ شریف، تهران، امیرکبیر، علم‌وصنعت، بهشتی، قطب‌های استانی، پردیس و آزاد.",
  },
  {
    href: "/gpa-calculator",
    eyebrow: "اثر ۲۰٪ معدل",
    title: "محاسبه‌گر اثر معدل، جبران با تست و تراز تقریبی ۱-۲-۴",
    description: "شبیه‌ساز رایگان تأثیر معدل کارشناسی روی رتبه و مقایسهٔ دو آزمون آزمایشی.",
  },
  {
    href: "/",
    eyebrow: "مرجع اصلی ۱۴۰۶",
    title: "مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶ (ضرایب ۱-۲-۴ و ابزارها)",
    description: "نقشهٔ کامل ۱۱ درس رسمی، بانک ۸٬۱۲۳ تست تشریحی، پوستر A4 و برنامه‌ریز مطالعه.",
  },
] as const;

export const metadata: Metadata = pageMetadata({
  title: "راهنمای انتخاب رشتهٔ کنکور کامپیوتر",
  description: "مسیر شفاف انتخاب رشتهٔ ارشد و دکتری کامپیوتر: تخمین رتبه، بررسی کد رشته‌محل‌ها و ظرفیت دانشگاه‌ها، و مقایسهٔ رتبه‌های قبولی سال‌های گذشته.",
  path: "/admissions",
});

const structured = [
  {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${absoluteUrl("/admissions")}#webpage`,
    name: "راهنمای انتخاب رشتهٔ کنکور کامپیوتر",
    description: "مسیر شفاف انتخاب رشتهٔ ارشد و دکتری کامپیوتر: تخمین رتبه، بررسی کد رشته‌محل‌ها و ظرفیت دانشگاه‌ها، و مقایسهٔ رتبه‌های قبولی سال‌های گذشته.",
    url: absoluteUrl("/admissions"),
    inLanguage: "fa-IR",
    isPartOf: { "@id": absoluteUrl("/#website") },
    mainEntity: {
      "@type": "ItemList",
      name: "مراحل و راهنماهای انتخاب رشتهٔ کنکور کامپیوتر",
      numberOfItems: 4 + decisionGuides.length,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "دیدن کارنامه‌های قبولی", url: absoluteUrl("/report-cards") },
        { "@type": "ListItem", position: 2, name: "تخمین رتبهٔ ارشد مهندسی کامپیوتر", url: absoluteUrl("/rank-calculator/master-computer-engineering") },
        { "@type": "ListItem", position: 3, name: "جست‌وجوی کدها و ظرفیت دانشگاه‌ها", url: absoluteUrl("/programs") },
        { "@type": "ListItem", position: 4, name: "چینش فهرست انتخاب‌ها", url: absoluteUrl("/choices") },
        ...decisionGuides.map((guide, index) => ({
          "@type": "ListItem",
          position: 5 + index,
          name: guide.title,
          url: absoluteUrl(guide.href),
        })),
      ],
    },
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "خانه", item: absoluteUrl("/") },
      { "@type": "ListItem", position: 2, name: "انتخاب رشته", item: absoluteUrl("/admissions") },
    ],
  },
];

export default function AdmissionsHubPage() {
  return (
    <main className="page-container">
      <StructuredData data={structured} />
      <PageHeader eyebrow="آیندهٔ تحصیلی" title="مسیر انتخاب رشته" description="از تخمین رتبه تا مقایسه و اولویت‌بندی دانشگاه‌ها و گرایش‌ها، مسیر تصمیم‌گیری‌ات را مرحله‌به‌مرحله جلو ببر." />
      <div className="surface-card surface-card-muted analysis-note">
        <p><strong>مبنای تصمیم را شفاف نگه می‌داریم:</strong> ابتدا کارنامه‌های واقعی منتشرشده با رضایت داوطلبان را می‌بینی، بعد با تخمین بازه‌ای رتبه، کد رشته‌محل‌های مستند به دفترچهٔ رسمی را بررسی می‌کنی.</p>
        <p>آمار نمونه‌های کوچک نمایش داده نمی‌شود و هیچ درصد یا بازه‌ای تضمین قبولی نیست.</p>
      </div>
      <AdmissionsJourney />
      <section aria-labelledby="decision-guides-title" style={{ marginTop: "2.5rem" }}>
        <div className="section-heading">
          <div>
            <span className="eyebrow">راهنماهای تصمیم‌گیری</span>
            <h2 id="decision-guides-title">از مقایسهٔ رشته و گرایش تا خواندن کارنامه و چیدمان کدها</h2>
            <p>پیش از نهایی کردن فرم انتخاب رشته، این راهنماهای مستند را بر اساس مقطع و مرحلهٔ خودت مرور کن.</p>
          </div>
        </div>
        <div className="content-grid-wide">
          {decisionGuides.map((guide) => (
            <Link className="surface-card admissions-card" href={guide.href} key={guide.href}>
              <span className="eyebrow">{guide.eyebrow}</span>
              <h3>{guide.title}</h3>
              <p>{guide.description}</p>
              <span className="text-link">خواندن راهنما ←</span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
