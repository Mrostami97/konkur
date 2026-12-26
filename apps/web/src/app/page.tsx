import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CourseCard } from "../components/CourseCard";
import { contentTypeLabel, formatPublicDate, publicArticlePath, type PublicArticleRecord } from "../lib/public-content-meta";
import { Icon3D, type Icon3DName } from "../components/Icon3D";
import { Glyph, type GlyphName } from "../components/SubjectIcon";
import { evidenceStats, studentResults } from "../content/evidence";
import { guides, subjects } from "../content/editorial";
import {
  OFFICIAL_APARAT_CHANNEL_URL,
  OFFICIAL_CHANNEL_VIDEOS,
  OFFICIAL_YOUTUBE_CHANNEL_URL,
  aparatEmbedUrl,
  aparatWatchUrl,
  isoDurationFromSeconds,
  youtubeWatchUrl,
} from "../content/channel-videos";
import { findPhase12EditorialPage, phase12EditorialPages } from "../content/phase12";
import { phase33Guides } from "../content/phase33-guides";
import { findPhase35PhdGuide, phase35PhdGuides } from "../content/phase35-phd-guides";
import { phase36Guides } from "../content/phase36-guides";
import { phase37UniversityGuides } from "../content/phase37-university-guides";
import { phase38StrategicGuides } from "../content/phase38-strategic-guides";
import { phase41Guides } from "../content/phase41-textbooks-and-blueprints";
import { phase47Guides } from "../content/phase47-conceptual-and-decisions";
import { phase51Guides } from "../content/phase51-final-gaps";
import { phase52Guides } from "../content/phase52-roi-and-registration";
import { phase54Guides } from "../content/phase54-student-hub";
import { phase55Guides } from "../content/phase55-exam-night-and-labs";
import { phase57Guides } from "../content/phase57-elite-and-career";
import { phase58Guides } from "../content/phase58-postgrad-and-apply";
import { phase80Guides } from "../content/phase80-high-intent-guides";
import { phase81Guides } from "../content/phase81-subject-mastery-guides";
import { phase82Guides } from "../content/phase82-remaining-subjects-guides";
import { phase84Guides } from "../content/phase84-seasonal-and-it-mastery-guides";
import { phase86Guides } from "../content/phase86-advanced-chapters-guides";
import { phase88Guides } from "../content/phase88-msc-life-and-cs1209-guides";
import { PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "../lib/api";
import { canonicalHref, isMergedArticle, withoutMergedGuides } from "../lib/merged-pages";
import { toPersianDigits, formatDuration } from "../lib/format";
import { guidePaths } from "../lib/guide-paths";
import { OWNER_PROFILE_SLUG, absoluteUrl, pageMetadata, personReference, SHARE_IMAGE, SITE_ALTERNATE_NAMES, SITE_NAME } from "../lib/seo";
import { faqSchemaFromPairs } from "../lib/faq-schema";
import { StructuredData } from "../components/StructuredData";
import { SYLLABUS } from "../lib/syllabus";
import { buildCourseCatalog, courseFormat, type CatalogCourse, type CatalogProduct } from "./courses/catalog";
import { HeroSearch, type CompactHeroEntry, type HeroEntry } from "./HeroSearch";
import { SHELVES, shelvesOf } from "./articles/shelves";
import { RecentActivity } from "./RecentActivity";
import { DailyStart } from "./DailyStart";
import { HomeHeroArt } from "./HomeHeroArt";
import { HomeBank } from "./HomeBank";
import { HomePractice } from "./HomePractice";
import { practiceCards, type PublicSample } from "./home-practice";
import "./home.css";
import "./start.css";

// Cached like the article pages: rendered once, served from cache for 5 minutes, and dropped at
// once by /internal/revalidate after an edit or a deploy. Matching HOME_DATA_REVALIDATE minimizes
// cold SSR latency under crawler bursts while retaining instant editorial invalidation.
export const revalidate = 300;

const HOME_PAGE_TITLE = "کنکور ارشد کامپیوتر ۱۴۰۶ | کنکور کامپیوتر (شروع رایگان)";
const HOME_PAGE_DESCRIPTION =
  "اول رایگان استفاده کن (تست، ۱۶ فیلم، تخمین رتبه و ۳۱۰ دفترچه)، بعد با حداقل هزینه دوره و بانک ۸٬۱۲۳ تست را بخر؛ مرجع کامل کنکور ارشد کامپیوتر ۱۴۰۶ و دکتری.";

export const metadata: Metadata = pageMetadata({
  title: HOME_PAGE_TITLE,
  description: HOME_PAGE_DESCRIPTION,
  path: "/",
});

// Home data is invalidated immediately by the public-content tag after an
// editorial or catalogue change. A five-minute data cache keeps repeated home
// renders from re-reading the same public lists while retaining instant edits.
const HOME_DATA_REVALIDATE = 300;

async function safe<T>(path: string): Promise<T | null> {
  try {
    return await apiGetPublic<T>(path, { revalidate: HOME_DATA_REVALIDATE });
  } catch {
    return null;
  }
}

/** The whole path, in the order a candidate walks it. */
const STEPS: { title: string; body: string; href: string; link: string; reference: { href: string; title: string }; icon: Icon3DName }[] = [
  {
    title: "دروس، ضرایب و منابع",
    body: "اول تغییرات امسال را ببین. بعد برای هر درس یک منبع مناسب انتخاب کن.",
    href: "/guides/master-computer-engineering-1406",
    link: "راهنمای کنکور ارشد کامپیوتر ۱۴۰۶",
    reference: { href: "/articles/master-computer-references-1406", title: "کتاب‌های مرجع هر درس" },
    icon: "compass",
  },
  {
    title: "انتخاب درس با توجه به هدفت",
    body: "رتبه‌های قبولی گرایش دلخواهت را مقایسه کن و پیش‌نیازهای هر درس را روی نقشه ببین.",
    href: "/subjects",
    link: "نقشهٔ درس‌ها",
    reference: { href: "/articles/master-computer-admitted-ranks-full-table", title: "جدول رتبهٔ قبولی دانشگاه‌ها" },
    icon: "book",
  },
  {
    title: "تمرین با سؤال‌های سال‌های قبل",
    body: "تست‌های هر فصل را حل کن و درصدهایت را کنار نتایج کنکور قبلی بگذار.",
    href: "/questions/subjects",
    link: "بانک تست فصل‌به‌فصل",
    reference: { href: "/articles/exam-1405-analysis", title: "تحلیل کنکور ارشد ۱۴۰۵" },
    icon: "target",
  },
];

/** Tools and entry points every visitor should know about. */
const TOOLS: HeroEntry[] = [
  { title: "راهنمای جامع کنکور ارشد کامپیوتر ۱۴۰۶ (دروس، ضرایب و منابع)", href: "/guides/master-computer-engineering-1406", kind: "راهنما" },
  { title: "فهرست همهٔ محصولات (جزوهٔ سیستم عامل، دوره‌های ویدیویی و بانک تست)", href: "/products", kind: "محصولات" },
  { title: "شروع کنکور کامپیوتر از صفر", href: "/articles/study-plan-from-zero", kind: "شروع" },
  { title: "بانک سؤال کنکور با پاسخ تشریحی (۸٬۱۰۰+ تست)", href: "/questions/subjects", kind: "ابزار" },
  { title: "فهرست ۱۳۷ مبحث پرتکرار کنکور ارشد و دکتری کامپیوتر ۱۴۰۶", href: "/topics", kind: "مباحث" },
  { title: "بانک سؤالات تألیفی سطح دانشگاه‌های برتر", href: "/questions/authored", kind: "تألیفی" },
  { title: "بانک ۱۲۰ واژهٔ پرتکرار زبان + فلش‌کارت رایگان", href: "/english-vocab", kind: "زبان" },
  { title: "مرجع کنکور دکتری کامپیوتر ۱۴۰۶ (ضرایب، محاسبه‌گر و ۱۷۷ دفترچه)", href: "/phd", kind: "دکتری" },
  { title: "کارنامه کنکور ارشد کامپیوتر ۱۴۰۴ و ۱۴۰۵ (۱٬۹۸۲ کارنامه)", href: "/report-cards", kind: "کارنامه" },
  { title: "جلسه‌های رایگان دوره‌ها در آپارات و یوتیوب", href: "/free-videos", kind: "ویدیو" },
  { title: "تخمین رتبه با ضرایب ارشد ۱۴۰۶", href: "/rank-calculator/master-computer-engineering", kind: "ابزار" },
  { title: "ماشین‌حساب درصد نمرهٔ منفی، هدف تست خالص و زمان‌بندی ۱۴۰۶", href: "/percent-calculator", kind: "ابزار" },
  { title: "برنامه‌ریز هوشمند مطالعه و روزشمار کنکور کامپیوتر ۱۴۰۶", href: "/study-planner", kind: "ابزار" },
  { title: "پوستر یک‌صفحه‌ای A4 نقشهٔ کنکور ارشد کامپیوتر ۱۴۰۶ (دانلود PDF)", href: "/poster-1406", kind: "چاپی" },
  { title: "محاسبه‌گر اثر معدل (۲۰٪) و تراز کنکور ارشد کامپیوتر ۱۴۰۶", href: "/gpa-calculator", kind: "ابزار" },
  { title: "شبیه‌ساز انتخاب رشته و احتمال قبولی ارشد کامپیوتر ۱۴۰۶", href: "/selection-simulator", kind: "ابزار" },
  { title: "سازندهٔ ترکیب درصد و استراتژی حذف درس ارشد کامپیوتر ۱۴۰۶", href: "/subject-planner", kind: "ابزار" },
  { title: "مرجع جامع دانشجویان مهندسی و علوم کامپیوتر (چارت و ابزارها)", href: "/students", kind: "دانشجویی" },
  { title: "چارت درسی تعاملی و گراف پیش‌نیاز کامپیوتر، CS و IT", href: "/curriculum", kind: "دانشجویی" },
  { title: "جعبه ابزار کامپیوتر (تبدیل مبنا، IEEE-754، Subnet، کارنو و Big-O)", href: "/cs-tools", kind: "دانشجویی" },
  { title: "ارزیاب شانس استعداد درخشان ارشد کامپیوتر (بدون کنکور)", href: "/brilliant-talents", kind: "استعداد درخشان" },
  { title: "محاسبه‌گر معدل ترم، معدل کل، مشروطی و حذف اضطراری", href: "/term-gpa", kind: "دانشجویی" },
  { title: "تبدیل معدل ایران (از ۲۰) به GPA 4.0، WES و آلمان", href: "/gpa-convert", kind: "اپلای" },
  { title: "بانک آمار واقعی اپلای کامپیوتر (۱٬۱۳۶ تصمیم، ۵۰ دانشگاه و Cold Email)", href: "/apply", kind: "اپلای" },
  { title: "دانشگاه‌های کنکور ارشد کامپیوتر ۱۴۰۶؛ رتبه قبولی و مقایسه", href: "/universities", kind: "دانشگاه‌ها" },
  { title: "رزرو مشاورهٔ تک‌جلسه‌ای کنکور کامپیوتر", href: "/consultations", kind: "مشاوره" },
  { title: "نتیجهٔ شاگردان کنار سندش", href: "/evidence", kind: "نتایج" },
];

/** The decision tools, each a page of its own. */
const EXAM_TOOLS: { href: string; icon: GlyphName; tone: "teal" | "blue" | "violet" | "amber"; title: string; text: string }[] = [
  { href: "/rank-calculator/master-computer-engineering", icon: "curve", tone: "teal", title: "تخمین رتبهٔ ۱۴۰۶", text: "میانگینت را رایگان با ضرایب ۱۴۰۶ حساب کن و با ۱٬۹۸۲ کارنامهٔ واقعی بسنج." },
  { href: "/report-cards", icon: "trophy", tone: "blue", title: "کارنامه‌های ۱۴۰۴ و ۱۴۰۵", text: "آمار ۱٬۹۸۲ کارنامهٔ واقعی، میانهٔ درصد ۵ بازهٔ رتبه و رتبهٔ قبولی ۲۸ رشته‌محل." },
  { href: "/budget", icon: "list", tone: "violet", title: "بودجه‌بندی ۱۷ ساله", text: "ببین از هر درس در کنکورهای قبل چند تست آمده و وقتت را دقیقاً کجا بگذاری." },
  { href: "/english-vocab", icon: "book", tone: "amber", title: "واژگان و فلش‌کارت زبان", text: "۱۲۰ واژهٔ پرتکرار کنکور کامپیوتر با مرور فاصله‌دار و آزمونک رایگان بدون ثبت‌نام." },
  { href: "/phd", icon: "doc", tone: "teal", title: "مرجع دکتری ۱۴۰۶", text: "محاسبه‌گر ضرایب ۱-۵-۵ بدون استعداد تحصیلی، شمارشگر ۱۶ بهمن و ۱۷۷ دفترچهٔ PDF." },
  { href: "/admissions", icon: "compass", tone: "blue", title: "انتخاب رشته", text: "با رتبه‌ات ببین کدام دانشگاه و گرایش در دسترس است و فهرست انتخاب‌هایت را بچین." },
  { href: "/programs", icon: "building", tone: "violet", title: "۶۸۵ کد رشته‌محل و ظرفیت", text: "جست‌وجوی ظرفیت رسمی ۶٬۸۹۰ صندلی ارشد کامپیوتر، IT و علوم کامپیوتر در کل کشور." },
  { href: "/exams", icon: "pace", tone: "amber", title: "شبیه‌ساز کنکور", text: "دفترچهٔ یک سال را در زمان واقعی بزن و کارنامهٔ مشابه کنکور بگیر." },
  { href: "/study-planner", icon: "calendar", tone: "teal", title: "برنامه‌ریز و روزشمار ۱۴۰۶", text: "روزشمار تا ۱۶ اردیبهشت و تقسیم هوشمند ساعت هفتگی هر ۱۱ درس با خروجی PDF." },
  { href: "/percent-calculator", icon: "bolt", tone: "blue", title: "محاسبهٔ درصد و زمان‌بندی", text: "درصد نمرهٔ منفی ۱/۳، میانگین وزنی ۱-۲-۴ و ۱-۵-۵ و چک‌پوینت زمان جلسه." },
  { href: "/guides/booklets-and-answer-keys", icon: "doc", tone: "violet", title: "دانلود رایگان ۳۱۰ دفترچه", text: "آرشیو PDF دفترچه‌ها و کلیدهای رسمی ارشد و دکتری ۱۳۸۴ تا ۱۴۰۵ + تطبیق ۱۴۰۶." },
  { href: "/articles/exam-1405-analysis", icon: "target", tone: "amber", title: "تحلیل کنکور ارشد ۱۴۰۵", text: "سطح دشواری ۹ درس دفترچهٔ ۱۴۰۵، درصد رتبه‌های برتر و تست‌های کلیدی ۱۴۰۶." },
];

const HOME_1406_PACKAGES: readonly {
  pack: string;
  weight: string;
  share: string;
  subjects: readonly { label: string; href: string }[];
  note: string;
}[] = [
  {
    pack: "زبان عمومی و تخصصی انگلیسی",
    weight: "ضریب ۱",
    share: "۱۴٫۳٪ نمرهٔ کل",
    subjects: [
      { label: "زبان عمومی و تخصصی", href: "/subjects/english" },
      { label: "۱۲۰ واژهٔ پرتکرار + فلش‌کارت", href: "/english-vocab" },
    ],
    note: "تداوم ساختار سال‌های قبل؛ مرور روزانهٔ واژگان و درک مطلب بیشترین بازده را دارد.",
  },
  {
    pack: "بستهٔ ریاضیات (۳ درس)",
    weight: "ضریب ۲",
    share: "۲۸٫۶٪ نمرهٔ کل",
    subjects: [
      { label: "ریاضیات گسسته", href: "/subjects/discrete-math" },
      { label: "آمار و احتمال مهندسی", href: "/subjects/statistics" },
      { label: "جبر خطی (جدید ۱۴۰۶)", href: "/subjects/linear-algebra" },
    ],
    note: "ریاضی عمومی ۱ و ۲ از مجموعهٔ ۱۲۷۷ حذف شده و جبر خطی جایگزین آن شده است.",
  },
  {
    pack: "بستهٔ دروس تخصصی (۷ درس)",
    weight: "ضریب ۴",
    share: "۵۷٫۱٪ نمرهٔ کل",
    subjects: [
      { label: "داده‌ساختارها و الگوریتم‌ها", href: "/subjects/data-structures-algorithms" },
      { label: "سیستم‌های عامل", href: "/subjects/operating-systems" },
      { label: "معماری کامپیوتر", href: "/subjects/computer-architecture" },
      { label: "مدارهای منطقی", href: "/subjects/digital-logic" },
      { label: "نظریهٔ زبان‌ها و ماشین‌ها", href: "/subjects/automata" },
      { label: "هوش مصنوعی", href: "/subjects/artificial-intelligence" },
      { label: "مبانی برنامه‌سازی (جدید ۱۴۰۶)", href: "/subjects/programming-fundamentals" },
    ],
    note: "شبکه، پایگاه داده، سیگنال‌ها و الکترونیک دیجیتال از ۱۲۷۷ حذف شده‌اند (شبکه و دیتابیس در IT کد ۱۲۷۶ باقی است).",
  },
];

const HOME_FAQS = [
  {
    question: "دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶ (کد ۱۲۷۷) چیست؟",
    answer:
      "در کنکور ارشد مهندسی و علم کامپیوتر ۱۴۰۶ همهٔ گرایش‌ها با یک ساختار واحد سنجیده می‌شوند: زبان انگلیسی با ضریب ۱، بستهٔ ریاضیات (گسسته، آمار و احتمال، جبر خطی) با ضریب ۲، و بستهٔ دروس تخصصی (داده‌ساختارها و الگوریتم‌ها، سیستم‌عامل، مدار منطقی، معماری کامپیوتر، نظریهٔ زبان‌ها، هوش مصنوعی و مبانی برنامه‌سازی) با ضریب ۴.",
  },
  {
    question: "تغییرات کنکور ارشد کامپیوتر ۱۴۰۶ نسبت به سال ۱۴۰۵ چیست؟",
    answer:
      "در مجموعهٔ ۱۲۷۷ سال ۱۴۰۶ پنج درس ریاضی عمومی ۱ و ۲، شبکه‌های کامپیوتری، پایگاه داده، سیگنال‌ها و سیستم‌ها و الکترونیک دیجیتال حذف شده‌اند و دو درس جبر خطی (ضریب ۲) و مبانی کامپیوتر و برنامه‌سازی (ضریب ۴) به سرفصل اضافه شده‌اند. همچنین ضرایب همهٔ گرایش‌ها یکپارچه ۱-۲-۴ شده است.",
  },
  {
    question: "تاریخ ثبت‌نام و برگزاری کنکور ارشد کامپیوتر ۱۴۰۶ چه زمانی است؟",
    answer:
      "بر اساس اطلاعیهٔ رسمی سازمان سنجش، ثبت‌نام کنکور ارشد ۱۴۰۶ از ۳۰ آذر تا ۶ دی ۱۴۰۵ انجام می‌شود و آزمون روزهای پنجشنبه و جمعه ۱۶ و ۱۷ اردیبهشت ۱۴۰۶ برگزار خواهد شد. همچنین آزمون دکتری کامپیوتر ۱۴۰۶ روز جمعه ۱۶ بهمن ۱۴۰۵ است.",
  },
  {
    question: "برای قبولی در دانشگاه شریف و تهران در ارشد کامپیوتر چه رتبه و درصدی لازم است؟",
    answer:
      "بر پایهٔ ۱٬۹۸۲ کارنامهٔ واقعی منتشرشده در سایت کنکور کامپیوتر، میانهٔ رتبهٔ قبولی روزانهٔ هوش مصنوعی شریف ۱۵، نرم‌افزار شریف ۳۹ و هوش مصنوعی دانشگاه تهران ۴۲ بوده است؛ رتبه‌های زیر ۵۰ معمولاً میانگین ۵۰ تا ۶۰ درصد در دروس تخصصی هسته‌ای ثبت کرده‌اند.",
  },
  {
    question: "بهترین منابع کنکور ارشد کامپیوتر ۱۴۰۶ کدام‌اند؟",
    answer:
      "بهترین ترکیب برای ۱۴۰۶، انتخاب یک منبع استاندارد برای هر درس (مانند CLRS برای الگوریتم، سیلبرشاتز برای سیستم‌عامل، پترسون و هنسی برای معماری، مانو برای مدار منطقی، روزن برای گسسته، استرنگ برای جبر خطی و دایتل برای C/C++) همراه با حل تست‌های فصل‌به‌فصل کنکور ۱۳۸۹ تا ۱۴۰۵ است.",
  },
  {
    question: "تفاوت مجموعهٔ ۱۲۷۷ (مهندسی کامپیوتر) با ۱۲۷۶ (IT) و ۱۲۰۹ (علوم کامپیوتر) چیست؟",
    answer:
      "در ۱۴۰۶ مجموعهٔ ۱۲۷۷ شامل جبر خطی، مدار، معماری، نظریه و مبانی برنامه‌سازی است اما شبکه و دیتابیس ندارد؛ در مقابل در مجموعهٔ ۱۲۷۶ (فناوری اطلاعات) شبکه و پایگاه داده با ضریب ۴ باقی مانده‌اند. مجموعهٔ ۱۲۰۹ (علوم کامپیوتر) نیز در ۱۴۰۶ به رشتهٔ اصلی تبدیل شده و ضرایب ۲-۳-۴ دارد.",
  },
  {
    question: "تأثیر معدل کارشناسی در کنکور ارشد کامپیوتر ۱۴۰۶ چقدر است و آیا معدل پایین قابل جبران است؟",
    answer:
      "سهم معدل مؤثر همترازشده ۲۰ درصد و سهم آزمون کتبی ۸۰ درصد نمرهٔ کل است. بر پایهٔ مدل آماری کارنامه‌ها، هر ۱ نمره اختلاف معدل تنها با حدود ۳ تا ۴ تست خالص بیشتر در بستهٔ تخصصی (ضریب ۴) کاملاً جبران می‌شود و در /gpa-calculator قابل محاسبه است.",
  },
  {
    question: "دفترچه سؤالات و کلید رسمی کنکور ارشد کامپیوتر سال‌های گذشته را از کجا رایگان دانلود کنیم؟",
    answer:
      "آرشیو کامل ۳۱۰ فایل PDF دفترچهٔ سؤالات و کلیدهای رسمی سازمان سنجش از سال ۱۳۸۴ تا ۱۴۰۵ (ارشد و دکتری مهندسی کامپیوتر، فناوری اطلاعات و علوم کامپیوتر) به‌صورت رایگان و مستقیم در بخش دفترچه و کلید آزمون سایت (/guides/booklets-and-answer-keys) در دسترس است.",
  },
  {
    question: "آیا خدمات سایت کنکور کامپیوتر رایگان است یا نیاز به خرید دارد؟",
    answer:
      "در کنکور کامپیوتر اول کاملاً رایگان استفاده و امتحان می‌کنی: همهٔ ابزارهای ۱۴۰۶ (تخمین رتبه، بودجه‌بندی، برنامه‌ریز، مبدل معدل، چارت درسی، ۳۱۰ دفترچه PDF، ۱۶ فیلم آموزشی و تست‌های نمونه) بدون پرداخت رایگان‌اند. بعد اگر با سبک تدریس و کیفیت پاسخ‌های تشریحی ارتباط گرفتی، می‌توانی بدون اجبار به پکیج‌های سنگین، فقط همان تک‌درس یا بانک تستی را که نیاز داری با حداقل هزینه تهیه کنی.",
  },
] as const;

const HOME_TOC_ITEMS: readonly { id: string; label: string }[] = [
  { id: "hm-changes", label: "دروس و ضرایب ۱-۲-۴" },
  { id: "hm-pdfs", label: "دانلود رایگان PDF ۱۴۰۶" },
  { id: "hm-diff", label: "تغییرات ۱۴۰۶ نسبت به ۱۴۰۵" },
  { id: "hm-specializations", label: "گرایش‌های ارشد کامپیوتر" },
  { id: "hm-ranks", label: "رتبه و درصد ۵ دانشگاه برتر" },
  { id: "hm-references", label: "بهترین منابع ۱۱ درس" },
  { id: "hm-videos", label: "ویدیوهای رایگان ۱۴۰۶" },
  { id: "faq", label: "پرسش‌های پرتکرار" },
];

const HOME_CHANGES_1406_ROWS: readonly [string, string, string, string][] = [
  ["ساختار ضرایب گرایش‌ها", "ضرایب متفاوت برای هر گرایش (۶ زیرگروه جدا)", "یکپارچه‌سازی کامل ۱-۲-۴ برای تمام گرایش‌های ۱۲۷۷", "امکان رقابت هم‌زمان در همهٔ گرایش‌ها با یک ترکیب درصد"],
  ["بستهٔ ریاضیات (ضریب ۲)", "ریاضی عمومی ۱ و ۲ + گسسته + آمار و احتمال", "حذف ریاضی عمومی ۱ و ۲ و افزودن جبر خطی", "کاهش حجم مطالعه و همسویی کامل با هوش مصنوعی"],
  ["بستهٔ تخصصی (ضریب ۴)", "ساختمان داده، الگوریتم، مدار، معماری، سیستم‌عامل، شبکه، دیتابیس، نظریه، هوش، سیگنال، الکترونیک", "حذف شبکه، دیتابیس، سیگنال و الکترونیک؛ افزودن مبانی برنامه‌سازی C/C++", "تمرکز عمیق‌تر روی ۷ درس هسته‌ای با ۵۷٫۱٪ وزن کل"],
  ["مجموعهٔ علوم کامپیوتر (۱۲۰۹)", "مجموعهٔ شناور در کنار مهندسی کامپیوتر", "تبدیل به مجموعهٔ اصلی با ضرایب ۲-۳-۴", "نیازمند انتخاب هوشمند بین ۱۲۷۷ و ۱۲۰۹ هنگام ثبت‌نام"],
  ["مجموعهٔ فناوری اطلاعات (۱۲۷۶)", "شبکه و پایگاه داده با ضریب بالا در کنار گسسته", "حفظ شبکه و پایگاه داده با ضریب ۴ + مبانی برنامه‌سازی", "بهترین انتخاب برای داوطلبان مسلط به شبکه و دیتابیس"],
];

const HOME_SPECIALIZATIONS_ROWS: readonly {
  name: string;
  focus: string;
  career: string;
  href: string;
}[] = [
  {
    name: "هوش مصنوعی و رباتیک",
    focus: "یادگیری ماشین، یادگیری عمیق، پردازش زبان طبیعی (NLP)، بینایی ماشین و علم داده",
    career: "بالاترین تقاضای پژوهش، اپلای دکتری و نقش‌های AI/ML Engineer",
    href: "/guides/computer-engineering-master-specializations",
  },
  {
    name: "مهندسی نرم‌افزار",
    focus: "معماری سیستم‌های مقیاس‌پذیر، سیستم‌های توزیع‌شده، پایگاه داده پیشرفته و مهندسی وب",
    career: "گسترده‌ترین بازار کار Backend، Full-Stack و معمار نرم‌افزار در ایران و خارج",
    href: "/guides/master-computer-careers-and-apply-by-specialization",
  },
  {
    name: "معماری سیستم‌های کامپیوتری",
    focus: "طراحی پردازنده، FPGA/VLSI، سیستم‌های نهفته، حافظه و پردازش موازی GPU",
    career: "بازار تخصصی سخت‌افزار، شتاب‌دهنده‌های هوش مصنوعی و فاند قوی در آمریکا و اروپا",
    href: "/subjects/computer-architecture",
  },
  {
    name: "شبکه‌های کامپیوتری و رایانش امن",
    focus: "امنیت سایبری، رمزنگاری، رایانش ابری، DevSecOps و زیرساخت شبکه‌های بزرگ",
    career: "درآمد بالا در تیم‌های امنیت، کلود، SRE و زیرساخت سازمانی",
    href: "/guides/master-information-technology-1406",
  },
  {
    name: "الگوریتم و محاسبات (علوم کامپیوتر)",
    focus: "الگوریتم‌های پیشرفته، نظریهٔ پیچیدگی، بهینه‌سازی، گراف و رمزنگاری نظری",
    career: "بهترین سکوی پرتاب برای پژوهش عمیق، المپیاد، مصاحبه‌های الگوریتمی و دکتری",
    href: "/guides/master-computer-science-1406",
  },
];

const HOME_UNIVERSITY_RANKS_ROWS: readonly {
  uni: string;
  medianRank: string;
  weightedPct: string;
  specPct: string;
  href: string;
}[] = [
  { uni: "دانشگاه صنعتی شریف (هوش / نرم‌افزار روزانه)", medianRank: "رتبه ۱۵ تا ۴۵", weightedPct: "۵۵٪ تا ۶۲٪", specPct: "۶۰٪ تا ۷۰٪", href: "/articles/master-computer-sharif-admission" },
  { uni: "دانشگاه تهران (هوش / نرم‌افزار / معماری روزانه)", medianRank: "رتبه ۴۰ تا ۱۳۰", weightedPct: "۴۸٪ تا ۵۵٪", specPct: "۵۵٪ تا ۶۴٪", href: "/articles/admitted-ranks-by-university" },
  { uni: "صنعتی امیرکبیر، علم‌وصنعت و شهید بهشتی (روزانه)", medianRank: "رتبه ۸۰ تا ۴۲۰", weightedPct: "۳۸٪ تا ۵۰٪", specPct: "۴۵٪ تا ۵۸٪", href: "/guides/amirkabir-vs-iust-vs-beheshti-computer-master" },
  { uni: "خواجه‌نصیر، تربیت مدرس و خوارزمی (تهران روزانه)", medianRank: "رتبه ۲۲۰ تا ۵۵۰", weightedPct: "۳۵٪ تا ۴۲٪", specPct: "۴۲٪ تا ۵۰٪", href: "/guides/kntu-vs-tarbiat-modares-vs-kharazmi-computer-master" },
  { uni: "قطب‌های استانی (فردوسی، صنعتی اصفهان، شیراز، تبریز)", medianRank: "رتبه ۳۵۰ تا ۷۵۰", weightedPct: "۳۳٪ تا ۳۹٪", specPct: "۴۰٪ تا ۴۸٪", href: "/guides/ferdowsi-vs-iut-vs-shiraz-vs-tabriz-computer-master" },
  { uni: "شبانه تهران، مجازی دولتی و آزاد علوم و تحقیقات", medianRank: "رتبه ۵۰۰ تا ۱٬۸۰۰", weightedPct: "۲۵٪ تا ۳۴٪", specPct: "۳۲٪ تا ۴۲٪", href: "/guides/master-computer-azad-science-and-research" },
];

const HOME_REFERENCES_ROWS: readonly {
  subject: string;
  weight: string;
  book: string;
  tip: string;
  href: string;
}[] = [
  { subject: "داده‌ساختارها و الگوریتم‌ها", weight: "تخصصی ×۴", book: "کورمن (CLRS) + هوروویتس", tip: "پرتست‌ترین درس کنکور؛ ترکیب درخت، گراف، پیچیدگی و DP", href: "/subjects/data-structures-algorithms" },
  { subject: "سیستم‌های عامل", weight: "تخصصی ×۴", book: "سیلبرشاتز (دایناسور) + استالینگز", tip: "۴ فصل فرآیند، همگام‌سازی، بن‌بست و حافظه ۸۰٪ تست‌هاست", href: "/subjects/operating-systems" },
  { subject: "مدارهای منطقی", weight: "تخصصی ×۴", book: "موریس مانو (طراحی دیجیتال)", tip: "کم‌حجم‌ترین و پربازده‌ترین درس ضریب ۴ برای درصد ۶۰٪+", href: "/subjects/digital-logic" },
  { subject: "معماری کامپیوتر", weight: "تخصصی ×۴", book: "پترسون و هنسی + موریس مانو", tip: "کش، پایپ‌لاین، محاسبات و حافظهٔ مجازی بسیار قاعده‌مندند", href: "/subjects/computer-architecture" },
  { subject: "مبانی برنامه‌سازی (جدید ۱۴۰۶)", weight: "تخصصی ×۴", book: "دایتل و دایتل (C/C++)", tip: "ردیابی اشاره‌گر، آرایه، بازگشت و حافظه؛ سریع‌ترین درصد ضریب ۴", href: "/subjects/programming-fundamentals" },
  { subject: "نظریهٔ زبان‌ها و ماشین‌ها", weight: "تخصصی ×۴", book: "پیتر لینز + هاپکرافت", tip: "تمرکز روی DFA/NFA، لم تزریق، CFG و تصمیم‌پذیری تورینگ", href: "/subjects/automata" },
  { subject: "هوش مصنوعی", weight: "تخصصی ×۴", book: "راسل و نورویگ", tip: "جست‌وجوی آگاهانه، آلفابتا، CSP و منطق مرتبه اول پربازده‌ترین‌اند", href: "/subjects/artificial-intelligence" },
  { subject: "ریاضیات گسسته", weight: "ریاضی ×۲", book: "کنت روزن", tip: "گراف، ترکیبیات و رابطه‌ها هم‌افزایی مستقیم با الگوریتم دارد", href: "/subjects/discrete-math" },
  { subject: "جبر خطی (جدید ۱۴۰۶)", weight: "ریاضی ×۲", book: "گیلبرت استرنگ / هافمن", tip: "ماتریس، دترمینان، مقادیر ویژه و کمترین مربعات (حجم مطالعه کم)", href: "/subjects/linear-algebra" },
  { subject: "آمار و احتمال مهندسی", weight: "ریاضی ×۲", book: "شلدون راس", tip: "احتمال شرطی، بیز، توزیع‌های پرتکرار و امید ریاضی", href: "/subjects/statistics" },
  { subject: "زبان عمومی و تخصصی انگلیسی", weight: "زبان ×۱", book: "واژگان تخصصی کامپیوتر + کلوزتست", tip: "مرور روزانهٔ ۱۵ دقیقه‌ای ۱۲۰ واژهٔ پرتکرار با فلش‌کارت رایگان", href: "/english-vocab" },
];

const HOME_QUICK_WIN_CLUSTERS: readonly { href: string; label: string; tag: string }[] = [
  { href: "/budget", label: "بودجه‌بندی کنکور ارشد کامپیوتر (۱۷ ساله)", tag: "پربازدید" },
  { href: "/topics", label: "۱۳۷ مبحث پرتکرار کنکور ارشد کامپیوتر و آمار تست هر مبحث", tag: "مبحث‌به‌مبحث" },
  { href: "/guides/booklets-and-answer-keys", label: "دانلود دفترچه سؤالات کنکور ارشد کامپیوتر (۳۱۰ PDF)", tag: "رایگان" },
  { href: "/guides/master-computer-engineering-subjects-1406", label: "دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶ (کد ۱۲۷۷)", tag: "۱-۲-۴" },
  { href: "/report-cards", label: "کارنامه کنکور ارشد کامپیوتر ۱۴۰۴ و ۱۴۰۵ (۱٬۹۸۲ کارنامه)", tag: "دادهٔ واقعی" },
  { href: "/guides/master-computer-science-1406", label: "کنکور ارشد علوم کامپیوتر ۱۴۰۶ (کد ۱۲۰۹)", tag: "اصلی‌شده" },
  { href: "/guides/master-information-technology-1406", label: "کنکور ارشد فناوری اطلاعات ۱۴۰۶ (کد ۱۲۷۶)", tag: "IT" },
  { href: "/articles/master-computer-references-1406", label: "بهترین منابع کنکور ارشد کامپیوتر ۱۴۰۶", tag: "کتاب و جزوه" },
  { href: "/guides/computer-engineering-master-specializations", label: "گرایش‌های ارشد مهندسی کامپیوتر و مقایسهٔ آن‌ها", tag: "انتخاب گرایش" },
  { href: "/guides/registration-calendar-1406", label: "ثبت‌نام و تقویم رسمی کنکور ارشد کامپیوتر ۱۴۰۶", tag: "سنجش" },
  { href: "/guides/master-computer-1406-registration-checklist-and-mistakes", label: "چک‌لیست ثبت‌نام و اشتباهات رایج دفترچه ۱۴۰۶", tag: "جدید" },
  { href: "/guides/which-subjects-to-skip-in-master-computer-1406", label: "کدام درس‌ها را در کنکور ارشد ۱۴۰۶ حذف کنیم؟", tag: "استراتژی" },
  { href: "/guides/master-computer-rank-needed-for-sharif-tehran-amirkabir-1406", label: "رتبه لازم برای شریف، تهران و امیرکبیر ۱۴۰۶", tag: "هدف‌گذاری" },
  { href: "/guides/twelve-month-study-plan", label: "برنامهٔ مطالعهٔ ۱۲ ماهه تا اردیبهشت ۱۴۰۶", tag: "برنامه‌ریزی" },
  { href: "/guides/six-month-study-plan", label: "برنامهٔ ۶ ماههٔ فشرده ارشد کامپیوتر", tag: "برنامه‌ریزی" },
  { href: "/guides/three-month-study-plan", label: "برنامهٔ ۹۰ روزه و جمع‌بندی ارشد کامپیوتر", tag: "جمع‌بندی" },
  { href: "/guides/working-candidate-study-plan", label: "برنامهٔ کنکور ارشد برای داوطلبان شاغل", tag: "شاغلین" },
  { href: "/consultations", label: "مشاورهٔ تخصصی کنکور ارشد کامپیوتر (تک‌جلسه‌ای)", tag: "مشاوره" },
  { href: "/students", label: "مرجع دانشجویان کامپیوتر (چارت، معدل ترم و ابزار فنی)", tag: "دانشجویی" },
  { href: "/apply", label: "پایگاه ۱٬۱۳۶ دادهٔ واقعی اپلای کامپیوتر (۵۰ دانشگاه)", tag: "اپلای" },
  { href: "/evidence#bahmani-michigan-tech", label: "شواهد واقعی، ویس PhD میشیگان‌تک و همایش اپلای", tag: "سند واقعی" },
  { href: "/products", label: "محصولات (اول رایگان امتحان کن، بعد حداقل هزینه)", tag: "شروع رایگان" },
  { href: "/questions/subjects/programming-fundamentals", label: "بانک تست رایگان مبانی برنامه‌سازی ۱۴۰۶ (ضریب ۴)", tag: "درس جدید" },
  { href: "/questions/subjects/linear-algebra", label: "بانک تست رایگان جبر خطی ۱۴۰۶ (ضریب ۲ ریاضی)", tag: "درس جدید" },
];

const HOME_FEATURED_VIDEO_IDS = new Set([
  "automata-prereq-math",
  "automata-languages",
  "automata-pumping-lemma",
  "automata-turing-machine",
  "automata-test-session-1",
  "dsa-course-intro",
]);

/** GET /questions/counts: questions and worked solutions per subject. */
interface BankCounts { samples?: number; subjects: Record<string, number>; solved?: Record<string, number> }

/** Official 1406 guides shown until enough published articles exist; a
 * published article always comes first. */
const ESSENTIAL_GUIDES = ["start-from-zero", "registration-calendar-1406", "master-exam-changes-1406"];

const toLatin = (value: string) => value.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));

