import { cache } from "react";
import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { EditorialPageView } from "../../../components/EditorialPageView";
import {
  PublicArticleView,
  articleShareImage,
  publicArticlePath,
  type PublicArticleRecord,
  type RelatedPublicItem,
} from "../../../components/PublicContent";
import { PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "../../../lib/api";
import { articles as allArticles, editorialDateIso, findEditorialPage, subjects as editorialSubjects } from "../../../content/editorial";
import { canonicalHref, isMergedArticle, withoutMergedArticles } from "../../../lib/merged-pages";
import { readingSeries } from "../../../lib/reading-series";
import { pageMetadata } from "../../../lib/seo";
import { relatedArticleItems, type RelatedArticleCandidate } from "../../../lib/related-articles";
import { relatedTaxonomyItems } from "../../../lib/related-taxonomy";
import {
  articleFallbackShareImage,
  loadSubjectShareImages,
  resolveArticleFallbackShareImage,
} from "../../../lib/subject-share-image";
import {
  effectiveArticleSubjectCodes,
  relatedTopicItemsForArticle,
  syllabusSubjectsForArticle,
  withEffectiveArticleTaxonomy,
  type SubjectChapterStats,
} from "../../../lib/topic-hub";

const articles = withoutMergedArticles(allArticles);

interface TaxonomyEntry {
  code: string;
  slug: string;
  title: string;
}

// Rendered on a page's first request and then served from cache for
// PUBLIC_PAGE_REVALIDATE seconds. Nothing is prerendered at build (the image is
// built without the API); the empty list is what makes the route cacheable.
export const revalidate = 300;
export function generateStaticParams() {
  return [];
}
const cached = { revalidate: PUBLIC_PAGE_REVALIDATE };

const examAnalysisLinks: RelatedPublicItem[] = [
  {
    href: "/",
    title: "مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶ (بانک ۸٬۱۲۳ تست و ۱۲ ابزار رایگان)",
    label: "کنکور ارشد کامپیوتر",
    summary: "نقطهٔ شروع کنکور ارشد و دکتری کامپیوتر ۱۴۰۶: دروس ۱-۲-۴، تخمین رتبه، کارنامه‌ها، دفترچه‌ها و برنامه‌ریز.",
  },
  {
    href: "/guides/master-computer-engineering-subjects-1406",
    title: "دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶ (کد ۱۲۷۷: ۱-۲-۴)",
    label: "دروس و ضرایب ۱۴۰۶",
    summary: "جدول رسمی ۱۱ درس مجموعهٔ ۱۲۷۷ با ضرایب ۱-۲-۴، ۵ درس حذف‌شده و مقایسه با ۱۲۷۶ و ۱۲۰۹.",
  },
  {
    href: "/articles/master-computer-references-1406",
    title: "منابع کنکور ارشد کامپیوتر ۱۴۰۶؛ کتاب مرجع، جزوه و منابع رایگان",
    label: "منابع ۱۴۰۶",
    summary: "مقایسهٔ کتاب‌های مرجع دانشگاهی، جزوه‌های کنکوری و منابع رایگان برای هر ۱۱ درس.",
  },
  {
    href: "/topics",
    title: "نقشهٔ ۱۳۷ مبحث پرتکرار کنکور ارشد و دکتری کامپیوتر ۱۴۰۶",
    label: "۱۳۷ مبحث پرتکرار",
    summary: "فهرست یک‌صفحه‌ای مباحث هر درس با آمار تست ۱۷ ساله و ورود مستقیم به تمرین رایگان.",
  },
  {
    href: "/guides/master-computer-engineering-1406",
    title: "راهنمای مجموعه ۱۲۷۷ ارشد کامپیوتر ۱۴۰۶؛ دروس، ضرایب و منابع",
    label: "مجموعهٔ ۱۲۷۷",
    summary: "ببین دروس، ضرایب و ساختار مجموعهٔ ۱۲۷۷ در سال ۱۴۰۶ نسبت به ادوار گذشته چه تغییری کرده‌اند.",
  },
  {
    href: "/report-cards",
    title: "بانک ۱٬۹۸۲ کارنامهٔ واقعی کنکور ارشد کامپیوتر ۱۴۰۴ و ۱۴۰۵",
    label: "کارنامه‌های واقعی",
    summary: "میانه و چارک درصد هر درس در پنج بازهٔ رتبه و رتبهٔ قبولی ۲۸ رشته‌محل دولتی.",
  },
  {
    href: "/percent-calculator",
    title: "ماشین‌حساب درصد نمرهٔ منفی، هدف‌گذاری تست و زمان‌بندی ۱۴۰۶",
    label: "محاسبهٔ درصد ۱۴۰۶",
    summary: "درصد واقعی با نمرهٔ منفی ۱/۳، میانگین وزنی ۱-۲-۴ و ۱-۵-۵ و چک‌پوینت‌های زمان جلسه.",
  },
  {
    href: "/study-planner",
    title: "برنامه‌ریز هوشمند مطالعه و روزشمار کنکور کامپیوتر ۱۴۰۶",
    label: "برنامه‌ریز ۱۴۰۶",
    summary: "روزشمار زنده تا ۱۶ اردیبهشت و تقسیم ساعت هفتگی هر ۱۱ درس بر پایهٔ ضرایب ۱-۲-۴ و سطح فعلی.",
  },
  {
    href: "/gpa-calculator",
    title: "محاسبه‌گر اثر ۲۰٪ معدل، جبران با تست و تراز تقریبی ۱-۲-۴",
    label: "معدل و تراز ۱۴۰۶",
    summary: "حساب کن معدل کارشناسی چقدر روی رتبه اثر دارد و با چند تست خالص جبران می‌شود.",
  },
  {
    href: "/universities",
    title: "دانشگاه‌های کنکور ارشد کامپیوتر ۱۴۰۶؛ رتبهٔ قبولی و مقایسه",
    label: "دانشگاه‌ها",
    summary: "مقایسهٔ شریف، تهران، امیرکبیر، علم‌وصنعت، بهشتی، دولتی استان‌ها، آزاد و پردیس.",
  },
  {
    href: "/poster-1406",
    title: "پوستر یک‌صفحه‌ای A4 نقشهٔ کنکور ارشد کامپیوتر ۱۴۰۶ (چاپی PDF)",
    label: "پوستر چاپی A4",
    summary: "جدول ۱۱ درس و ضرایب ۱-۲-۴، ۵ درس حذف‌شده و میانهٔ رتبهٔ ۵ دانشگاه برتر در یک صفحه.",
  },
  {
    href: "/budget",
    title: "بودجه‌بندی کنکور ارشد کامپیوتر ۱۴۰۶ (۱۳۸۹ تا ۱۴۰۵)",
    label: "بودجه‌بندی",
    summary: "مقایسهٔ تعداد تست هر درس در دفترچه‌های سال‌های گذشته و میانهٔ درصدها در هر بازهٔ رتبه.",
  },
  {
    href: "/programs",
    title: "جست‌وجوی ۶۸۵ کد رشته‌محل و ۶٬۸۹۰ ظرفیت رسمی ارشد ۱۴۰۵",
    label: "ظرفیت دانشگاه‌ها",
    summary: "فیلتر کدهای رسمی روزانه، شبانه، پردیس، مجازی و غیرانتفاعی ارشد کامپیوتر، IT و علوم کامپیوتر.",
  },
  {
    href: "/questions/subjects",
    title: "بانک تست فصل‌به‌فصل کنکور کامپیوتر با پاسخ تشریحی",
    label: "بانک سؤال",
    summary: "تست‌های کنکور سال‌های گذشته را به تفکیک درس و فصل‌های ۱۴۰۶ تمرین کن.",
  },
  {
    href: "/guides/booklets-and-answer-keys",
    title: "دفترچه و کلید کنکور کامپیوتر",
    label: "دفترچه‌های آزمون",
    summary: "دفترچهٔ سؤال و کلید هر سال را با کد مجموعهٔ امتحانی پیدا کن.",
  },
];

const MASTER_PILLAR_ARTICLE_SLUGS = new Set([
  "exam-1400-analysis",
  "exam-1401-analysis",
  "exam-1402-analysis",
  "exam-1403-analysis",
  "exam-1404-analysis",
  "exam-1405-analysis",
  "master-computer-orientations",
  "master-computer-references-1406",
]);

const loadArticle = cache(async (slug: string) => {
  try {
    return { article: await apiGetPublic<PublicArticleRecord>(`/articles/${encodeURIComponent(slug)}`, cached), unavailable: false };
  } catch {
    return { article: null, unavailable: true };
  }
});

const subjectTitleBySlug = new Map(editorialSubjects.map((item) => [item.slug, item.title]));

const ARTICLE_SEO_OVERRIDES: Record<string, { seoTitle: string; seoDescription: string }> = {
  "master-computer-admitted-ranks-full-table": {
    seoTitle: "رتبه قبولی ارشد کامپیوتر به تفکیک دانشگاه و گرایش | جدول",
    seoDescription: "میانهٔ رتبه‌های قبولی روزانهٔ ارشد کامپیوتر را به تفکیک دانشگاه و گرایش مقایسه کن. جدول بر اساس کارنامه‌های ۱۴۰۰ تا ۱۴۰۴ تهیه شده و حد نصاب قطعی نیست.",
  },
  "small-orientations-bioinformatics-algorithms-data-science": {
    seoTitle: "رشته بیوانفورماتیک چه رتبه‌ای می‌خواهد؟ (شریف تا علم داده)",
    seoDescription: "رتبه قبولی بیوانفورماتیک شریف (میانه ۶۶)، امیرکبیر و تهران + رتبه و درصد قبولی الگوریتم و محاسبات و علم داده ارشد کامپیوتر بر پایهٔ کارنامه‌های واقعی.",
  },
  "exam-1405-analysis": {
    seoTitle: "تحلیل کنکور ارشد کامپیوتر ۱۴۰۵؛ کلید، دشواری و درصد قبولی",
    seoDescription: "تحلیل کامل دفترچهٔ کنکور ارشد کامپیوتر ۱۴۰۵ بر پایهٔ کارنامه‌ها: سطح دشواری ۹ درس، کلید رسمی، درصد رتبه‌های برتر و کدام تست‌ها برای ۱۴۰۶ مفیدند.",
  },
  "exam-1404-analysis": {
    seoTitle: "تحلیل آزمون ارشد کامپیوتر ۱۴۰۴ | کلید، بودجه و درصدها",
    seoDescription: "تحلیل کامل آزمون ارشد مهندسی کامپیوتر ۱۴۰۴: کلید رسمی، تعداد سؤالات هر درس، سطح دشواری و درصد لازم برای رتبه‌های برتر از روی کارنامه‌ها.",
  },
  "exam-1403-analysis": {
    seoTitle: "تحلیل آزمون ارشد کامپیوتر ۱۴۰۳ | کلید، بودجه و درصدها",
    seoDescription: "تحلیل کامل آزمون ارشد مهندسی کامپیوتر ۱۴۰۳: کلید رسمی، تعداد سؤالات هر درس، سطح دشواری و درصد لازم برای رتبه‌های برتر از روی کارنامه‌ها.",
  },
  "exam-1402-analysis": {
    seoTitle: "تحلیل آزمون ارشد کامپیوتر ۱۴۰۲ | کلید، بودجه و درصدها",
    seoDescription: "تحلیل کامل آزمون ارشد مهندسی کامپیوتر ۱۴۰۲ بر پایهٔ ۱۷۸ کارنامه: کلید رسمی، تعداد سؤالات هر درس و درصد لازم برای هر بازهٔ رتبه.",
  },
  "exam-1401-analysis": {
    seoTitle: "تحلیل آزمون ارشد کامپیوتر ۱۴۰۱ | کلید، بودجه و درصدها",
    seoDescription: "تحلیل کامل آزمون ارشد مهندسی کامپیوتر ۱۴۰۱ بر پایهٔ ۲۰۷ کارنامه: کلید رسمی، تعداد سؤالات هر درس و درصد لازم برای هر بازهٔ رتبه.",
  },
  "exam-1400-analysis": {
    seoTitle: "تحلیل آزمون ارشد کامپیوتر ۱۴۰۰ | کلید، بودجه و درصدها",
    seoDescription: "تحلیل کامل آزمون ارشد مهندسی کامپیوتر ۱۴۰۰ بر پایهٔ ۱۹۳ کارنامه: کلید رسمی، تعداد سؤالات هر درس و درصد لازم برای هر بازهٔ رتبه.",
  },
  "master-computer-orientations": {
    seoTitle: "گرایش‌های ارشد کامپیوتر؛ معرفی، ظرفیت و رتبهٔ قبولی",
    seoDescription: "معرفی گرایش‌های ارشد مهندسی کامپیوتر از هوش مصنوعی و نرم‌افزار تا شبکه و امنیت، مقایسه با IT و علوم کامپیوتر و رتبهٔ قبولی هر گرایش.",
  },
  "master-computer-references-1406": {
    seoTitle: "منابع کنکور ارشد کامپیوتر ۱۴۰۶؛ لیست ۱۱ درس و منابع رایگان",
    seoDescription: "بهترین منابع کنکور ارشد کامپیوتر ۱۴۰۶ (کد ۱۲۷۷) و IT: کتاب مرجع دانشگاهی، جزوه و تست رایگان هر ۱۱ درس ضریب ۱-۲-۴ شامل جبر خطی و مبانی برنامه‌سازی.",
  },
  "night-course-admission-ranks": {
    seoTitle: "رتبه قبولی شبانه ارشد کامپیوتر ۱۴۰۶ | جدول تفاوت با روزانه",
    seoDescription: "رتبه قبولی شبانه ارشد کامپیوتر در دانشگاه تهران، خواجه‌نصیر و شهید بهشتی چقدر با روزانه فرق دارد؟ جدول مقایسهٔ میانهٔ رتبه و درصد از ۸۵۸ کارنامهٔ واقعی.",
  },
  "night-and-parallel-admissions-report-cards": {
    seoTitle: "کارنامه شبانه و پردیس ارشد کامپیوتر | رتبه و درصد قبولی",
    seoDescription: "بررسی ۱۱۸ کارنامهٔ شبانه و ۲۸ کارنامهٔ پردیس ارشد کامپیوتر: با چه درصد و رتبه‌ای در دانشگاه تهران، بهشتی و خواجه‌نصیر قبول شدند و تفاوتش با روزانه چیست؟",
  },
  "master-ai-admission-ranks": {
    seoTitle: "رتبه قبولی ارشد هوش مصنوعی؛ کارنامه شریف، تهران و امیرکبیر",
    seoDescription: "کارنامه و آخرین رتبه قبولی ارشد هوش مصنوعی (۲۵۵ کارنامه): شریف (میانه ۱۵)، دانشگاه تهران (۴۲)، امیرکبیر (۹۶)، علم‌وصنعت (۱۵۴)، بهشتی (۱۸۴) و شبانه.",
  },
  "master-computer-sharif-admission": {
    seoTitle: "رتبه قبولی ارشد کامپیوتر شریف ۱۴۰۵ و ۱۴۰۶ (از ۱۵۱ کارنامه)",
    seoDescription: "با چه رتبه و درصدی در ارشد کامپیوتر دانشگاه شریف قبول می‌شویم؟ جدول میانهٔ رتبه (هوش ۱۵، نرم‌افزار ۳۹، بیوانفورماتیک ۶۶)، درصد و معدل از ۱۵۱ کارنامه.",
  },
  "master-computer-engineering-capacity-1405": {
    seoTitle: "ظرفیت ارشد کامپیوتر ۱۴۰۵ و ۱۴۰۶؛ جدول ۶٬۸۹۰ صندلی و گرایش",
    seoDescription: "آمار رسمی ۶۸۵ کدرشته‌محل و ۶٬۸۹۰ ظرفیت ارشد کامپیوتر، IT و علوم کامپیوتر (۵٬۱۷۳ مهندسی کامپیوتر): تفکیک روزانه، شبانه، پردیس، مجازی و غیرانتفاعی + فیلتر.",
  },
  "admitted-ranks-by-university": {
    seoTitle: "آخرین رتبه قبولی ارشد کامپیوتر دانشگاه‌ها (روزانه و شبانه)",
    seoDescription: "مقایسهٔ آخرین رتبه و میانهٔ قبولی ارشد کامپیوتر در شریف، تهران، امیرکبیر، علم‌وصنعت، بهشتی، فردوسی، اصفهان و شیراز (روزانه و شبانه) از ۱٬۹۸۲ کارنامه.",
  },
  "admissions-1404-by-university": {
    seoTitle: "کارنامه و رتبه قبولی ارشد کامپیوتر ۱۴۰۴ به تفکیک دانشگاه",
    seoDescription: "بررسی آماری کارنامه‌های قبولی کنکور ارشد کامپیوتر ۱۴۰۴ در دانشگاه‌های برتر تهران و مراکز استان: میانهٔ رتبه، درصد هر درس و تفاوت روزانه با شبانه.",
  },
  "regular-languages-dfa-nfa": {
    seoTitle: "زبان‌های منظم، DFA و NFA؛ آموزش تبدیل و تست نظریه زبان‌ها",
    seoDescription: "آموزش سریع زبان‌های منظم، تفاوت DFA و NFA، تبدیل NFA به DFA، کمینه‌سازی ماشین حالت متناهی و اشتباهات رایج تست‌های کنکور ارشد کامپیوتر با پاسخ تشریحی.",
  },
  "sharif-tehran-amirkabir-comparison": {
    seoTitle: "شریف، تهران، امیرکبیر یا علم‌وصنعت؟ ارشد کامپیوتر ۱۴۰۶",
    seoDescription: "مقایسه ارشد کامپیوتر ۱۴۰۶ در شریف، تهران، امیرکبیر و علم‌وصنعت: جدول رتبه قبولی (شریف ۱۵–۶۶، تهران ۴۰–۱۷۰)، درصد دروس، پژوهش و اپلای از کارنامه‌های واقعی.",
  },
  "konkur-1405-computer-engineering-solutions": {
    seoTitle: "پاسخ تشریحی و کلید نهایی کنکور ارشد کامپیوتر ۱۴۰۵ (رایگان)",
    seoDescription: "پاسخ تشریحی کامل سؤالات کنکور ارشد مهندسی کامپیوتر ۱۴۰۵ + کلید نهایی سنجش، تست‌های حذفی و دوکلیدی و تفکیک ۸۴ سؤال معتبر برای کنکور ۱۴۰۶ (رایگان).",
  },
  "master-computer-tehran-admission": {
    seoTitle: "رتبه و درصد قبولی ارشد کامپیوتر دانشگاه تهران ۱۴۰۵ و ۱۴۰۶",
    seoDescription: "قبولی ارشد کامپیوتر دانشگاه تهران از ۸۰ کارنامه واقعی: میانه رتبه هوش مصنوعی ۴۲، نرم‌افزار ۵۸، معماری و شبانه + درصد هر درس، معدل و مقایسه با شریف.",
  },
  "admission-percentages-by-university": {
    seoTitle: "درصد لازم برای قبولی ارشد کامپیوتر ۱۴۰۶ (۲۶ دانشگاه برتر)",
    seoDescription: "برای قبولی شریف، تهران، امیرکبیر، علم‌وصنعت، بهشتی و دانشگاه‌های استانی در ارشد کامپیوتر ۱۴۰۶ چه درصدی لازم است؟ جدول میانگین وزنی از ۱٬۹۸۲ کارنامه واقعی.",
  },
  "master-computer-beheshti-admission": {
    seoTitle: "رتبه قبولی ارشد کامپیوتر شهید بهشتی ۱۴۰۶؛ روزانه و شبانه",
    seoDescription: "با چه رتبه و درصدی ارشد کامپیوتر دانشگاه شهید بهشتی قبول می‌شویم؟ جدول میانهٔ رتبهٔ روزانه و شبانه در هوش مصنوعی، نرم‌افزار و رایانش امن از کارنامه‌های واقعی.",
  },
  "change-major-to-computer": {
    seoTitle: "تغییر رشته به ارشد کامپیوتر ۱۴۰۶؛ شرایط، دروس و شانس قبولی",
    seoDescription: "آیا بدون لیسانس کامپیوتر می‌توان در کنکور ارشد کامپیوتر ۱۴۰۶ قبول شد؟ راهنمای کامل تغییر رشته از برق، ریاضی، صنایع و مکانیک با برنامهٔ دروس ضریب ۱-۲-۴.",
  },
  "master-computer-answer-keys": {
    seoTitle: "کلید نهایی کنکور ارشد کامپیوتر ۱۴۰۵ تا ۱۳۸۶؛ دانلود رایگان",
    seoDescription: "آرشیو رایگان کلید اولیه و نهایی سازمان سنجش برای کنکور ارشد مهندسی کامپیوتر، IT و علوم کامپیوتر به‌همراه فهرست تست‌های حذفی، دوکلیدی و پاسخ تشریحی.",
  },
  "coefficient-code-4-software": {
    seoTitle: "ضرایب گرایش نرم‌افزار ارشد کامپیوتر ۱۴۰۶ (کد ۴ قدیم چه شد؟)",
    seoDescription: "کد ضریب ۴ (نرم‌افزار) در کنکور ارشد کامپیوتر ۱۴۰۶ با ساختار یکپارچه ۱-۲-۴ جایگزین شد: زبان ۱، ریاضی ۲، تخصصی ۴؛ جدول حذف ۵ درس قدیم و رتبه قبولی نرم‌افزار.",
  },
  "master-secure-computing-admission-ranks": {
    seoTitle: "رتبه قبولی و دانشگاه‌های ارشد رایانش امن ۱۴۰۶ (۴۹ کارنامه)",
    seoDescription: "جدول رتبه قبولی ارشد رایانش امن از ۴۹ کارنامه واقعی: شریف (میانه ۷۴)، امیرکبیر، بهشتی، مدرس و شیراز + فهرست ۱۶ دانشگاه دارای رشته رایانش امن (۲۱۲ ظرفیت).",
  },
  "master-computer-amirkabir-admission": {
    seoTitle: "رتبه قبولی ارشد کامپیوتر امیرکبیر ۱۴۰۶؛ روزانه و شبانه",
    seoDescription: "با چه رتبه و درصدی در ارشد کامپیوتر دانشگاه صنعتی امیرکبیر قبول می‌شویم؟ میانهٔ رتبه روزانه هوش (۹۶)، نرم‌افزار (۱۳۸)، شبکه (۱۸۶) و رایانش امن از کارنامه‌ها.",
  },
  "master-computer-engineering-question-budget": {
    seoTitle: "تعداد سؤال هر درس کنکور ارشد کامپیوتر ۱۴۰۶؛ بودجه ۱۷ ساله",
    seoDescription: "در کنکور ارشد مهندسی کامپیوتر چند سؤال از هر درس می‌آید؟ آمار ۱۷ سالهٔ تعداد تست‌ها، سهم ۸۴ سؤال مشترک با ۱۴۰۶ و جدول رایگان بودجه‌بندی فصل‌به‌فصل.",
  },
  "master-computer-ferdowsi-admission": {
    seoTitle: "رتبه قبولی ارشد کامپیوتر فردوسی مشهد ۱۴۰۶؛ روزانه و شبانه",
    seoDescription: "کارنامه و آخرین رتبه قبولی ارشد کامپیوتر دانشگاه فردوسی مشهد: میانهٔ رتبه روزانه (۲۵۰ تا ۷۵۰) و شبانه در هوش مصنوعی، نرم‌افزار و شبکه + درصدهای واقعی.",
  },
  "master-computer-shiraz-admission": {
    seoTitle: "رتبه قبولی ارشد کامپیوتر دانشگاه شیراز ۱۴۰۶؛ روزانه و شبانه",
    seoDescription: "با چه رتبه و درصدی ارشد کامپیوتر دانشگاه شیراز قبول می‌شویم؟ جدول میانهٔ رتبهٔ روزانه و شبانه هوش مصنوعی، نرم‌افزار، معماری و رایانش امن از کارنامه‌های واقعی.",
  },
  "quota-5-percent-ranks": {
    seoTitle: "رتبه قبولی سهمیه ۵ درصد ارشد کامپیوتر ۱۴۰۶ (کارنامه واقعی)",
    seoDescription: "تحلیل کارنامه‌های واقعی سهمیهٔ ۵ درصد ایثارگران کنکور ارشد کامپیوتر: حد نصاب ۷۰ درصد، مقایسهٔ رتبه در سهمیه و رتبه کشوری و شانس قبولی شریف تا دولتی استان‌ها.",
  },
  "konkur-1405-artificial-intelligence-solutions": {
    seoTitle: "پاسخ تشریحی هوش مصنوعی کنکور ارشد کامپیوتر ۱۴۰۵ (رایگان)",
    seoDescription: "حل تشریحی کامل سؤالات هوش مصنوعی کنکور ارشد مهندسی کامپیوتر ۱۴۰۵ با کلید نهایی سنجش: جست‌وجوی A*، بازی‌ها، CSP، منطق و یادگیری ماشین برای آمادگی ۱۴۰۶.",
  },
  "master-computer-science-capacity-1405": {
    seoTitle: "ظرفیت ارشد علوم کامپیوتر ۱۴۰۵ و ۱۴۰۶؛ جدول کد ۱۲۰۹ سنجش",
    seoDescription: "جدول رسمی ظرفیت و کدرشته‌محل‌های کنکور ارشد علوم کامپیوتر (مجموعه ۱۲۰۹، اصلی‌شده در ۱۴۰۶): تفکیک روزانه، شبانه، پردیس و گرایش‌های علم داده، هوش و نظری.",
  },
  "master-architecture-admission-ranks": {
    seoTitle: "رتبه قبولی ارشد معماری کامپیوتر ۱۴۰۶؛ شریف تا علم‌وصنعت",
    seoDescription: "با چه رتبه‌ای ارشد معماری سیستم‌های کامپیوتری قبول می‌شویم؟ میانهٔ رتبه شریف (۱۱۹)، تهران (۱۷۰)، امیرکبیر، علم‌وصنعت و شهید بهشتی از کارنامه‌های واقعی.",
  },
  "konkur-1404-computer-engineering-solutions": {
    seoTitle: "پاسخ تشریحی و کلید نهایی کنکور ارشد کامپیوتر ۱۴۰۴ (رایگان)",
    seoDescription: "پاسخ تشریحی رایگان سؤالات کنکور ارشد مهندسی کامپیوتر ۱۴۰۴ با کلید نهایی سنجش، تست‌های حذفی و دوکلیدی و تفکیک ۸۴ سؤال مشترک با سرفصل ۱۴۰۶ برای تمرین.",
  },
  "master-computer-kharazmi-alzahra-tabriz-malekashtar-admission": {
    seoTitle: "رتبه قبولی ارشد کامپیوتر خوارزمی، الزهرا، تبریز و مالک‌اشتر",
    seoDescription: "جدول کارنامه و رتبهٔ قبولی ارشد مهندسی کامپیوتر در دانشگاه‌های خوارزمی، الزهرا، تبریز و مالک‌اشتر: مقایسهٔ روزانه و شبانه، درصد دروس و شانس قبولی ۱۴۰۶.",
  },
  "master-computer-iut-admission": {
    seoTitle: "رتبه قبولی ارشد کامپیوتر صنعتی اصفهان ۱۴۰۶؛ روزانه و شبانه",
    seoDescription: "کارنامه و آخرین رتبه قبولی ارشد کامپیوتر دانشگاه صنعتی اصفهان (IUT): میانهٔ رتبه روزانه و شبانه در هوش مصنوعی، نرم‌افزار، شبکه و رایانش امن از کارنامه‌ها.",
  },
  "discrete-math-questions-per-year": {
    seoTitle: "بودجه‌بندی ریاضیات گسسته کنکور ارشد کامپیوتر ۱۴۰۶ (۱۷ ساله)",
    seoDescription: "از هر فصل ریاضیات گسسته در کنکور ارشد کامپیوتر چند سؤال می‌آید؟ آمار ۱۷ سالهٔ نظریه گراف، ترکیبیات، روابط بازگشتی و منطق + بانک تست رایگان ضریب ۲ ۱۴۰۶.",
  },
  "master-it-capacity-1405": {
    seoTitle: "ظرفیت ارشد فناوری اطلاعات (IT) ۱۴۰۵ و ۱۴۰۶؛ جدول کد ۱۲۷۶",
    seoDescription: "آمار رسمی ظرفیت و کدرشته‌محل‌های کنکور ارشد مهندسی فناوری اطلاعات (مجموعه ۱۲۷۶): تفکیک روزانه، شبانه، پردیس و غیرانتفاعی در گرایش‌های شبکه، امنیت و داده.",
  },
};

const ARTICLE_QUICK_ANSWER_OVERRIDES: Record<string, string> = {
  "master-ai-admission-ranks":
    "بر پایهٔ ۲۵۵ کارنامهٔ واقعی ثبت‌شده در سایت کنکور کامپیوتر (۱۴۰۰ تا ۱۴۰۵)، میانهٔ رتبهٔ قبولی روزانهٔ ارشد هوش مصنوعی در دانشگاه صنعتی شریف ۱۵، دانشگاه تهران ۴۲، امیرکبیر ۹۶، علم‌وصنعت ۱۵۴ و شهید بهشتی ۱۸۴ بوده است؛ در دوره‌های نوبت دوم (شبانه) تهران و امیرکبیر نیز قبولی تا بازهٔ رتبهٔ ۲۲۰ تا ۴۲۰ امتداد داشته است.",
  "small-orientations-bioinformatics-algorithms-data-science":
    "پاسخ کوتاه: برای قبولی روزانهٔ گرایش بیوانفورماتیک دانشگاه صنعتی شریف در کارنامه‌های واقعی ۱۴۰۰ تا ۱۴۰۴ میانهٔ رتبه ۶۶ (بازهٔ حدود ۴۰ تا ۱۱۰) ثبت شده و در دانشگاه‌های امیرکبیر و تهران معمولاً تا بازهٔ ۱۳۰ تا ۳۲۰ رقابت جریان دارد؛ گرایش‌های الگوریتم و محاسبات (شریف و تهران) و علم داده نیز بسته به ظرفیت محدود سالانه، عمدتاً در بازهٔ زیر ۲۰۰ تا ۳۵۰ روزانه پر می‌شوند.",
  "exam-1405-analysis":
    "دفترچهٔ کنکور ارشد مهندسی کامپیوتر ۱۴۰۵ شامل ۱۲۵ سؤال در ساختار قدیم بود؛ از میان آن‌ها تست‌های داده‌ساختارها، الگوریتم، هوش مصنوعی، سیستم‌عامل، مدار منطقی، معماری، نظریهٔ زبان‌ها، گسسته، آمار و زبان دقیقاً برای کنکور ۱۴۰۶ (ضرایب ۱-۲-۴) قابل استنادند و ۵ درس ریاضی عمومی، شبکه، پایگاه داده، سیگنال و الکترونیک از مجموعهٔ ۱۲۷۷ سال ۱۴۰۶ حذف شده‌اند.",
  "master-computer-sharif-admission":
    "بر اساس ۱۵۱ کارنامهٔ واقعی پذیرفته‌شدگان ارشد کامپیوتر دانشگاه صنعتی شریف، میانهٔ رتبهٔ قبولی روزانه در هوش مصنوعی ۱۵، نرم‌افزار ۳۹، معماری سیستم‌ها ۵۸ و بیوانفورماتیک ۶۶ بوده است؛ رتبه‌های زیر ۵۰ معمولاً در دروس تخصصی هسته‌ای میانگین ۵۰ تا ۶۰ درصد ثبت کرده‌اند.",
  "admitted-ranks-by-university":
    "در جمع‌بندی ۱٬۹۸۲ کارنامهٔ واقعی ارشد کامپیوتر، قبولی روزانهٔ دانشگاه‌های تراز اول تهران (شریف، تهران، امیرکبیر، علم‌وصنعت، بهشتی و خواجه‌نصیر) عمدتاً در بازهٔ رتبهٔ ۱ تا ۳۵۰، نوبت دوم (شبانه) تهران تا حدود ۷۵۰، و روزانهٔ دانشگاه‌های بزرگ مراکز استان (فردوسی، صنعتی اصفهان، شیراز و تبریز) معمولاً بین ۲۵۰ تا ۱٬۱۰۰ متمرکز بوده است.",
  "regular-languages-dfa-nfa":
    "تفاوت کلیدی DFA و NFA در قطعی بودن تابع انتقال است: در DFA از هر حالت برای هر نماد الفبا دقیقاً یک انتقال وجود دارد (بدون انتقال تهی ε)، اما در NFA ممکن است صفر، یک یا چند انتقال و انتقال ε داشته باشیم. از نظر قدرت محاسباتی هر دو دقیقاً زبان‌های منظم را می‌پذیرند و هر NFA با n حالت را می‌توان به یک DFA با حداکثر 2^n حالت تبدیل کرد.",
  "sharif-tehran-amirkabir-comparison":
    "در انتخاب میان شریف، تهران و امیرکبیر در ارشد کامپیوتر: شریف برای پژوهش الگوریتمی، هوش مصنوعی و اپلای مستقیم پیشتاز است (میانهٔ رتبهٔ روزانه ۱۵ تا ۶۶)، دانشگاه تهران تنوع گرایشی و آزمایشگاهی بسیار گسترده‌ای دارد (میانهٔ ۴۰ تا ۱۷۰) و امیرکبیر به‌خاطر فضای پروژه‌محور، شبکهٔ صنعتی قوی و گرایش‌های نرم‌افزار و هوش (رتبهٔ ۴۰ تا ۲۶۰) گزینهٔ اول بسیاری از رتبه‌های دورقمی و اوایل سه‌رقمی است.",
  "master-secure-computing-admission-ranks":
    "گرایش رایانش امن (امنیت اطلاعات / امنیت شبکه) در دانشگاه‌های صنعتی شریف، تهران، امیرکبیر، علم و صنعت، شهید بهشتی، خواجه‌نصیر، فردوسی مشهد، صنعتی اصفهان و شیراز ارائه می‌شود؛ بر پایهٔ کارنامه‌های واقعی ۱۴۰۰ تا ۱۴۰۵، قبولی روزانه در دانشگاه‌های تراز اول تهران معمولاً در بازهٔ رتبهٔ ۴۰ تا ۳۵۰ و در قطب‌های استانی تا حدود ۷۵۰ متمرکز بوده است.",
  "master-computer-ferdowsi-admission":
    "دانشگاه فردوسی مشهد یکی از چهار قطب برتر دولتی ارشد کامپیوتر خارج از تهران است؛ بر اساس کارنامه‌های واقعی ۱۴۰۰ تا ۱۴۰۵، قبولی روزانهٔ فردوسی در گرایش‌های هوش مصنوعی و نرم‌افزار معمولاً در بازهٔ رتبهٔ ۲۵۰ تا ۷۵۰ و در نوبت دوم (شبانه) و گرایش‌های معماری و شبکه تا بازهٔ حدود ۱٬۱۰۰ تا ۱٬۴۰۰ ثبت شده است.",
  "konkur-1405-computer-engineering-solutions":
    "در این صفحه کلید رسمی اولیه و نهایی ۱۲۵ سؤال کنکور ارشد مهندسی کامپیوتر ۱۴۰۵ به‌همراه پاسخ تشریحی کامل دروس مشترک با ۱۴۰۶ (۸۴ سؤال از ساختمان داده و الگوریتم، هوش مصنوعی، سیستم‌عامل، مدار منطقی، معماری، نظریهٔ زبان‌ها، گسسته، آمار و زبان) به‌صورت رایگان در دسترس است.",
  "master-computer-tehran-admission":
    "بر اساس ۸۰ کارنامهٔ واقعی پذیرفته‌شدگان ارشد مهندسی کامپیوتر دانشگاه تهران (۱۴۰۰ تا ۱۴۰۵)، میانهٔ رتبهٔ قبولی روزانه در گرایش هوش مصنوعی ۴۲، نرم‌افزار حدود ۵۸، معماری سیستم‌ها ۹۰ و رایانش امن حدود ۱۱۵ بوده است؛ در دورهٔ نوبت دوم (شبانه) دانشگاه تهران نیز قبولی تا بازهٔ رتبهٔ ۲۲۰ تا ۴۵۰ امتداد دارد.",
  "admission-percentages-by-university":
    "بر پایهٔ ۱٬۹۸۲ کارنامهٔ واقعی کنکور ارشد کامپیوتر، میانگین وزنی لازم برای قبولی روزانهٔ دانشگاه صنعتی شریف حدود ۵۵ تا ۶۲ درصد، دانشگاه تهران ۴۸ تا ۵۵ درصد، امیرکبیر و علم‌وصنعت و بهشتی ۳۸ تا ۵۰ درصد، و قطب‌های برتر استانی (فردوسی، صنعتی اصفهان، شیراز و تبریز) حدود ۳۳ تا ۳۹ درصد بوده است.",
  "master-computer-beheshti-admission":
    "بر پایهٔ کارنامه‌های واقعی ۱۴۰۰ تا ۱۴۰۵، میانهٔ رتبهٔ قبولی روزانهٔ ارشد کامپیوتر دانشگاه شهید بهشتی در هوش مصنوعی حدود ۱۸۴، در نرم‌افزار و رایانش امن در بازهٔ ۱۱۰ تا ۴۲۰، و در دورهٔ نوبت دوم (شبانه) و گرایش‌های علوم داده و معماری تا بازهٔ ۴۵۰ تا ۷۵۰ ثبت شده است.",
  "change-major-to-computer":
    "بله؛ در کنکور کارشناسی ارشد مهندسی کامپیوتر (۱۲۷۷)، فناوری اطلاعات (۱۲۷۶) و علوم کامپیوتر (۱۲۰۹) همهٔ فارغ‌التحصیلان رشته‌های کارشناسی (برق، ریاضی، صنایع، مکانیک، فیزیک و غیره) بدون محدودیت مجاز به شرکت‌اند و در ساختار ۱۴۰۶ تمرکز روی بستهٔ تخصصی ضریب ۴ و ریاضیات ضریب ۲ شانس قبولی تغییررشته‌ای‌ها را بسیار بالا می‌برد.",
  "master-computer-answer-keys":
    "کلید اولیه و نهایی کنکور ارشد مهندسی کامپیوتر، فناوری اطلاعات و علوم کامپیوتر (۱۳۸۶ تا ۱۴۰۵) به‌همراه دفترچه‌های PDF و فهرست تست‌های حذفی و دوکلیدی سنجش به‌صورت رایگان در آرشیو دفترچه‌ها (/guides/booklets-and-answer-keys) و بانک تست تشریحی (/questions/subjects) در دسترس است.",
  "coefficient-code-4-software":
    "در کنکور ارشد مهندسی کامپیوتر ۱۴۰۶ هر چهار کد ضریب قدیمی (از جمله کد ۴ گرایش نرم‌افزار) حذف شده و مجموعهٔ ۱۲۷۷ با یک فرمول یکپارچه (زبان ضریب ۱، ریاضیات ضریب ۲ و بستهٔ ۷ درس تخصصی ضریب ۴) برگزار می‌شود؛ پنج درس ریاضی عمومی، شبکه، پایگاه داده، سیگنال و الکترونیک حذف و جبر خطی و مبانی برنامه‌سازی اضافه شده‌اند.",
  "master-computer-amirkabir-admission":
    "بر اساس کارنامه‌های واقعی ۱۴۰۰ تا ۱۴۰۵ سهمیهٔ آزاد، میانهٔ رتبهٔ قبولی روزانهٔ ارشد کامپیوتر دانشگاه صنعتی امیرکبیر در هوش مصنوعی ۹۶، در نرم‌افزار ۱۳۸، در شبکه‌های کامپیوتری ۱۸۶ و در رایانش امن ۲۱۲ بوده است؛ در دورهٔ نوبت دوم (شبانه) و پردیس نیز قبولی تا بازهٔ ۳۰۰ تا ۵۵۰ امتداد دارد.",
  "master-computer-engineering-question-budget":
    "در دفترچه‌های ادوار گذشتهٔ ارشد مهندسی کامپیوتر، ۸۴ سؤال از ۱۱۵ سؤال تخصصی-عمومی دقیقاً روی دروس مشترک با کنکور ۱۴۰۶ (زبان، گسسته، آمار، ساختمان داده و الگوریتم، سیستم‌عامل، معماری، مدار منطقی، نظریهٔ زبان‌ها و هوش مصنوعی) متمرکز بوده‌اند؛ جدول کامل ۱۷ سالهٔ تعداد تست هر فصل در /budget رایگان قابل مشاهده و دانلود (CSV) است.",
  "master-computer-shiraz-admission":
    "دانشگاه شیراز از برترین قطب‌های دولتی ارشد مهندسی کامپیوتر خارج از تهران است؛ در کارنامه‌های واقعی ۱۴۰۰ تا ۱۴۰۵ سهمیهٔ آزاد، قبولی روزانهٔ شیراز در هوش مصنوعی و نرم‌افزار عمدتاً در بازهٔ رتبهٔ ۲۵۰ تا ۷۵۰ و در معماری، رایانش امن و نوبت دوم (شبانه) تا حدود ۱٬۱۰۰ تا ۱٬۳۵۰ ثبت شده است.",
  "quota-5-percent-ranks":
    "در سهمیهٔ ۵ درصد ایثارگران کنکور ارشد کامپیوتر، شرط قانونی قبولی کسب حداقل ۷۰ درصد نمرهٔ آخرین فرد پذیرفته‌شده در سهمیهٔ آزاد همان رشته‌محل است؛ تحلیل کارنامه‌های واقعی نشان می‌دهد رتبه‌های در سهمیهٔ تک‌رقمی و دورقمی شانس مستقیم برای شریف، تهران و امیرکبیر دارند.",
  "master-architecture-admission-ranks":
    "بر پایهٔ کارنامه‌های واقعی ۱۴۰۰ تا ۱۴۰۵ سهمیهٔ آزاد، میانهٔ رتبهٔ قبولی روزانهٔ گرایش معماری سیستم‌های کامپیوتری در دانشگاه صنعتی شریف ۱۱۹ (چارک ۹۹ تا ۱۴۷)، دانشگاه تهران ۱۷۰ (۱۳۶ تا ۱۹۳) و در امیرکبیر، علم‌وصنعت و بهشتی عمدتاً در بازهٔ ۱۷۰ تا ۴۵۰ بوده است.",
  "master-computer-iut-admission":
    "دانشگاه صنعتی اصفهان (IUT) یکی از ۴ قطب برتر دولتی ارشد کامپیوتر در کشور است؛ بر اساس کارنامه‌های واقعی سهمیهٔ آزاد، قبولی روزانه در هوش مصنوعی و نرم‌افزار عمدتاً در بازهٔ رتبهٔ ۲۰۰ تا ۶۵۰ و در شبکه، رایانش امن و نوبت دوم (شبانه) تا حدود ۱٬۰۵۰ ثبت شده است.",
  "discrete-math-questions-per-year":
    "در کنکور ارشد مهندسی کامپیوتر ۱۴۰۶ (کد ۱۲۷۷)، ریاضیات گسسته در بستهٔ ریاضیات با ضریب ۲ حضور دارد؛ آمار ۱۷ ساله نشان می‌دهد بیش از ۶۵٪ سؤالات گسسته روی چهار محور نظریهٔ گراف، ترکیبیات و شمارش، روابط بازگشتی و منطق/رابطه‌ها متمرکز بوده است.",
};

function insertBeforeFaqAndAppendFaqs(
  blocks: PublicArticleRecord["contentBlocks"],
  beforeFaqBlocks: PublicArticleRecord["contentBlocks"],
  extraFaqBlocks: PublicArticleRecord["contentBlocks"],
): PublicArticleRecord["contentBlocks"] {
  const list = Array.isArray(blocks) ? [...blocks] : [];
  const faqHeadingIdx = list.findIndex(
    (b) => b.type === "heading" && Number(b.level ?? 2) === 2 && /^(پرسش|سؤال|سوال)/.test(String(b.text ?? "").trim()),
  );
  if (faqHeadingIdx === -1) {
    return [...list, ...beforeFaqBlocks, ...extraFaqBlocks];
  }
  const nextH2AfterFaq = list.findIndex(
    (b, idx) => idx > faqHeadingIdx && b.type === "heading" && Number(b.level ?? 2) === 2,
  );
  const faqInsertIdx = nextH2AfterFaq === -1 ? list.length : nextH2AfterFaq;
  return [
    ...list.slice(0, faqHeadingIdx),
    ...beforeFaqBlocks,
    ...list.slice(faqHeadingIdx, faqInsertIdx),
    ...extraFaqBlocks,
    ...list.slice(faqInsertIdx),
  ];
}

const REFERENCES_1406_MATRIX_BLOCKS: PublicArticleRecord["contentBlocks"] = [
  {
    type: "heading",
    level: 2,
    text: "اینفوگرافیک و ماتریس انتخاب منبع کنکور ارشد کامپیوتر ۱۴۰۶ (مرجع، کمک‌آموزشی و جزوه رایگان)",
  },
  {
    type: "image",
    src: "/brand/infographics/manabe-konkur-arshad-computer-1406.png",
    width: 1200,
    height: 675,
    alt: "اینفوگرافیک بهترین منابع کنکور ارشد کامپیوتر ۱۴۰۶ برای هر ۱۱ درس کد ۱۲۷۷",
    caption: "نقشهٔ سریع بهترین منابع دانشگاهی، جزوه‌ها و بانک تست برای تمام ۱۱ درس کنکور ارشد کامپیوتر ۱۴۰۶.",
  },
  {
    type: "text",
    text: "در جدول زیر همهٔ ۱۱ درس رسمی مجموعهٔ ۱۲۷۷ (مهندسی و علم کامپیوتر ۱۴۰۶) به تفکیک سه بستهٔ ضریب‌دار کنار هم آمده‌اند تا دقیق ببینی در هر درس کتاب مرجع دانشگاهی، کتاب کمک‌آموزشی کنکوری رایج بازار ایران (زیر ذره‌بین، پوران پژوهش، مدرسان شریف، نگاه دانش، پارسه) و جزوه/بانک تست رایگان چه تفاوتی دارند:",
  },
  {
    type: "table",
    headers: ["درس رسمی ۱۴۰۶", "بسته و ضریب", "کتاب مرجع دانشگاهی", "کتاب کمک‌آموزشی رایج ایران و توصیهٔ عملی ۱۴۰۶"],
    rows: [
      ["زبان عمومی و تخصصی انگلیسی", "زبان (ضریب ۱)", "منبع مرجع واحدی ندارد", "زبان عمومی و تخصصی زیر ذره‌بین / سری عمران + فلش‌کارت رایگان ۱۲۰ واژهٔ پرتکرار و درک مطلب کنکور ۱۳۹۵–۱۴۰۵"],
      ["ریاضیات گسسته", "ریاضیات (ضریب ۲)", "Discrete Mathematics، کنت روزن", "گسسته بهروز بابایی (پوران پژوهش) یا مدرسان شریف؛ فصل‌های گراف، شمارش و بازگشتی را مستقیم با تست ببند"],
      ["آمار و احتمال مهندسی", "ریاضیات (ضریب ۲)", "A First Course in Probability، شلدون راس", "آمار و احتمال مقصود پورطاهری یا طورانی (پارسه/پوران) + تمرین احتمال شرطی، بیز و متغیرهای تصادفی"],
      ["جبر خطی (جدید ۱۴۰۶)", "ریاضیات (ضریب ۲)", "Linear Algebra، گیلبرت استرنگ یا دیوید لی", "جزوه‌های کنکوری جبر خطی یا پوران/مدرسان + تمرین ماتریس، دترمینان، فضای برداری و مقادیر ویژه در بانک تست"],
      ["مبانی کامپیوتر و برنامه‌سازی (جدید ۱۴۰۶)", "تخصصی (ضریب ۴)", "C How to Program، دایتل (یا کرنیگان و ریچی)", "جزوهٔ کنکوری C/C++ و کتاب تست برنامه‌سازی (پوران/مدرسان) + ردگیری عملی اشاره‌گر، آرایه و بازگشت"],
      ["مدارهای منطقی", "تخصصی (ضریب ۴)", "Digital Design، موریس مانو", "مدار منطقی پورصمدی (پوران پژوهش) یا مقصودلو/مدرسان + تمرین جدول کارنو، مدارهای ترکیبی و فلیپ‌فلاپ‌ها"],
      ["معماری کامپیوتر", "تخصصی (ضریب ۴)", "مانو + پترسون و هنسی", "معماری کامپیوتر حقیقت (نگاه دانش) یا پوران پژوهش؛ روی پایپ‌لاین و حافظهٔ نهان (Cache) از پترسون تمرکز کن"],
      ["داده‌ساختارها و الگوریتم‌ها", "تخصصی (ضریب ۴)", "Introduction to Algorithms (CLRS)، کورمن", "دوره و جزوهٔ درس‌نامه و حل تست کنکور کامپیوتر یا پوران (بهراد/خشرو/مقیمی) + حل تست‌های ۱۳۸۶–۱۴۰۵"],
      ["نظریهٔ زبان‌ها و ماشین‌ها", "تخصصی (ضریب ۴)", "پیتر لینز یا مایکل سیپسر", "دوره و جزوهٔ نظریهٔ زبان‌ها (یا پوران/مقیمی)؛ کم‌حجم‌ترین و پربازده‌ترین درس ضریب ۴ با تمرین DFA/CFG/تورینگ"],
      ["سیستم‌های عامل", "تخصصی (ضریب ۴)", "Operating System Concepts، سیلبرشاتز (ویرایش ۱۰)", "جزوهٔ سیستم‌عامل کنکور کامپیوتر یا کتاب حقیقت (نگاه دانش) + تمرین زمان‌بندی CPU، همگام‌سازی و حافظهٔ مجازی"],
      ["هوش مصنوعی", "تخصصی (ضریب ۴)", "AI: A Modern Approach، راسل و نورویگ", "هوش مصنوعی سه دهی (پوران پژوهش) یا مدرسان شریف + تمرکز بر جست‌وجوی A*، بازی‌ها، CSP، منطق و ML"],
    ],
  },
  {
    type: "heading",
    level: 2,
    text: "چینش هوشمند منابع بر اساس سطح داوطلب (از صفر، متوسط و جمع‌بندی)",
  },
  {
    type: "table",
    headers: ["وضعیت فعلی داوطلب", "بهترین ترکیب منبع ۱۴۰۶", "اشتباه رایج که باید پرهیز کرد"],
    rows: [
      ["شروع از صفر (۶ تا ۱۲ ماه فرصت)", "درس‌نامهٔ منظم یا دورهٔ ویدیویی + بانک تست فصل‌به‌فصل برای ۶ درس اصلی ضریب ۴ + ۲ درس ریاضی", "خریدن ۱۱ کتاب قطور مرجع و نصفه‌کاره رها کردن آن‌ها در پاییز"],
      ["پایهٔ دانشگاهی متوسط (۳ تا ۶ ماه)", "جزوهٔ خلاصهٔ کنکوری + حل تشریحی تست‌های ۱۳۹۵ تا ۱۴۰۵ + تمرکز ویژه روی جبر خطی و مبانی C/C++", "تکرار خواندن تئوری بدون تست زمان‌دار و تحلیل غلط‌ها"],
      ["جمع‌بندی زیر ۹۰ روز یا داوطلب شاغل", "تقلب‌نامه‌های خلاصه + ۵ درس پربازده‌تر از /subject-planner + آزمون‌های جامع ۱۳۹۹ تا ۱۴۰۵", "وسواس روی همهٔ ۱۱ درس و رسیدن به درصد ۱۵–۲۰ پراکنده در همه"],
    ],
  },
  {
    type: "link_group",
    items: [
      { label: "مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶ (جدول ۱-۲-۴ و ابزارهای رایگان)", href: "/" },
      { label: "دوره‌های کامل درس‌نامه و حل تست کنکور ارشد کامپیوتر", href: "/courses" },
      { label: "۱۶ فیلم آموزشی رایگان (ساختمان داده، الگوریتم و نظریه)", href: "/free-videos" },
      { label: "بانک تست فصل‌به‌فصل ۸٬۱۲۳ سؤال کنکور", href: "/questions/subjects" },
      { label: "بانک رایگان ۱۲۰ واژهٔ پرتکرار زبان + فلش‌کارت", href: "/english-vocab" },
      { label: "پوستر چاپی A4 نقشهٔ دروس و منابع ۱۴۰۶ (PDF رایگان)", href: "/poster-1406" },
      { label: "بودجه‌بندی ۱۷ سالهٔ کنکور ارشد کامپیوتر ۱۴۰۶", href: "/budget" },
      { label: "تخمین رتبه رایگان با ضرایب ۱-۲-۴", href: "/rank-calculator/master-computer-engineering" },
    ],
  },
];

const REFERENCES_1406_EXTRA_FAQS: PublicArticleRecord["contentBlocks"] = [
  {
    type: "heading",
    level: 3,
    text: "بهترین منابع دروس جدید کنکور ارشد کامپیوتر ۱۴۰۶ (جبر خطی و مبانی برنامه‌سازی) چیست؟",
  },
  {
    type: "text",
    text: "برای جبر خطی (در بستهٔ ریاضیات با ضریب ۲) کتاب‌های گیلبرت استرنگ یا دیوید لی و تمرین فصل‌های ماتریس، دترمینان، فضاهای برداری، تبدیل خطی و مقادیر ویژه مرجع استاندارد هستند. برای مبانی کامپیوتر و برنامه‌سازی (در بستهٔ تخصصی با ضریب ۴) تسلط روی کتاب‌های پایهٔ C/C++ مانند دایتل یا کرنیگان و ریچی همراه با حل تست‌های ردگیری کد، اشاره‌گر و بازگشت بهترین مسیر است.",
  },
  {
    type: "heading",
    level: 3,
    text: "تفاوت منابع مجموعهٔ ۱۲۷۷ مهندسی کامپیوتر با مجموعهٔ ۱۲۷۶ فناوری اطلاعات در ۱۴۰۶ چیست؟",
  },
  {
    type: "text",
    text: "در مجموعهٔ ۱۲۷۷ (مهندسی کامپیوتر) درس‌های جبر خطی، مدار منطقی، معماری کامپیوتر و نظریهٔ زبان‌ها حضور دارند و شبکه‌های کامپیوتری و پایگاه داده حذف شده‌اند؛ اما در مجموعهٔ ۱۲۷۶ (فناوری اطلاعات) منابع شبکه (کوروس و راس) و پایگاه داده (سیلبرشاتز یا الماسری) جزو بستهٔ تخصصی با ضریب ۴ باقی مانده‌اند و جبر خطی و معماری در آزمون نیستند.",
  },
];

function withArticleSeoOverride(article: PublicArticleRecord): PublicArticleRecord {
  const override = ARTICLE_SEO_OVERRIDES[article.slug];
  const quickOverride = ARTICLE_QUICK_ANSWER_OVERRIDES[article.slug];
  const titleOverride =
    article.slug === "master-computer-references-1406"
      ? { title: "منابع کنکور ارشد کامپیوتر ۱۴۰۶؛ کتاب مرجع، جزوه و منابع رایگان ۱۱ درس" }
      : {};
  const withSeo: PublicArticleRecord = {
    ...article,
    ...(override ?? {}),
    ...titleOverride,
    ...(quickOverride && (!article.quickAnswer || article.quickAnswer.trim().length < 160)
      ? { quickAnswer: quickOverride }
      : {}),
  };
  if (withSeo.slug !== "master-computer-references-1406") return withSeo;
  const alreadyEnriched = (withSeo.contentBlocks ?? []).some(
    (b) => b.type === "heading" && String(b.text ?? "").includes("ماتریس انتخاب منبع کنکور ارشد کامپیوتر ۱۴۰۶"),
  );
  if (alreadyEnriched) return withSeo;
  return {
    ...withSeo,
    contentBlocks: insertBeforeFaqAndAppendFaqs(
      withSeo.contentBlocks,
      REFERENCES_1406_MATRIX_BLOCKS,
      REFERENCES_1406_EXTRA_FAQS,
    ),
  };
}

async function loadArticleFallbackImage(article: PublicArticleRecord) {
  if (articleShareImage(article)) return undefined;
  const direct = articleFallbackShareImage(article.slug, article.title);
  if (direct) return direct;
  const effectiveSubjects = effectiveArticleSubjectCodes(article);
  if (effectiveSubjects.length === 0) return undefined;
  return resolveArticleFallbackShareImage(
    article,
    await loadSubjectShareImages(),
    effectiveSubjects,
    subjectTitleBySlug,
  );
}

export async function generateMetadata({ params: pendingParams }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await pendingParams;
  const result = await loadArticle(params.slug);
  if (result.article) {
    const article = withArticleSeoOverride(result.article);
    const fallbackImage = await loadArticleFallbackImage(article);
    return pageMetadata({
      title: article.seoTitle ?? article.title,
      description: article.seoDescription ?? article.summary,
      path: publicArticlePath(article),
      type: "article",
      publishedTime: article.publishedAt,
      modifiedTime: article.reviewedAt,
      image: articleShareImage(article) ?? fallbackImage,
    });
  }
  const legacy = findEditorialPage(params.slug);
  if (legacy && articles.some((item) => item.slug === params.slug)) {
    return pageMetadata({
      title: legacy.title,
      description: legacy.description,
      path: `/articles/${legacy.slug}`,
      type: "article",
      publishedTime: editorialDateIso(legacy.publishedAt),
      modifiedTime: legacy.reviewer === "در انتظار بازبینی انسانی" ? undefined : (legacy.reviewedAtIso ?? editorialDateIso(legacy.reviewedAt)),
    });
  }
  return {};
}

async function relatedContent(article: PublicArticleRecord, editorialLinks: RelatedPublicItem[]) {
  const syllabusSubjects = syllabusSubjectsForArticle(article);
  const [subjects, topics, catalog, statsEntries] = await Promise.all([
    apiGetPublic<TaxonomyEntry[]>("/subjects", cached).catch(() => []),
    apiGetPublic<TaxonomyEntry[]>("/topics", cached).catch(() => []),
    apiGetPublic<RelatedArticleCandidate[]>("/articles?view=summary", cached).catch(() => []),
    Promise.all(
      syllabusSubjects.map(async (subjectCode) => {
        const stats = await apiGetPublic<SubjectChapterStats>(
          `/questions/chapter-stats?subjectCode=${encodeURIComponent(subjectCode)}`,
          cached,
        ).catch(() => null);
        return [subjectCode, stats] as const;
      }),
    ),
  ]);
  const enrichedArticle = withEffectiveArticleTaxonomy(article);
  const enrichedCatalog = (catalog ?? []).map((item) => withEffectiveArticleTaxonomy(item));
  const topicHubs = relatedTopicItemsForArticle(enrichedArticle, new Map(statsEntries), 4);
  const combined: RelatedPublicItem[] = [
    ...editorialLinks,
    ...relatedTaxonomyItems(enrichedArticle, subjects ?? [], topics ?? []),
    ...topicHubs,
    ...relatedArticleItems(enrichedArticle, enrichedCatalog, 4),
  ];
  const seen = new Set<string>([publicArticlePath(article)]);
  return {
    related: combined.filter((item) => !seen.has(item.href) && Boolean(seen.add(item.href))),
    series: readingSeries(article.slug, withoutMergedArticles(catalog ?? [])),
  };
}

const AI_ADMISSION_LINKS: RelatedPublicItem[] = [
  {
    href: "/report-cards",
    title: "بانک ۱٬۹۸۲ کارنامهٔ واقعی ارشد کامپیوتر ۱۴۰۴ و ۱۴۰۵",
    label: "کارنامه‌های واقعی",
    summary: "جدول میانهٔ درصد ۵ بازهٔ رتبه و رتبهٔ قبولی ۲۸ رشته‌محل دولتی از جمله هوش مصنوعی شریف، تهران و امیرکبیر.",
  },
  {
    href: "/programs",
    title: "بانک ۶۸۵ کد رشته‌محل و ۶٬۸۹۰ ظرفیت رسمی ارشد ۱۴۰۵",
    label: "ظرفیت‌ها",
    summary: "فیلتر سریع ظرفیت روزانه، شبانه، مجازی و غیرانتفاعی هوش مصنوعی در تمام دانشگاه‌های ایران.",
  },
  {
    href: "/guides/master-ai-references-and-guide-1406",
    title: "منابع و معرفی گرایش ارشد هوش مصنوعی ۱۴۰۶ (۱٬۶۷۱ ظرفیت)",
    label: "منابع هوش مصنوعی",
    summary: "جدول منابع هر ۱۱ درس با ضرایب ۱-۲-۴ و مقایسهٔ ظرفیت روزانهٔ دانشگاه‌های برتر در هوش مصنوعی.",
  },
  {
    href: "/guides/best-and-hardest-computer-master-orientations-1406",
    title: "بهترین و سخت‌ترین گرایش ارشد کامپیوتر ۱۴۰۶ بر اساس آمار واقعی",
    label: "مقایسهٔ گرایش‌ها",
    summary: "مقایسهٔ سختی قبولی و بازار کار هوش مصنوعی در برابر نرم‌افزار، علم داده، رایانش امن و معماری.",
  },
  {
    href: "/rank-calculator/master-computer-engineering",
    title: "تخمین رتبه رایگان ارشد کامپیوتر ۱۴۰۶ با درصد و معدل",
    label: "تخمین رتبه",
    summary: "ببین با درصدهای فعلی‌ات شانس قبولی در هوش مصنوعی کدام دانشگاه را داری.",
  },
  {
    href: "/percent-calculator",
    title: "ماشین‌حساب درصد نمرهٔ منفی و هدف‌گذاری تست خالص ۱۴۰۶",
    label: "محاسبهٔ درصد",
    summary: "حساب کن برای رسیدن به میانگین قبولی هوش مصنوعی شریف یا تهران چند تست خالص نیاز داری.",
  },
  {
    href: "/study-planner",
    title: "برنامه‌ریز مطالعه و روزشمار کنکور ارشد کامپیوتر ۱۴۰۶",
    label: "برنامه‌ریز ۱۴۰۶",
    summary: "ساعت مطالعهٔ هفتگی هر ۱۱ درس را برای هدف رتبهٔ هوش مصنوعی تنظیم و چاپ PDF کن.",
  },
  {
    href: "/universities",
    title: "مقایسهٔ دانشگاه‌های ارشد کامپیوتر ۱۴۰۶ و بازهٔ رتبهٔ قبولی",
    label: "دانشگاه‌ها",
    summary: "جدول مقایسهٔ شریف، تهران، امیرکبیر، علم‌وصنعت، بهشتی، دولتی استان‌ها و آزاد.",
  },
  {
    href: "/gpa-calculator",
    title: "محاسبه‌گر اثر ۲۰٪ معدل و جبران با تست در کنکور ۱۴۰۶",
    label: "اثر معدل",
    summary: "بسنج معدل کارشناسی‌ات چه تأثیری روی شانس قبولی هوش مصنوعی دارد.",
  },
];

/**
 * Curated internal links from our top-traffic GSC articles and crawled-not-indexed
 * practice articles into flagship hubs (/report-cards, /programs, /english-vocab,
 * /phd, /percent-calculator) and queued high-intent pages.
 */
const HIGH_TRAFFIC_HUB_LINKS: Record<string, RelatedPublicItem[]> = {
  "sharif-tehran-amirkabir-comparison": [
    {
      href: "/",
      title: "مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶ (دروس ۱-۲-۴، ۸٬۱۲۳ تست و ابزارها)",
      label: "کنکور ارشد کامپیوتر",
      summary: "نقشهٔ کامل دروس ۱۴۰۶، تخمین رتبه، کارنامه‌ها و برنامه‌ریز مطالعه بدون ثبت‌نام.",
    },
    {
      href: "/universities",
      title: "راهنمای جامع دانشگاه‌های کنکور ارشد کامپیوتر ۱۴۰۶ (۲۶ مقایسه و پروفایل)",
      label: "مرجع دانشگاه‌ها",
      summary: "مقایسهٔ یکپارچهٔ شریف، تهران، امیرکبیر، علم‌وصنعت، بهشتی، قطب‌های استانی و آزاد.",
    },
    {
      href: "/guides/amirkabir-vs-iust-vs-beheshti-computer-master",
      title: "مقایسهٔ امیرکبیر، علم و صنعت و شهید بهشتی در ارشد کامپیوتر ۱۴۰۶",
      label: "مقایسهٔ تهران",
      summary: "بررسی دقیق رتبهٔ قبولی، فضای آزمایشگاهی، پژوهش و مسیر اپلای سه قطب تهران.",
    },
    {
      href: "/report-cards",
      title: "بانک ۱٬۹۸۲ کارنامهٔ واقعی ارشد کامپیوتر ۱۴۰۴ و ۱۴۰۵",
      label: "کارنامه‌های واقعی",
      summary: "مقایسهٔ دقیق میانه و چارک رتبهٔ قبولی شریف، تهران و امیرکبیر در ۲۸ رشته‌محل دولتی.",
    },
    {
      href: "/programs",
      title: "جست‌وجوی ۶۸۵ کد رشته‌محل و ۶٬۸۹۰ ظرفیت رسمی ۱۴۰۵",
      label: "ظرفیت‌ها",
      summary: "ظرفیت دقیق روزانه، شبانه و پردیس دانشگاه‌های شریف، تهران، امیرکبیر و علم‌وصنعت.",
    },
    {
      href: "/articles/master-computer-admitted-ranks-full-table",
      title: "جدول کامل رتبهٔ قبولی دانشگاه‌ها و گرایش‌های ارشد کامپیوتر",
      label: "جدول رتبه قبولی",
      summary: "مرجع یکپارچهٔ آخرین رتبه و میانهٔ قبولی دانشگاه‌های دولتی تهران و مراکز استان.",
    },
    {
      href: "/guides/master-computer-pardis-sharif-tehran-amirkabir",
      title: "پردیس خودگردان و کیش شریف، تهران و امیرکبیر ۱۴۰۶",
      label: "پردیس خودگردان",
      summary: "ظرفیت، تفاوت رتبه با روزانه و شرایط ثبت‌نام پردیس دانشگاه‌های برتر تهران.",
    },
    {
      href: "/articles/master-without-exam-top-students",
      title: "پذیرش ارشد کامپیوتر بدون کنکور (استعداد درخشان) ۱۴۰۶",
      label: "استعداد درخشان",
      summary: "شرایط معدل و رتبهٔ الف دانشگاه‌های شریف، تهران و امیرکبیر در سهمیهٔ بدون آزمون.",
    },
    {
      href: "/phd",
      title: "مرجع کنکور دکتری کامپیوتر ۱۴۰۶ (ضرایب ۱-۵-۵ و ۱۷۷ دفترچه)",
      label: "کنکور دکتری ۱۴۰۶",
      summary: "محاسبه‌گر نمرهٔ کتبی و مصاحبهٔ ۵۰/۵۰ برای ادامهٔ تحصیل در دانشگاه‌های برتر.",
    },
  ],
  "konkur-1405-computer-engineering-solutions": [
    {
      href: "/percent-calculator",
      title: "ماشین‌حساب درصد نمرهٔ منفی و میانگین وزنی ۱۴۰۶ (۱-۲-۴)",
      label: "محاسبهٔ درصد",
      summary: "پس از تصحیح دفترچهٔ ۱۴۰۵، درصد واقعی هر درس و میانگین وزنی ۱۴۰۶ را حساب کن.",
    },
    {
      href: "/report-cards",
      title: "کارنامه کنکور ارشد کامپیوتر ۱۴۰۵ و ۱۴۰۴ (۱٬۹۸۲ کارنامه)",
      label: "کارنامهٔ ۱۴۰۵",
      summary: "درصدهایت در آزمون ۱۴۰۵ را مستقیم با میانهٔ رتبه‌های ۱ تا ۳۰، ۳۱ تا ۱۰۰ و ۱۰۱ تا ۳۰۰ بسنج.",
    },
    {
      href: "/articles/konkur-1405-english-solutions",
      title: "پاسخ تشریحی سؤالات زبان کنکور ارشد کامپیوتر ۱۴۰۵",
      label: "پاسخ زبان ۱۴۰۵",
      summary: "تحلیل کامل تست‌های واژگان، کلوزتست و درک مطلب دفترچهٔ ۱۴۰۵.",
    },
    {
      href: "/english-vocab",
      title: "بانک ۱۲۰ واژهٔ پرتکرار زبان کنکور کامپیوتر + فلش‌کارت رایگان",
      label: "واژگان زبان",
      summary: "مرور فاصله‌دار واژگان کلیدی و پرتکرار زبان عمومی و تخصصی ارشد و دکتری.",
    },
    {
      href: "/",
      title: "مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶ (دروس ۱-۲-۴ و ۱۳ ابزار رایگان)",
      label: "کنکور ارشد کامپیوتر",
      summary: "نقطهٔ شروع کنکور ارشد کامپیوتر ۱۴۰۶، تخمین رتبه، اثر معدل و برنامه‌ریز مطالعه.",
    },
    {
      href: "/gpa-calculator",
      title: "محاسبه‌گر اثر ۲۰٪ معدل و تراز تقریبی ۱-۲-۴ کنکور ۱۴۰۶",
      label: "اثر معدل و تراز",
      summary: "اثر معدل کارشناسی و تعداد تست خالص لازم برای جبران آن را دقیق محاسبه کن.",
    },
    {
      href: "/subject-planner",
      title: "سازندهٔ ترکیب درصد و استراتژی حذف درس کنکور ارشد کامپیوتر ۱۴۰۶",
      label: "استراتژی حذف درس",
      summary: "پس از حل دفترچهٔ ۱۴۰۵ بسنج روی کدام دروس ضریب ۴ و ۲ سرمایه‌گذاری کنی تا به رتبهٔ هدفت برسی.",
    },
    {
      href: "/selection-simulator",
      title: "شبیه‌ساز انتخاب رشته ارشد کامپیوتر ۱۴۰۶ (بر پایهٔ ۱٬۹۸۲ کارنامه)",
      label: "شبیه‌ساز انتخاب رشته",
      summary: "رتبه‌ات را وارد کن و دانشگاه‌های مطمئن، منطقی و خوش‌بینانه را ببین.",
    },
    {
      href: "/guides/which-subjects-to-skip-in-master-computer-1406",
      title: "کدام درس‌ها را در کنکور ارشد کامپیوتر ۱۴۰۶ حذف کنیم؟ (جدول بازده)",
      label: "بازده ۱۱ درس",
      summary: "مقایسهٔ نسبت درصد به زمان مطالعه برای هر ۱۱ درس رسمی مجموعهٔ ۱۲۷۷.",
    },
    {
      href: "/guides/master-computer-engineering-1406",
      title: "راهنمای مجموعه ۱۲۷۷ ارشد مهندسی کامپیوتر ۱۴۰۶؛ دروس، ضرایب و منابع",
      label: "مجموعهٔ ۱۲۷۷",
      summary: "تطبیق کامل دفترچهٔ ۱۴۰۵ با تغییرات و ضرایب جدید ۱-۲-۴ کنکور ۱۴۰۶.",
    },
  ],
  "master-computer-engineering-capacity-1405": [
    {
      href: "/programs",
      title: "جست‌وجوگر تعاملی ۶۸۵ کد رشته‌محل و ۶٬۸۹۰ ظرفیت ارشد ۱۴۰۵",
      label: "بانک کدها",
      summary: "فیلتر کامل ظرفیت‌ها بر اساس گرایش، دانشگاه، شهر، دوره و جنسیت.",
    },
    {
      href: "/report-cards",
      title: "بانک ۱٬۹۸۲ کارنامهٔ واقعی و میانهٔ ۲۸ رشته‌محل قبولی",
      label: "کارنامه‌های واقعی",
      summary: "ببین هر بازهٔ ظرفیت در کارنامه‌های واقعی با چه رتبه و درصدی پر شده است.",
    },
    {
      href: "/guides/master-computer-period-types-comparison-1406",
      title: "مقایسهٔ ۶ دورهٔ روزانه، شبانه، پردیس، آزاد، پیام‌نور و غیرانتفاعی",
      label: "مقایسهٔ دوره‌ها",
      summary: "تحلیل شهریه، محرومیت، اعتبار مدرک و شانس قبولی هر دوره در ارشد ۱۴۰۶.",
    },
    {
      href: "/guides/master-computer-azad-university",
      title: "رتبه و تراز قبولی ارشد کامپیوتر دانشگاه آزاد ۱۴۰۶",
      label: "دانشگاه آزاد",
      summary: "راهنمای واحدهای علوم‌تحقیقات، تهران مرکز، جنوب، شمال، کرج و نجف‌آباد.",
    },
    {
      href: "/articles/master-computer-rank-100-report-card",
      title: "کارنامهٔ رتبهٔ ۱۰۰ کنکور ارشد کامپیوتر (درصد و قبولی)",
      label: "کارنامهٔ رتبه ۱۰۰",
      summary: "درصدهای واقعی لازم برای تثبیت رتبهٔ دو رقمی و اوایل سه رقمی در ۱۲۷۷.",
    },
    {
      href: "/articles/master-computer-rank-300-report-card",
      title: "کارنامهٔ رتبهٔ ۳۰۰ کنکور ارشد کامپیوتر (درصد و قبولی)",
      label: "کارنامهٔ رتبه ۳۰۰",
      summary: "مرز دقیق درصدها برای قبولی در دانشگاه‌های دولتی برتر تهران.",
    },
  ],
  "small-orientations-bioinformatics-algorithms-data-science": [
    {
      href: "/guides/master-bioinformatics-orientation-1406",
      title: "معرفی و قبولی گرایش بیوانفورماتیک ارشد کامپیوتر (شریف و امیرکبیر)",
      label: "بیوانفورماتیک ۱۴۰۶",
      summary: "ظرفیت رسمی، دروس دانشگاهی، بازار کار پژوهشی و میانهٔ رتبهٔ قبولی.",
    },
    {
      href: "/guides/master-data-science-and-data-mining-1406",
      title: "ارشد علم داده و داده‌کاوی ۱۴۰۶ در مجموعه‌های ۱۲۷۷ و ۱۲۰۹",
      label: "علم داده ۱۴۰۶",
      summary: "مقایسهٔ گرایش‌های علم داده و داده‌کاوی در مهندسی و علوم کامپیوتر.",
    },
    {
      href: "/programs",
      title: "جست‌وجوی کدها و ظرفیت‌های بیوانفورماتیک، الگوریتم و علم داده",
      label: "۶۸۵ کدرشته‌محل",
      summary: "فیلتر فوری کدهای رسمی این سه گرایش در دفترچهٔ سازمان سنجش.",
    },
    {
      href: "/report-cards",
      title: "کارنامه‌های واقعی پذیرفته‌شدگان ۲۸ رشته‌محل ارشد کامپیوتر",
      label: "۱٬۹۸۲ کارنامه",
      summary: "جدول میانه و چارک‌های P25–P75 از جمله بیوانفورماتیک شریف (میانهٔ ۶۶).",
    },
  ],
  "data-structures-practice-linked-lists-hashing": [
    {
      href: "/guides/trees-heaps-hashing-and-recurrences-konkur-guide",
      title: "جمع‌بندی درخت‌ها (BST/AVL/RB)، هیپ، جداول هش و روابط بازگشتی",
      label: "جمع‌بندی ساختمان داده",
      summary: "جدول پیچیدگی زمانی، ضریب بار هش، خوشه‌بندی و ۵ اشتباه رایج کنکور ۱۴۰۶.",
    },
    {
      href: "/guides/clrs-algorithms-and-data-structures-konkur-roadmap",
      title: "راهنمای فصل‌به‌فصل کتاب CLRS (کورمن) برای کنکور ارشد ۱۴۰۶",
      label: "نقشهٔ CLRS",
      summary: "کدام ۱۱ فصل CLRS بیش از ۸۵٪ تست‌های ساختمان داده و الگوریتم را می‌سازند؟",
    },
    {
      href: "/questions/subjects/data-structures-algorithms",
      title: "بانک تست فصل‌به‌فصل ساختمان داده و الگوریتم با پاسخ تشریحی",
      label: "بانک تست",
      summary: "تمرین تست‌های طبقه‌بندی‌شدهٔ لیست پیوندی، درخت و هش از کنکورهای واقعی.",
    },
    {
      href: "/percent-calculator",
      title: "ماشین‌حساب درصد نمرهٔ منفی و هدف‌گذاری تست خالص ۱۴۰۶",
      label: "محاسبهٔ درصد",
      summary: "اثر هر تست خالص ساختمان داده (ضریب ۴) روی میانگین وزنی ۱۴۰۶ را بسنج.",
    },
  ],
  "algorithm-practice-sorting-and-order-statistics": [
    {
      href: "/guides/clrs-algorithms-and-data-structures-konkur-roadmap",
      title: "راهنمای فصل‌به‌فصل کتاب CLRS (کورمن) برای کنکور ارشد ۱۴۰۶",
      label: "نقشهٔ CLRS",
      summary: "اولویت‌بندی فصل‌های مرتب‌سازی، آماره‌های ترتیبی، DP و گراف در کورمن.",
    },
    {
      href: "/guides/dynamic-programming-and-dijkstra-konkur-guide",
      title: "جمع‌بندی برنامه‌ریزی پویا (DP) و الگوریتم دایکسترا برای کنکور",
      label: "جمع‌بندی الگوریتم",
      summary: "جدول الگوریتم‌های حریصانه، کوتاه‌ترین مسیر و اشتباهات رایج طراحی الگوریتم.",
    },
    {
      href: "/questions/subjects/data-structures-algorithms",
      title: "بانک تست فصل‌به‌فصل داده‌ساختارها و الگوریتم‌ها با پاسخ تشریحی",
      label: "بانک تست",
      summary: "تست‌های زمان‌دار مرتب‌سازی سریع، ادغام، هیپ و انتخاب خطی.",
    },
    {
      href: "/report-cards",
      title: "کارنامه کنکور ارشد کامپیوتر ۱۴۰۴ و ۱۴۰۵ (۱٬۹۸۲ کارنامهٔ واقعی)",
      label: "کارنامه‌های واقعی",
      summary: "ببین رتبه‌های زیر ۱۰۰ در بستهٔ ساختمان داده و الگوریتم چه درصدی زده‌اند.",
    },
  ],
  "informed-search-konkur-tests": [
    {
      href: "/guides/russell-norvig-ai-and-linz-automata-konkur-roadmap",
      title: "راهنمای فصل‌به‌فصل کتاب هوش مصنوعی راسل-نورویگ برای کنکور ۱۴۰۶",
      label: "نقشهٔ راسل-نورویگ",
      summary: "فصل‌های پرتست جست‌وجوی آگاهانه، A*، بازی، CSP، منطق و شبکه‌های بیزی.",
    },
    {
      href: "/questions/subjects/artificial-intelligence",
      title: "بانک تست فصل‌به‌فصل هوش مصنوعی با پاسخ تشریحی کامل",
      label: "بانک تست هوش",
      summary: "تمرین فصل‌به‌فصل سؤالات A*، هرس آلفا-بتا و ارضای محدودیت.",
    },
    {
      href: "/guides/master-ai-references-and-guide-1406",
      title: "منابع و معرفی گرایش ارشد هوش مصنوعی ۱۴۰۶ (۱٬۶۷۱ ظرفیت)",
      label: "ارشد هوش مصنوعی",
      summary: "مسیر کامل قبولی در هوش مصنوعی با ضرایب جدید ۱-۲-۴.",
    },
    {
      href: "/report-cards",
      title: "بانک ۱٬۹۸۲ کارنامهٔ واقعی و رتبهٔ قبولی هوش مصنوعی دانشگاه‌ها",
      label: "کارنامه‌های واقعی",
      summary: "میانهٔ رتبه و درصد واقعی قبولی هوش مصنوعی شریف، تهران، امیرکبیر و علم‌وصنعت.",
    },
  ],
  "admitted-ranks-by-university": [
    {
      href: "/report-cards",
      title: "بانک ۱٬۹۸۲ کارنامهٔ واقعی ارشد کامپیوتر ۱۴۰۴ و ۱۴۰۵",
      label: "کارنامه‌های واقعی",
      summary: "جدول کامل میانه و چارک رتبهٔ قبولی ۲۸ رشته‌محل دولتی و درصد ۵ بازهٔ رتبه.",
    },
    {
      href: "/programs",
      title: "جست‌وجوی ۶۸۵ کد رشته‌محل و ۶٬۸۹۰ ظرفیت رسمی ارشد ۱۴۰۵",
      label: "۶۸۵ کد رسمی",
      summary: "فیلتر ظرفیت روزانه، شبانه، پردیس، مجازی و غیرانتفاعی بر اساس شهر و دانشگاه.",
    },
    {
      href: "/articles/exam-1405-analysis",
      title: "تحلیل کامل کنکور ارشد کامپیوتر ۱۴۰۵ و مقایسهٔ دشواری دروس",
      label: "تحلیل ۱۴۰۵",
      summary: "ببین تراز و درصدهای ۱۴۰۵ نسبت به ۱۴۰۴ چه تغییری داشته و برای ۱۴۰۶ چه معنی دارد.",
    },
    {
      href: "/study-planner",
      title: "برنامه‌ریز مطالعه و روزشمار کنکور کامپیوتر ۱۴۰۶ (رایگان)",
      label: "برنامه‌ریز ۱۴۰۶",
      summary: "ساعت مطالعهٔ هفتگی هر ۱۱ درس را مطابق رتبهٔ هدف دانشگاه دلخواهت بساز.",
    },
  ],
  "admissions-1404-by-university": [
    {
      href: "/report-cards",
      title: "بانک ۱٬۹۸۲ کارنامهٔ واقعی ۱۴۰۴ و ۱۴۰۵ (میانهٔ ۲۸ رشته‌محل)",
      label: "کارنامه‌های واقعی",
      summary: "مقایسهٔ یکپارچهٔ درصد و رتبهٔ قبولی ۱۴۰۴ کنار کارنامه‌های ۱۴۰۵.",
    },
    {
      href: "/articles/exam-1405-analysis",
      title: "تحلیل کنکور ارشد کامپیوتر ۱۴۰۵؛ کلید، دشواری و درصد قبولی",
      label: "تحلیل ۱۴۰۵",
      summary: "روند تغییرات دفترچه و کارنامه‌های سال جدید نسبت به آزمون ۱۴۰۴.",
    },
    {
      href: "/rank-calculator/master-computer-engineering",
      title: "تخمین رتبه رایگان ارشد کامپیوتر ۱۴۰۶ با ضرایب ۱-۲-۴",
      label: "تخمین رتبه",
      summary: "ببین با درصدهای فعلی‌ات در کدام بازهٔ دانشگاهی قرار می‌گیری.",
    },
    {
      href: "/study-planner",
      title: "برنامه‌ریز هوشمند مطالعه و روزشمار کنکور ۱۴۰۶",
      label: "برنامه‌ریز ۱۴۰۶",
      summary: "تقسیم ساعت هفتگی بر اساس ضرایب جدید ۱۴۰۶ و زمان باقی‌مانده تا آزمون.",
    },
  ],
  "master-computer-sharif-admission": [
    {
      href: "/report-cards",
      title: "بانک ۱٬۹۸۲ کارنامهٔ واقعی و میانهٔ گرایش‌های دانشگاه شریف",
      label: "کارنامه‌های شریف",
      summary: "مقایسهٔ درصدهای رتبه‌های ۱ تا ۳۰ و ۳۱ تا ۱۰۰ در کارنامه‌های رسمی ۱۴۰۴ و ۱۴۰۵.",
    },
    {
      href: "/study-planner",
      title: "برنامه‌ریز مطالعهٔ هدف رتبهٔ زیر ۱۰۰ ارشد کامپیوتر ۱۴۰۶",
      label: "برنامه‌ریز زیر ۱۰۰",
      summary: "ساعت مطالعهٔ هفتگی و فازبندی تا ۱۶ اردیبهشت ۱۴۰۶ برای قبولی شریف و تهران.",
    },
    {
      href: "/percent-calculator",
      title: "ماشین‌حساب درصد نمرهٔ منفی و هدف‌گذاری تست خالص ۱۴۰۶",
      label: "هدف تست خالص",
      summary: "حساب کن برای میانگین ۵۵ تا ۶۰ درصد شریف دقیقاً چند تست خالص لازم است.",
    },
    {
      href: "/articles/exam-1405-analysis",
      title: "تحلیل کنکور ارشد کامپیوتر ۱۴۰۵ (کلید و دشواری دروس)",
      label: "تحلیل ۱۴۰۵",
      summary: "آمار سختی دروس در آخرین آزمون برگزارشده و تطبیق با سرفصل ۱۴۰۶.",
    },
  ],
  "night-and-parallel-admissions-report-cards": [
    {
      href: "/programs",
      title: "بانک ۶۸۵ کد رشته‌محل و ظرفیت شبانه، پردیس و مجازی ۱۴۰۵",
      label: "ظرفیت شبانه و پردیس",
      summary: "مشاهدهٔ ظرفیت دقیق نوبت دوم و پردیس خودگردان دانشگاه‌های تهران و مراکز استان.",
    },
    {
      href: "/guides/master-computer-period-types-comparison-1406",
      title: "مقایسهٔ ۶ دورهٔ روزانه، شبانه، پردیس، آزاد، پیام‌نور و غیرانتفاعی",
      label: "مقایسهٔ دوره‌ها",
      summary: "بررسی شهریه، قوانین محرومیت از آزمون سال بعد و تفاوت اعتبار مدرک.",
    },
    {
      href: "/report-cards",
      title: "کارنامه‌های واقعی ارشد کامپیوتر ۱۴۰۴ و ۱۴۰۵ (۱٬۹۸۲ کارنامه)",
      label: "کارنامه‌های واقعی",
      summary: "مقایسهٔ درصد لازم برای قبولی شبانه در برابر روزانه در ۲۸ رشته‌محل.",
    },
    {
      href: "/study-planner",
      title: "برنامه‌ریز مطالعهٔ ارشد کامپیوتر ۱۴۰۶ برای داوطلبان شاغل",
      label: "برنامه‌ریز ۱۴۰۶",
      summary: "تنظیم برنامهٔ ۱۸ تا ۳۰ ساعتهٔ هفتگی با اولویت دروس ضریب ۴.",
    },
  ],
  "regular-languages-dfa-nfa": [
    {
      href: "/guides/automata-cfg-pda-turing-decidability-konkur-guide",
      title: "جمع‌بندی بستار زبان‌های منظم و مستقل از متن + تصمیم‌پذیری",
      label: "جمع‌بندی نظریه",
      summary: "جدول کامل ویژگی‌های بستار، لم تزریق، ماشین تورینگ و اشتباهات رایج کنکور.",
    },
    {
      href: "/questions/subjects/automata",
      title: "بانک تست فصل‌به‌فصل نظریهٔ زبان‌ها و ماشین‌ها با پاسخ تشریحی",
      label: "بانک تست نظریه",
      summary: "تمرین تست‌های کنکور DFA، NFA، عبارات منظم و کمینه‌سازی ماشین.",
    },
    {
      href: "/courses/theory-of-automata-and-computation",
      title: "دورهٔ جامع نظریهٔ زبان‌ها و ماشین‌ها (ارشد و دکتری ۱۴۰۶)",
      label: "دورهٔ نظریه",
      summary: "آموزش کامل مبحث‌به‌مبحث با ۵ جلسهٔ نمونهٔ رایگان در سایت و یوتیوب.",
    },
    {
      href: "/study-planner",
      title: "برنامه‌ریز مطالعه و روزشمار کنکور کامپیوتر ۱۴۰۶",
      label: "برنامه‌ریز ۱۴۰۶",
      summary: "سهم هفتگی نظریهٔ زبان‌ها (ضریب ۴) را در کنار سایر دروس تخصصی تنظیم کن.",
    },
  ],
  "master-computer-ferdowsi-admission": [
    {
      href: "/universities",
      title: "راهنمای دانشگاه‌های کنکور ارشد کامپیوتر ۱۴۰۶ و مقایسهٔ رتبه قبولی",
      label: "مرجع دانشگاه‌ها",
      summary: "مقایسهٔ یکپارچهٔ فردوسی مشهد با شریف، تهران، صنعتی اصفهان، شیراز و تبریز.",
    },
    {
      href: "/guides/ferdowsi-vs-iut-vs-shiraz-vs-tabriz-computer-master",
      title: "مقایسهٔ فردوسی مشهد، صنعتی اصفهان، شیراز و تبریز در ارشد کامپیوتر",
      label: "قطب‌های استانی",
      summary: "تحلیل رتبهٔ قبولی، هیئت‌علمی، خوابگاه و بازار کار چهار دانشگاه برتر استانی.",
    },
    {
      href: "/guides/tehran-night-vs-provincial-day-computer-master-1406",
      title: "شبانهٔ تهران یا روزانهٔ شهرستان؟ تحلیل هزینه، خوابگاه و رزومه",
      label: "تصمیم انتخاب رشته",
      summary: "اگر بین روزانهٔ فردوسی مشهد و شبانهٔ دانشگاه‌های تهران مردد هستی این جدول را ببین.",
    },
    {
      href: "/report-cards",
      title: "بانک ۱٬۹۸۲ کارنامهٔ واقعی ارشد کامپیوتر (شامل فردوسی مشهد)",
      label: "کارنامه‌های واقعی",
      summary: "مقایسهٔ میانه و چارک رتبهٔ قبولی فردوسی مشهد با دانشگاه‌های تهران و اصفهان.",
    },
    {
      href: "/programs",
      title: "جست‌وجوی کد رشته‌محل‌ها و ظرفیت دانشگاه فردوسی مشهد",
      label: "ظرفیت فردوسی",
      summary: "تفکیک گرایش‌ها، ظرفیت روزانه و شبانه و شرایط پذیرش فردوسی مشهد.",
    },
    {
      href: "/study-planner",
      title: "برنامه‌ریز مطالعه و روزشمار کنکور کامپیوتر ۱۴۰۶",
      label: "برنامه‌ریز ۱۴۰۶",
      summary: "برنامهٔ شخصی‌شده تا ۱۶ اردیبهشت ۱۴۰۶ با خروجی قابل چاپ PDF.",
    },
  ],
  "master-computer-shiraz-admission": [
    {
      href: "/universities",
      title: "راهنمای دانشگاه‌های کنکور ارشد کامپیوتر ۱۴۰۶؛ رتبه قبولی و مقایسه",
      label: "مرجع دانشگاه‌ها",
      summary: "مقایسهٔ دانشگاه شیراز کنار فردوسی مشهد، صنعتی اصفهان، تبریز و قطب‌های تهران.",
    },
    {
      href: "/guides/ferdowsi-vs-iut-vs-shiraz-vs-tabriz-computer-master",
      title: "مقایسهٔ فردوسی مشهد، صنعتی اصفهان، شیراز و تبریز در ارشد کامپیوتر",
      label: "قطب‌های استانی",
      summary: "مقایسهٔ گرایش‌ها، ظرفیت روزانه و شبانه، فضای پژوهشی و رتبهٔ قبولی.",
    },
    {
      href: "/guides/master-computer-virtual-and-elearning-universities-1406",
      title: "ارشد کامپیوتر مجازی دولتی (از جمله دانشگاه شیراز و علم‌وصنعت)",
      label: "مجازی دولتی",
      summary: "بررسی شرایط، شهریه، اعتبار مدرک و شانس قبولی در دورهٔ الکترونیکی دانشگاه شیراز.",
    },
    {
      href: "/report-cards",
      title: "بانک ۱٬۹۸۲ کارنامهٔ واقعی ارشد کامپیوتر (۱۴۰۰ تا ۱۴۰۵)",
      label: "کارنامه‌های واقعی",
      summary: "جدول میانه و چارک درصد دروس در پنج بازهٔ رتبه و ۲۸ رشته‌محل دولتی.",
    },
    {
      href: "/gpa-calculator",
      title: "محاسبه‌گر اثر ۲۰٪ معدل و جبران با تست در کنکور ۱۴۰۶",
      label: "اثر معدل",
      summary: "تأثیر معدل کارشناسی روی رتبهٔ کل و مقایسهٔ دو کارنامهٔ آزمون آزمایشی.",
    },
  ],
  "master-secure-computing-admission-ranks": [
    {
      href: "/guides/master-secure-computing-and-forensics-1406",
      title: "معرفی گرایش رایانش امن و جرم‌یابی دیجیتال ۱۴۰۶؛ دروس و بازار کار",
      label: "رایانش امن ۱۴۰۶",
      summary: "بررسی کامل چارت درسی، ظرفیت دانشگاه‌ها، بازار کار امنیت و مسیر دکتری.",
    },
    {
      href: "/universities",
      title: "راهنمای دانشگاه‌های کنکور ارشد کامپیوتر ۱۴۰۶ و بازهٔ رتبه قبولی",
      label: "مرجع دانشگاه‌ها",
      summary: "فهرست و مقایسهٔ دانشگاه‌های ارائه‌دهندهٔ رایانش امن در تهران و مراکز استان.",
    },
    {
      href: "/programs",
      title: "جست‌وجوی ۶۸۵ کد رشته‌محل و ظرفیت‌های رسمی رایانش امن ۱۴۰۵",
      label: "ظرفیت رسمی",
      summary: "فیلتر فوری همهٔ دانشگاه‌های دارای گرایش رایانش امن (روزانه، شبانه و غیرانتفاعی).",
    },
    {
      href: "/report-cards",
      title: "بانک ۱٬۹۸۲ کارنامهٔ واقعی و رتبهٔ قبولی ۲۸ رشته‌محل دولتی",
      label: "کارنامه‌های واقعی",
      summary: "بررسی درصد رتبه‌های برتر در بستهٔ ضریب ۴ کنکور ارشد کامپیوتر.",
    },
    {
      href: "/rank-calculator/master-computer-engineering",
      title: "تخمین رتبه رایگان کنکور ارشد کامپیوتر ۱۴۰۶ (ضرایب ۱-۲-۴)",
      label: "تخمین رتبه",
      summary: "ببین با درصدهای فعلی‌ات شانس قبولی رایانش امن کدام دانشگاه را داری.",
    },
  ],
  "master-computer-tehran-admission": [
    {
      href: "/",
      title: "مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶ (دروس ۱-۲-۴، ۸٬۱۲۳ تست و ابزارها)",
      label: "کنکور ارشد کامپیوتر",
      summary: "مسیر شروع رایگان کنکور ارشد کامپیوتر ۱۴۰۶، بودجه‌بندی، منابع و تخمین رتبه.",
    },
    {
      href: "/report-cards",
      title: "بانک ۱٬۹۸۲ کارنامهٔ واقعی ارشد کامپیوتر ۱۴۰۴ و ۱۴۰۵",
      label: "کارنامه‌های واقعی",
      summary: "جدول میانه و چارک درصد رتبه‌های ۱ تا ۱۰۰ و ۲۸ رشته‌محل قبولی از جمله دانشگاه تهران.",
    },
    {
      href: "/articles/sharif-tehran-amirkabir-comparison",
      title: "شریف، تهران، امیرکبیر یا علم‌وصنعت؟ مقایسهٔ ارشد کامپیوتر ۱۴۰۶",
      label: "مقایسهٔ دانشگاه‌ها",
      summary: "مقایسهٔ دقیق رتبهٔ قبولی، پژوهش، آزمایشگاه و مسیر اپلای دانشگاه تهران با شریف و امیرکبیر.",
    },
    {
      href: "/rank-calculator/master-computer-engineering",
      title: "تخمین رتبه رایگان کنکور ارشد کامپیوتر ۱۴۰۶ با درصد و معدل",
      label: "تخمین رتبه ۱۴۰۶",
      summary: "درصدهایت را با ضرایب جدید ۱-۲-۴ بسنج و شانس قبولی روزانه یا شبانهٔ تهران را ببین.",
    },
    {
      href: "/programs",
      title: "جست‌وجوی کد رشته‌محل‌ها و ظرفیت روزانه، شبانه و پردیس دانشگاه تهران",
      label: "ظرفیت دانشگاه تهران",
      summary: "فیلتر فوری ظرفیت گرایش‌های هوش مصنوعی، نرم‌افزار، معماری و شبکه در دانشگاه تهران.",
    },
    {
      href: "/guides/master-computer-engineering-subjects-1406",
      title: "دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶ (کد ۱۲۷۷: ۱-۲-۴)",
      label: "دروس و ضرایب ۱۴۰۶",
      summary: "جدول رسمی ۱۱ درس مجموعهٔ ۱۲۷۷ با تمرکز روی بستهٔ تخصصی ضریب ۴.",
    },
  ],
  "admission-percentages-by-university": [
    {
      href: "/",
      title: "مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶ (شروع رایگان و ۱۳ ابزار)",
      label: "کنکور ارشد کامپیوتر",
      summary: "صفحهٔ اصلی کنکور ارشد کامپیوتر ۱۴۰۶، دروس ۱-۲-۴، منابع و بانک ۸٬۱۲۳ تست.",
    },
    {
      href: "/rank-calculator/master-computer-engineering",
      title: "تخمین رتبه رایگان کنکور ارشد کامپیوتر ۱۴۰۶ (۱٬۹۸۲ کارنامه)",
      label: "تخمین رتبه ۱۴۰۶",
      summary: "میانگین وزنی ۱-۲-۴ خودت را رایگان حساب کن و بازهٔ رتبه و دانشگاه‌های در دسترس را ببین.",
    },
    {
      href: "/subject-planner",
      title: "سازندهٔ ترکیب درصد و استراتژی حذف درس ارشد کامپیوتر ۱۴۰۶",
      label: "ترکیب درصد ۱۴۰۶",
      summary: "بسنج با کدام ترکیب درصد در ۱۱ درس رسمی ۱۴۰۶ به میانگین قبولی دانشگاه هدفت می‌رسی.",
    },
    {
      href: "/report-cards",
      title: "کارنامه کنکور ارشد کامپیوتر ۱۴۰۴ و ۱۴۰۵؛ میانه و چارک ۵ بازهٔ رتبه",
      label: "کارنامه‌های واقعی",
      summary: "جزئیات درصد تک‌تک دروس رتبه‌های ۱ تا ۳۰۰۰ در کارنامه‌های واقعی ۱۴۰۴ و ۱۴۰۵.",
    },
    {
      href: "/budget",
      title: "بودجه‌بندی ۱۷ سالهٔ کنکور ارشد کامپیوتر ۱۴۰۶",
      label: "بودجه‌بندی ۱۷ ساله",
      summary: "سهم سؤال هر درس در ۱۷ دورهٔ اخیر برای چیدن استراتژی درصدگیری.",
    },
    {
      href: "/universities",
      title: "راهنمای جامع دانشگاه‌های ارشد کامپیوتر ۱۴۰۶ (شریف تا قطب‌های استانی)",
      label: "دانشگاه‌ها",
      summary: "مقایسهٔ یکپارچهٔ ۲۶ رشته‌محل دولتی، شبانه، پردیس و آزاد.",
    },
  ],
};

export default async function ArticlePage({ params: pendingParams }: { params: Promise<{ slug: string }> }) {
  const params = await pendingParams;
  // next.config.mjs answers these first; this keeps the merge if that layer is bypassed.
  if (isMergedArticle(params.slug)) permanentRedirect(canonicalHref(`/articles/${params.slug}`));
  const result = await loadArticle(params.slug);
  const editorialLinks = MASTER_PILLAR_ARTICLE_SLUGS.has(params.slug)
    ? examAnalysisLinks
    : params.slug === "master-ai-admission-ranks"
      ? AI_ADMISSION_LINKS
      : HIGH_TRAFFIC_HUB_LINKS[params.slug] ?? [];
  if (result.article) {
    // A guide reached here is redirected to /guides by middleware.ts; if that
    // list was stale, the page still shows it, with /guides as its canonical.
    const article = withArticleSeoOverride(result.article);
    const [{ related, series }, fallbackShareImage] = await Promise.all([
      relatedContent(article, editorialLinks),
      loadArticleFallbackImage(article),
    ]);
    return (
      <PublicArticleView
        article={article}
        related={related}
        series={series}
        fallbackShareImage={fallbackShareImage}
        inferredSubjectCodes={effectiveArticleSubjectCodes(article)}
      />
    );
  }
  const legacy = findEditorialPage(params.slug);
  if (!legacy || !articles.some((item) => item.slug === params.slug)) {
    if (result.unavailable) throw new Error("Public content service is unavailable");
    notFound();
  }
  return <EditorialPageView page={legacy} basePath="/articles" related={editorialLinks} />;
}