/**
 * The latest master's results (every named 1405 master's scorecard), then the
 * two best ranks of earlier years, then the class figure. Each rank carries
 * its year and student, as on the evidence page.
 */
const proof = (() => {
  const named = studentResults.filter((row) => row.student && row.hero && row.category === "کارنامه");
  const latest = named.filter((row) => row.year === "۱۴۰۵" && row.hero!.label.includes("ارشد"));
  const earlier = named
    .filter((row) => !latest.includes(row))
    .sort((a, b) => Number(toLatin(a.hero!.value)) - Number(toLatin(b.hero!.value)));
  const best = earlier.filter((row, index) => earlier.findIndex((other) => other.hero!.value === row.hero!.value) === index).slice(0, 2);
  const figures = [...latest, ...best].map((row) => ({
    value: `رتبهٔ ${row.hero!.value}`,
    // The figure already says «رتبهٔ», so the label starts at what the rank is in.
    label: `کنکور ${row.year} · ${row.hero!.label.replace(/^رتبهٔ\s*/, "")} · ${row.student}`,
  }));
  const alignment = evidenceStats.find((stat) => stat.value.includes("از ۱۲"));
  if (alignment) figures.push({ value: alignment.value, label: alignment.label });
  return figures;
})();

interface Reading {
  href: string;
  kind: string;
  title: string;
  summary: string;
  date: string | null;
}

export default async function HomePage() {
  const [published, courses, products, bank, samples] = await Promise.all([
    safe<Pick<PublicArticleRecord, "slug" | "title" | "summary" | "contentType" | "taxonomyTags" | "publishedAt">[]>("/articles?view=home"),
    safe<CatalogCourse[]>("/courses"),
    safe<CatalogProduct[]>("/products"),
    safe<BankCounts>("/questions/counts"),
    safe<PublicSample[]>("/questions/samples?subjectCode=artificial-intelligence&limit=12"),
  ]);
  const cards = practiceCards(samples);

  // The bank, counted: only subjects that have a chapter tree and questions.
  const bankSubjects = subjects
    .filter((subject) => SYLLABUS[subject.slug] && (bank?.subjects[subject.slug] ?? 0) > 0)
    .map((subject) => ({ slug: subject.slug, title: subject.title, count: bank!.subjects[subject.slug] }))
    .sort((a, b) => b.count - a.count);
  const bankTotal = bankSubjects.reduce((sum, subject) => sum + subject.count, 0);
  const bankSolved = bankSubjects.reduce((sum, subject) => sum + (bank?.solved?.[subject.slug] ?? 0), 0);

  const fromPublished: Reading[] = (published ?? [])
    .filter((article) => article.contentType !== "GUIDE" && !isMergedArticle(article.slug))
    .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""))
    .map((article) => ({
      href: publicArticlePath(article),
      kind: SHELVES.find((shelf) => shelf.key === shelvesOf(article.taxonomyTags)[0])?.label ?? contentTypeLabel(article.contentType),
      title: article.title,
      summary: article.summary,
      date: article.publishedAt ? formatPublicDate(article.publishedAt) : null,
    }));
  const fromGuides: Reading[] = ESSENTIAL_GUIDES.flatMap((slug) => {
    const page = findPhase12EditorialPage(slug);
    return page ? [{ href: canonicalHref(`/guides/${slug}`), kind: page.category, title: page.title, summary: page.description, date: null }] : [];
  });
  const available = new Set(fromPublished.map((item) => item.href));
  const seen = new Set<string>();
  const reading = [...fromPublished, ...fromGuides].filter((row) => !seen.has(row.href) && seen.add(row.href)).slice(0, 3);

  // Lesson courses first: they are where a newcomer starts.
  const catalog = courses
    ? buildCourseCatalog(courses, products ?? [], products === null).sort(
        (a, b) => Number(courseFormat(a.course) === "حل تست") - Number(courseFormat(b.course) === "حل تست"),
      )
    : [];

  // The search box answers from these pages as the student types.
  const publishedGuides = withoutMergedGuides((published ?? []).filter((item) => item.contentType === "GUIDE"));
  const publishedGuideSlugs = new Set(publishedGuides.map((guide) => guide.slug));
  const doctoralLinks = guidePaths.find((path) => path.id === "phd")!.links
    .filter(([slug]) => publishedGuideSlugs.has(slug) || Boolean(findPhase35PhdGuide(slug)));
  const guideList = [...publishedGuides, ...withoutMergedGuides([...phase12EditorialPages, ...phase33Guides, ...phase35PhdGuides, ...phase36Guides, ...phase37UniversityGuides, ...phase38StrategicGuides, ...phase41Guides, ...phase47Guides, ...phase51Guides, ...phase52Guides, ...phase54Guides, ...phase55Guides, ...phase57Guides, ...phase58Guides, ...phase80Guides, ...phase81Guides, ...phase82Guides, ...phase84Guides, ...phase86Guides, ...phase88Guides, ...guides])];
  const guideEntries: HeroEntry[] = guideList.map((page) => ({
    title: page.title,
    href: `/guides/${page.slug}`,
    kind: "راهنما",
  }));
  // Keep initial SSR RSC flight payload lean: pass newest 35 articles plus all static guides &
  // tools as compact tuples, while HeroSearch merges site-nav destinations on the client and
  // lazily loads older DB articles on first focus.
  const articleEntries: HeroEntry[] = fromPublished.slice(0, 35).map((row) => ({ title: row.title, href: row.href, kind: row.kind }));
  const subjectEntries: HeroEntry[] = subjects.map((subject) => ({ title: subject.title, href: `/subjects/${subject.slug}`, kind: "درس" }));
  const unique = (list: HeroEntry[]) => {
    const hrefs = new Set<string>();
    return list.filter((entry) => !hrefs.has(entry.href) && hrefs.add(entry.href));
  };
  const courseEntries = catalog.map(({ course, href }) => ({
    title: course.title, href, kind: "دوره", keywords: `دوره ${course.subject?.title ?? ""} ${courseFormat(course)}`,
  }));
  const compactSearchEntries: CompactHeroEntry[] = unique([
    ...TOOLS,
    ...subjectEntries,
    ...guideEntries,
    ...articleEntries,
  ]).map((entry) => [entry.title, entry.href, entry.kind]);

  const featuredVideos = OFFICIAL_CHANNEL_VIDEOS.filter((v) => HOME_FEATURED_VIDEO_IDS.has(v.id));
  const homeVideoObjects = featuredVideos.map((video) => {
    const watchUrl = aparatWatchUrl(video.aparatUid);
    const thumbnailUrl = video.youtubeId
      ? `https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`
      : absoluteUrl(SHARE_IMAGE.url);
    return {
      "@context": "https://schema.org",
      "@type": "VideoObject",
      "@id": `${absoluteUrl("/")}#video-${video.id}`,
      name: video.title,
      description: video.description,
      thumbnailUrl: [thumbnailUrl],
      uploadDate: video.uploadDate,
      duration: isoDurationFromSeconds(video.durationSeconds),
      contentUrl: watchUrl,
      embedUrl: aparatEmbedUrl(video.aparatUid),
      inLanguage: "fa-IR",
      isAccessibleForFree: true,
      author: personReference({ slug: OWNER_PROFILE_SLUG, displayName: "محمد رستمی" }),
      publisher: { "@id": absoluteUrl("/#organization") },
    };
  });

  const homeFaqSchema = faqSchemaFromPairs([...HOME_FAQS], absoluteUrl("/"));
  const homeStructured: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": absoluteUrl("/#website"),
      name: SITE_NAME,
      alternateName: [...SITE_ALTERNATE_NAMES],
      url: absoluteUrl("/"),
      inLanguage: "fa-IR",
      publisher: { "@id": absoluteUrl("/#organization") },
      potentialAction: {
        "@type": "SearchAction",
        target: `${absoluteUrl("/search")}?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${absoluteUrl("/")}#webpage`,
      url: absoluteUrl("/"),
      name: HOME_PAGE_TITLE,
      description: HOME_PAGE_DESCRIPTION,
      inLanguage: "fa-IR",
      dateModified: "2026-12-25",
      isPartOf: { "@id": absoluteUrl("/#website") },
      about: { "@id": absoluteUrl("/#organization") },
      mainEntity: { "@id": `${absoluteUrl("/")}#tools` },
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: absoluteUrl(SHARE_IMAGE.url),
        width: SHARE_IMAGE.width,
        height: SHARE_IMAGE.height,
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "ItemList",
      "@id": `${absoluteUrl("/")}#tools`,
      name: "ابزارهای رایگان کنکور ارشد و دکتری کامپیوتر ۱۴۰۶",
      numberOfItems: EXAM_TOOLS.length,
      itemListElement: EXAM_TOOLS.map((tool, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: tool.title,
        url: absoluteUrl(tool.href),
      })),
    },
    ...homeVideoObjects,
    ...(homeFaqSchema ? [homeFaqSchema] : []),
  ];

  return (
    <main className="h">
      <StructuredData data={homeStructured} />

      {/* What the site is for, a search box, and the two ways in. */}
      <section className="hx-hero">
        <div className="hx-sky" aria-hidden="true">
          <svg viewBox="0 0 1440 620" preserveAspectRatio="xMidYMid slice">
            <defs>
              <linearGradient id="hx-aurora" x1="0" x2="1" y1="0" y2="0">
                <stop stopColor="#15e5c4" />
                <stop offset=".48" stopColor="#5391ff" />
                <stop offset="1" stopColor="#9574ff" />
              </linearGradient>
            </defs>
            <g stroke="url(#hx-aurora)" fill="none" strokeWidth="1">
              {Array.from({ length: 17 }, (_, i) => <path key={i} d={`M-20 ${290 + i * 18} C280 ${-320 + i * 10} 440 ${460 + i * 12} 735 ${485 + i * 10} S1110 ${380 + i * 20} 1490 ${620 - i * 5}`} />)}
            </g>
          </svg>
        </div>
        <div className="h-wrap hx-hero-inner">
          <div className="hx-hero-text">
            <p className="hx-pill">
              <span className="hx-pill-dot" aria-hidden="true" />
              از اینجا تا شریف
            </p>
            <h1>
              کنکور ارشد کامپیوتر{" "}
              <br />
              <span className="hx-h1-accent">و دکتری کامپیوتر <span className="hx-sharif">۱۴۰۶<svg aria-hidden="true" viewBox="0 0 138 14" preserveAspectRatio="none">
                <path d="M3 10 Q51 -3 135 6 Q66 4 3 13Z" fill="currentColor" />
              </svg></span></span>
            </h1>
            <div className="hx-mentor">
              <Link href="/about" prefetch={false} className="hx-profile">
                <span className="hx-portrait">
                  <Image src="/brand/mohammad-rostami-avatar.webp" width={72} height={72} alt="محمد رستمی، مدرس کنکور ارشد کامپیوتر" unoptimized priority />
                </span>
                <span><strong>محمد رستمی</strong><small>دانش‌آموختهٔ ارشد دانشگاه صنعتی شریف</small></span>
              </Link>
              <Link href="/evidence" className="hx-outcomes" prefetch={false}>نتایج شاگردانم <Glyph name="arrowLeft" /></Link>
            </div>
            <p className="hx-lede">
              در <strong>کنکور کامپیوتر</strong> اول کاملاً <strong>رایگان</strong> استفاده و امتحان کن (تست، ۱۶ فیلم، تخمین رتبه و ۳۱۰ دفترچه)، بعد اگر راضی بودی فقط همان درسی را که نیاز داری با <strong>حداقل هزینه</strong> تهیه کن.
            </p>
            <div className="hx-actions">
              <DailyStart />
              <Link href="/products" className="hx-btn hx-btn-ghost"><Glyph name="play" />دوره‌ها و محصولات</Link>
            </div>
            <HeroSearch entries={courseEntries} compactEntries={compactSearchEntries} />
          </div>
          {cards.length > 0 ? <HomePractice cards={cards} /> : <HomeHeroArt priority />}
        </div>
      </section>

      <nav className="h-wrap hx-shortcuts" aria-label="شروع رایگان">
        <Link href="/articles/study-plan-from-zero"><span><Glyph name="compass" /></span>شروع از صفر<Glyph name="arrowLeft" /></Link>
        <Link href="/free-videos"><span><Glyph name="play" /></span>ویدیوی رایگان<Glyph name="arrowLeft" /></Link>
        <Link href="/questions?sample=1"><span><Glyph name="list" /></span>{bank?.samples ? toPersianDigits(bank.samples) + " " : ""}تست رایگان<Glyph name="arrowLeft" /></Link>
        <Link href="/rank-calculator/master-computer-engineering"><span><Glyph name="curve" /></span>تخمین رتبهٔ ۱۴۰۶<Glyph name="arrowLeft" /></Link>
      </nav>

      {/* The courses: the product, right after the promise. */}
      {catalog.length > 0 && (
        <section className="hc-sec" aria-labelledby="hc-courses-title">
          <div className="h-wrap">
            <header className="hx-head">
              <div>
                <p className="hc-eyebrow">اول رایگان امتحان کن · بعد با حداقل هزینه بخر</p>
                <h2 id="hc-courses-title">کدام درس را می‌خواهی اول رایگان شروع کنی؟</h2>
                <p>پیش از هر پرداختی، جلسه‌های نمونهٔ هر دوره و تست‌های رایگان را بدون ثبت‌نام ببین؛ اگر راضی بودی بدون اجبار به پکیج‌های چندمیلیونی، فقط همان درس را با حداقل هزینه تهیه کن.</p>
              </div>
              <Link href="/courses" className="h-link">مقایسهٔ دوره‌ها ←</Link>
            </header>
            <div className="hx-courses">
              {catalog.slice(0, 4).map((item) => (
                <CourseCard item={item} key={item.course.slug} />
              ))}
            </div>
            <RecentActivity />
          </div>
        </section>
      )}

      {/* The bank: the site's own count of konkur questions, by subject. */}
      {bankTotal > 0 && (
        <section className="hc-sec hb-sec" aria-labelledby="hb-title">
          <div className="h-wrap hb">
            <div className="hb-copy">
              <p className="hc-eyebrow">بانک تست</p>
              <h2 id="hb-title">
                <span className="hb-num tnum">{toPersianDigits(bankTotal.toLocaleString("en-US")).replace(/,/g, "٬")}</span> تست کنکور،
                <br />
                به تفکیک درس و فصل
              </h2>
              <p className="hb-lede">سؤال‌های ارشد و دکتری مهندسی کامپیوتر، فناوری اطلاعات و علوم کامپیوتر را بر اساس سرفصل‌های هر درس تمرین کن.</p>
              <ul className="hb-points">
                {bankSolved > 0 && <li><Glyph name="hint" /><span><b className="tnum">{toPersianDigits(bankSolved.toLocaleString("en-US")).replace(/,/g, "٬")}</b> تست با پاسخ تشریحی گام‌به‌گام</span></li>}
                <li><Glyph name="list" /><span>هر درس فصل‌به‌فصل، با سهم هر فصل در کنکورهای اخیر</span></li>
                <li><Glyph name="target" /><span>آزمون زمان‌دار از همان فصل‌هایی که خوانده‌ای</span></li>
              </ul>
              <div className="hx-actions">
                <Link href="/questions/subjects" className="hx-btn hx-btn-primary">ورود به بانک تست</Link>
                <Link href="/questions?sample=1" className="hx-btn hx-btn-ghost">تست‌های رایگان</Link>
              </div>
            </div>
            <HomeBank subjects={bankSubjects} />
          </div>
        </section>
      )}

      {/* The path in three steps, one link each. */}
      <section className={`hc-sec hx-route${cards.length ? " hx-has-map" : ""}`} aria-labelledby="hc-steps-title">
        <div className="h-wrap">
          <header className="hc-head">
            <p className="hc-eyebrow">مسیر کنکور</p>
            <h2 id="hc-steps-title">برای کنکور ارشد کامپیوتر ۱۴۰۶ از کجا شروع کنم؟</h2>
          </header>
          <ol className="hx-steps">
            {STEPS.map((step, index) => (
              <li className="hx-step" key={step.title}>
                <span className="hx-step-top">
                  <span className="hx-step-icon"><Icon3D name={step.icon} size={52} /></span>
                  <span className="hx-step-n" aria-hidden="true">{toPersianDigits(`0${index + 1}`)}</span>
                </span>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
                <div className="hx-step-links">
                  <Link href={step.href} className="hc-step-link">{step.link} ←</Link>
                  {available.has(step.reference.href) && (
                    <Link href={step.reference.href} className="hc-step-link" prefetch={false}>{step.reference.title} ←</Link>
                  )}
                </div>
              </li>
            ))}
          </ol>
          {cards.length > 0 && <HomeHeroArt />}
          {doctoralLinks.length > 0 && (
            <nav className="hx-doctoral" aria-labelledby="hx-doctoral-title">
              <h2 id="hx-doctoral-title">راهنمای کنکور دکتری کامپیوتر ۱۴۰۶</h2>
              <div>
                {doctoralLinks.map(([slug, label]) => (
                  <Link key={slug} href={`/guides/${slug}`} prefetch={false}>
                    {label}<Glyph name="arrowLeft" />
                  </Link>
                ))}
              </div>
            </nav>
          )}
        </div>
      </section>

      {/* Who teaches, and the proof, each figure linked to its source. */}
      <section className="hx-teacher" aria-labelledby="hc-proof-title">
        <div className="h-wrap hx-teacher-inner">
          <div className="hx-teacher-who">
            <div className="hx-teacher-photo">
              <Image src="/brand/mohammad-rostami.png" alt="محمد رستمی" width={160} height={160} />
            </div>
            <p className="hc-eyebrow hx-on-ink">مدرس و نویسندهٔ محتوا</p>
            <h2 id="hc-proof-title">کلاسی که نتیجه‌اش را نشان می‌دهد</h2>
            <p className="hx-teacher-bio">
              <strong>محمد رستمی</strong>؛ کارشناس ارشد نرم‌افزار، گرایش الگوریتم و محاسبات، از دانشگاه صنعتی شریف و چند ترم دستیار آموزشی همان‌جا.
              هر عددی که این‌جا می‌بینی، سندش کنارش منتشر شده است.
            </p>
            <div className="hx-actions">
              <Link href="/evidence" className="hx-btn hx-btn-light">دیدن سند هر عدد</Link>
              <Link href="/about" className="hx-btn hx-btn-ghost-light">دربارهٔ مدرس</Link>
            </div>
          </div>
          <dl className="hx-figures">
            {proof.map((figure) => (
              <div key={figure.value}>
                <dt>{figure.label}</dt>
                <dd>{figure.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* The decision tools, one card each. */}
      <section className="hc-sec" aria-labelledby="ht-title">
        <div className="h-wrap">
          <header className="hc-head">
            <p className="hc-eyebrow">سنجش و انتخاب رشته</p>
            <h2 id="ht-title">قبل از تصمیم، عدد و سند ببین</h2>
          </header>
          <div className="ht-grid">
            {EXAM_TOOLS.map((tool) => (
              <Link href={tool.href} className="ht-card" data-tone={tool.tone} key={tool.href}>
                <span className="ht-icon" aria-hidden="true"><Glyph name={tool.icon} /></span>
                <h3>{tool.title}</h3>
                <p>{tool.text}</p>
                <span className="ht-go">باز کردن ←</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Practical reading; the newest published articles first. */}
      {reading.length > 0 && (
        <section className="hc-sec hc-sec-paper" aria-labelledby="hc-reading-title">
          <div className="h-wrap">
            <header className="hx-head">
              <div>
                <p className="hc-eyebrow">تازه‌ترین مطالب</p>
                <h2 id="hc-reading-title">برای همین امروز</h2>
              </div>
              <Link href="/articles" className="h-link">همهٔ مقاله‌ها ←</Link>
            </header>
            <div className="hx-reading">
              {reading.map((item) => (
                <Link href={item.href} className="hx-read" key={item.href}>
                  <span className="hx-read-kind">{item.kind}</span>
                  <h3>{item.title}</h3>
                  <p>{item.summary}</p>
                  {item.date && <small>{item.date}</small>}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Authoritative 1406 Master's Computer Engineering Pillar + TOC + 5 Tables + PDFs + VideoObject + FAQPage */}
      <section className="hc-sec hm-sec" aria-labelledby="hm-guide-title">
        <div className="h-wrap hm-wrap">
          <header className="hx-head">
            <div>
              <p className="hc-eyebrow">مرجع رسمی ۱۴۰۶ · به‌روزرسانی دی ۱۴۰۵</p>
              <h2 id="hm-guide-title">همه‌چیز دربارهٔ کنکور ارشد کامپیوتر ۱۴۰۶ (دروس، ضرایب ۱-۲-۴، منابع و کارنامه)</h2>
              <p>
                راهنمای یکپارچهٔ مجموعهٔ ۱۲۷۷ (مهندسی و علم کامپیوتر)، مقایسه با فناوری اطلاعات (۱۲۷۶) و علوم کامپیوتر (۱۲۰۹)، همراه با جداول رسمی ۱۴۰۶، دانلود رایگان PDF و آمار ۱٬۹۸۲ کارنامهٔ واقعی.
              </p>
            </div>
            <Link href="/guides/master-computer-engineering-1406" className="h-link">جزئیات کامل مجموعهٔ ۱۲۷۷ ←</Link>
          </header>

          {/* Jump-Link Table of Contents (TOC) */}
          <nav className="hm-toc" id="toc" aria-label="فهرست مطالب کنکور ارشد کامپیوتر ۱۴۰۶">
            <strong>فهرست سریع مطالب این صفحه:</strong>
            <ul>
              {HOME_TOC_ITEMS.map((item, idx) => (
                <li key={item.id}>
                  <a href={`#${item.id}`}>
                    <span>{toPersianDigits(String(idx + 1))}.</span> {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="hm-facts">
            <Link href="/guides/registration-calendar-1406" className="hm-fact">
              <span>ثبت‌نام رسمی سنجش</span>
              <strong>۳۰ آذر تا ۶ دی ۱۴۰۵</strong>
            </Link>
            <Link href="/study-planner" className="hm-fact">
              <span>تاریخ آزمون ارشد ۱۴۰۶</span>
              <strong>۱۶ و ۱۷ اردیبهشت ۱۴۰۶</strong>
            </Link>
            <Link href="/programs" className="hm-fact">
              <span>ظرفیت کل کشور</span>
              <strong>۶٬۸۹۰ صندلی · ۶۸۵ کد</strong>
            </Link>
            <Link href="/report-cards" className="hm-fact">
              <span>دیتای واقعی سایت</span>
              <strong>۱٬۹۸۲ کارنامه + ۳۱۰ PDF</strong>
            </Link>
          </div>

          {/* Direct Free PDF Download Box */}
          <div className="hm-pdf-box" id="hm-pdfs">
            <div className="hm-pdf-copy">
              <span className="hm-pdf-kicker">دانلود رایگان و بدون ثبت‌نام</span>
              <h3>بستهٔ PDF رسمی کنکور ارشد کامپیوتر ۱۴۰۶ (دفترچه، کلید و پوستر ضرایب)</h3>
              <p>
                پوستر یک‌صفحه‌ای A4 جدول ۱۱ درس و ضرایب ۱-۲-۴ را برای میز مطالعه‌ات چاپ کن و آرشیو ۳۱۰ فایل PDF دفترچه و کلید رسمی سنجش (۱۳۸۴ تا ۱۴۰۵) را مستقیم دانلود کن.
              </p>
            </div>
            <div className="hm-pdf-actions">
              <Link href="/poster-1406" className="hm-pdf-btn hm-pdf-primary">
                دانلود پوستر A4 ضرایب ۱۴۰۶ (PDF) ←
              </Link>
              <Link href="/guides/booklets-and-answer-keys" className="hm-pdf-btn">
                آرشیو ۳۱۰ PDF دفترچه و کلید رسمی ←
              </Link>
              <Link href="/budget" className="hm-pdf-btn">
                جدول بودجه‌بندی ۱۷ ساله ←
              </Link>
            </div>
          </div>

          {/* Table 1: Official 11 Subjects & 1-2-4 Coefficients */}
          <div className="hm-block" id="hm-changes">
            <h3>۱. دروس و ضرایب رسمی کنکور ارشد مهندسی کامپیوتر ۱۴۰۶ (کد ۱۲۷۷)</h3>
            <p className="hm-lead">
              در ساختار جدید کنکور ارشد کامپیوتر ۱۴۰۶، تفکیک ضرایب بین گرایش‌ها برداشته شده و تمام داوطلبان مجموعهٔ ۱۲۷۷ در یک چارچوب یکپارچه (زبان ۱، ریاضیات ۲، تخصصی ۴) سنجیده می‌شوند. این تغییر باعث شده تسلط روی ۷ درس بستهٔ تخصصی به‌تنهایی ۵۷٫۱ درصد نمرهٔ آزمون کتبی را بسازد.
            </p>
            <div className="hm-table-wrap">
              <table className="hm-table">
                <caption>جدول رسمی ۱۱ درس و ضرایب کنکور ارشد مهندسی کامپیوتر ۱۴۰۶ (کد ۱۲۷۷)</caption>
                <thead>
                  <tr>
                    <th scope="col">بستهٔ امتحانی</th>
                    <th scope="col">ضریب و وزن</th>
                    <th scope="col">درس‌های رسمی ۱۴۰۶ (لینک سرفصل و تست)</th>
                    <th scope="col">تغییر نسبت به ۱۴۰۵</th>
                  </tr>
                </thead>
                <tbody>
                  {HOME_1406_PACKAGES.map((row) => (
                    <tr key={row.pack}>
                      <th scope="row">{row.pack}</th>
                      <td>
                        <strong>{row.weight}</strong>
                        <small>{row.share}</small>
                      </td>
                      <td>
                        <span className="hm-subject-links">
                          {row.subjects.map((subject) => (
                            <Link key={subject.href} href={subject.href}>{subject.label}</Link>
                          ))}
                        </span>
                      </td>
                      <td>{row.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <figure className="hm-figure">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/infographics/doroos-zarayeb-konkur-arshad-computer-1406.png"
                alt="جدول تصویری دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶ (مجموعه ۱۲۷۷ با ضرایب ۱، ۲ و ۴)"
                width={1200}
                height={675}
                loading="lazy"
                decoding="async"
              />
              <figcaption>
                نقشهٔ یک‌نگاهی دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶ (کد ۱۲۷۷): ۷ درس تخصصی ضریب ۴، ۳ درس ریاضی ضریب ۲، زبان ضریب ۱ و ۵ درس حذف‌شده.
              </figcaption>
            </figure>
          </div>

          {/* Table 2: 1406 vs 1405 Diff */}
          <div className="hm-block" id="hm-diff">
            <h3>۲. مقایسهٔ تغییرات کنکور ارشد کامپیوتر ۱۴۰۶ نسبت به ۱۴۰۵</h3>
            <p className="hm-lead">
              اگر از روی برنامه‌ها یا ویدیوهای سال‌های قبل مطالعه می‌کنی، حتماً این ۵ تغییر ساختاری را اعمال کن تا وقتت روی درس‌های حذف‌شده (مانند ریاضی عمومی یا سیگنال و شبکه در کد ۱۲۷۷) هدر نرود:
            </p>
            <div className="hm-table-wrap">
              <table className="hm-table">
                <caption>جدول تطبیق تغییرات رسمی دفترچهٔ ۱۴۰۶ در برابر کنکور ۱۴۰۵</caption>
                <thead>
                  <tr>
                    <th scope="col">محور تغییر</th>
                    <th scope="col">وضعیت در ۱۴۰۵ و قبل</th>
                    <th scope="col">وضعیت رسمی در ۱۴۰۶</th>
                    <th scope="col">تأثیر عملی روی برنامه‌ریزی تو</th>
                  </tr>
                </thead>
                <tbody>
                  {HOME_CHANGES_1406_ROWS.map(([axis, oldVal, newVal, impact]) => (
                    <tr key={axis}>
                      <th scope="row">{axis}</th>
                      <td>{oldVal}</td>
                      <td><strong>{newVal}</strong></td>
                      <td>{impact}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Table 3: Specializations */}
          <div className="hm-block" id="hm-specializations">
            <h3>۳. گرایش‌های ارشد مهندسی و علوم کامپیوتر و مقایسهٔ بازار کار و اپلای</h3>
            <p className="hm-lead">
              شناخت گرایش هدف قبل از انتخاب رشته به تو کمک می‌کند هم دانشگاه درست را انتخاب کنی و هم در طول ارشد، پایان‌نامه و مهارتت را در مسیر بازار کار یا اپلای دکتری بچینی:
            </p>
            <div className="hm-table-wrap">
              <table className="hm-table">
                <caption>مقایسهٔ ۵ شاخه و گرایش اصلی ارشد کامپیوتر در دانشگاه‌های ایران</caption>
                <thead>
                  <tr>
                    <th scope="col">گرایش ارشد</th>
                    <th scope="col">محور دروس و پژوهش</th>
                    <th scope="col">چشم‌انداز بازار کار و اپلای</th>
                    <th scope="col">راهنمای مرتبط</th>
                  </tr>
                </thead>
                <tbody>
                  {HOME_SPECIALIZATIONS_ROWS.map((row) => (
                    <tr key={row.name}>
                      <th scope="row">{row.name}</th>
                      <td>{row.focus}</td>
                      <td>{row.career}</td>
                      <td><Link href={row.href} className="hm-inline-go">بررسی ←</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Table 4: Admitted Ranks from 1,982 Scorecards */}
          <div className="hm-block" id="hm-ranks">
            <h3>۴. رتبه و درصد قبولی ۵ دانشگاه برتر (بر پایهٔ ۱٬۹۸۲ کارنامهٔ واقعی)</h3>
            <p className="hm-lead">
              اعداد زیر نه تخمین ذهنی، بلکه خلاصهٔ آماری ۱٬۹۸۲ کارنامهٔ واقعی پذیرفته‌شدگان ۱۴۰۴ و ۱۴۰۵ است. برای شبیه‌سازی شخصی با درصد و معدل خودت از{" "}
              <Link href="/rank-calculator/master-computer-engineering">تخمین رتبه ۱۴۰۶</Link> و{" "}
              <Link href="/selection-simulator">شبیه‌ساز انتخاب رشته</Link> استفاده کن:
            </p>
            <div className="hm-table-wrap">
              <table className="hm-table">
                <caption>حدود رتبه و میانگین درصد لازم برای قبولی دانشگاه‌های کلیدی ارشد کامپیوتر</caption>
                <thead>
                  <tr>
                    <th scope="col">دانشگاه و دوره</th>
                    <th scope="col">بازهٔ رتبهٔ قبولی</th>
                    <th scope="col">میانگین وزنی ۱-۲-۴</th>
                    <th scope="col">بستهٔ تخصصی ×۴</th>
                    <th scope="col">تحلیل دانشگاه</th>
                  </tr>
                </thead>
                <tbody>
                  {HOME_UNIVERSITY_RANKS_ROWS.map((row) => (
                    <tr key={row.uni}>
                      <th scope="row">{row.uni}</th>
                      <td><strong>{row.medianRank}</strong></td>
                      <td>{row.weightedPct}</td>
                      <td>{row.specPct}</td>
                      <td><Link href={row.href} className="hm-inline-go">جزئیات ←</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Table 5: Best References + Infographic #2 */}
          <div className="hm-block" id="hm-references">
            <h3>۵. بهترین منابع کنکور ارشد کامپیوتر ۱۴۰۶ (برای تمام ۱۱ درس رسمی)</h3>
            <p className="hm-lead">
              کلید کسب رتبهٔ زیر ۲۰۰ خواندن ۵ کتاب برای هر درس نیست؛ انتخاب یک منبع اصلی استاندارد در کنار حل تست‌های کنکور ۱۳۸۹ تا ۱۴۰۵ و مرور خلاصه‌نکات است. جدول زیر نقشهٔ منابع هر ۱۱ درس را نشان می‌دهد:
            </p>
            <div className="hm-table-wrap">
              <table className="hm-table">
                <caption>جدول بهترین کتاب‌های مرجع و نکات کلیدی ۱۱ درس کنکور ارشد کامپیوتر ۱۴۰۶</caption>
                <thead>
                  <tr>
                    <th scope="col">درس رسمی ۱۴۰۶</th>
                    <th scope="col">بسته و ضریب</th>
                    <th scope="col">منبع مرجع اصلی</th>
                    <th scope="col">نکتهٔ کلیدی مطالعه</th>
                    <th scope="col">سرفصل و تست</th>
                  </tr>
                </thead>
                <tbody>
                  {HOME_REFERENCES_ROWS.map((row) => (
                    <tr key={row.subject}>
                      <th scope="row">{row.subject}</th>
                      <td><strong>{row.weight}</strong></td>
                      <td>{row.book}</td>
                      <td>{row.tip}</td>
                      <td><Link href={row.href} className="hm-inline-go">ورود ←</Link></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <figure className="hm-figure">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/brand/infographics/manabe-konkur-arshad-computer-1406.png"
                alt="اینفوگرافیک بهترین منابع کنکور ارشد کامپیوتر ۱۴۰۶ برای هر ۱۱ درس کد ۱۲۷۷"
                width={1200}
                height={675}
                loading="lazy"
                decoding="async"
              />
              <figcaption>
                خلاصهٔ تصویری بهترین منابع کنکور ارشد کامپیوتر ۱۴۰۶: کتاب‌های مرجع استاندارد برای ۷ درس تخصصی ×۴، ۳ درس ریاضی ×۲ و زبان انگلیسی ×۱.
              </figcaption>
            </figure>
          </div>

          {/* Free Videos Showcase on Homepage (with VideoObject JSON-LD) */}
          <div className="hm-block" id="hm-videos">
            <div className="hm-block-head">
              <div>
                <h3>۶. ویدیوهای آموزشی رایگان کنکور ارشد کامپیوتر ۱۴۰۶</h3>
                <p className="hm-lead">
                  ۶ جلسهٔ منتخب از مجموعهٔ ۱۶ ویدیوی رایگان درس‌نامه و حل تست ۱۴۰۶ با تدریس محمد رستمی (منتشرشده در{" "}
                  <a href={OFFICIAL_APARAT_CHANNEL_URL} target="_blank" rel="noopener noreferrer">کانال رسمی آپارات</a> و{" "}
                  <a href={OFFICIAL_YOUTUBE_CHANNEL_URL} target="_blank" rel="noopener noreferrer">یوتیوب</a>):
                </p>
              </div>
              <Link href="/free-videos" className="h-link">همهٔ ۱۶ ویدیوی رایگان ←</Link>
            </div>
            <div className="hm-videos-grid">
              {featuredVideos.map((video) => (
                <article key={video.id} className="hm-video-card">
                  <div className="hm-video-meta">
                    <span className="hm-video-dur">{formatDuration(Math.round(video.durationSeconds / 60))}</span>
                    <span className="hm-video-free">رایگان ۱۴۰۶</span>
                  </div>
                  <h4>{video.title}</h4>
                  <p>{video.description}</p>
                  <div className="hm-video-links">
                    <a href={aparatWatchUrl(video.aparatUid)} target="_blank" rel="noopener noreferrer">تماشا در آپارات ←</a>
                    {video.youtubeId && (
                      <a href={youtubeWatchUrl(video.youtubeId)} target="_blank" rel="noopener noreferrer">یوتیوب</a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Quick-Win Cluster Links Directory (~90+ unique internal links on /) */}
          <nav className="hm-clusters" id="hm-clusters" aria-label="صفحات تخصصی و خوشه‌های کلیدی کنکور ارشد کامپیوتر ۱۴۰۶">
            <h3>مسیرهای تخصصی، برنامه‌ریزی و ابزارهای مکمل ۱۴۰۶</h3>
            <div className="hm-cluster-grid">
              {HOME_QUICK_WIN_CLUSTERS.map((item) => (
                <Link key={item.href} href={item.href} className="hm-cluster-pill">
                  <span>{item.label}</span>
                  <small>{item.tag}</small>
                </Link>
              ))}
            </div>
          </nav>

          <p className="hm-cross-note">
            داوطلب مجموعه‌های هم‌خانواده هستی؟ جدول ضرایب{" "}
            <Link href="/guides/master-information-technology-1406">ارشد فناوری اطلاعات (کد ۱۲۷۶)</Link>،{" "}
            <Link href="/guides/master-computer-science-1406">ارشد علوم کامپیوتر (کد ۱۲۰۹)</Link> و{" "}
            <Link href="/phd">کنکور دکتری کامپیوتر ۱۴۰۶ (آزمون ۱۶ بهمن، بدون GMAT)</Link> را هم همین‌جا مقایسه کن؛ همچنین{" "}
            <Link href="/poster-1406">پوستر یک‌صفحه‌ای A4 نقشهٔ ۱۴۰۶ (نسخهٔ چاپی PDF)</Link>،{" "}
            <Link href="/gpa-calculator">محاسبه‌گر اثر ۲۰٪ معدل و تراز تقریبی</Link>،{" "}
            <Link href="/selection-simulator">شبیه‌ساز انتخاب رشته ۱۴۰۶ (با ۱٬۹۸۲ کارنامه)</Link>،{" "}
            <Link href="/subject-planner">ابزار حذف درس و ترکیب درصد ۱-۲-۴</Link>،{" "}
            <Link href="/universities">راهنمای مقایسهٔ دانشگاه‌های ارشد کامپیوتر</Link> و{" "}
            <Link href="/students">مرجع دانشجویان کامپیوتر (چارت درسی، معدل ترم، جعبه ابزار و GPA 4.0)</Link> را رایگان ببین.
          </p>

          <div className="hm-faq" id="faq">
            <h3>پرسش‌های پرتکرار کنکور ارشد کامپیوتر ۱۴۰۶</h3>
            <div className="hm-faq-grid">
              {HOME_FAQS.map((item) => (
                <details className="hm-faq-item" key={item.question}>
                  <summary><h4>{item.question}</h4></summary>
                  <p>{item.answer}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

    </main>
  );
}
