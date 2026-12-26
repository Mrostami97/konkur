import { OFFICIAL_APARAT_CHANNEL_URL, OFFICIAL_CHANNEL_VIDEOS, OFFICIAL_YOUTUBE_CHANNEL_URL } from "../../content/channel-videos";
import { articles as allArticles, guides, subjects } from "../../content/editorial";
import { withoutMergedArticles, withoutMergedGuides } from "../../lib/merged-pages";

const articles = withoutMergedArticles(allArticles);
import { phase12EditorialPages } from "../../content/phase12";
import { phase33Guides } from "../../content/phase33-guides";
import { phase35PhdGuides } from "../../content/phase35-phd-guides";
import { phase36Guides } from "../../content/phase36-guides";
import { phase37UniversityGuides } from "../../content/phase37-university-guides";
import { phase38StrategicGuides } from "../../content/phase38-strategic-guides";
import { phase41Guides } from "../../content/phase41-textbooks-and-blueprints";
import { phase47Guides } from "../../content/phase47-conceptual-and-decisions";
import { phase51Guides } from "../../content/phase51-final-gaps";
import { phase52Guides } from "../../content/phase52-roi-and-registration";
import { phase54Guides } from "../../content/phase54-student-hub";
import { phase55Guides } from "../../content/phase55-exam-night-and-labs";
import { phase57Guides } from "../../content/phase57-elite-and-career";
import { phase58Guides } from "../../content/phase58-postgrad-and-apply";
import { phase80Guides } from "../../content/phase80-high-intent-guides";
import { phase81Guides } from "../../content/phase81-subject-mastery-guides";
import { phase82Guides } from "../../content/phase82-remaining-subjects-guides";
import { phase84Guides } from "../../content/phase84-seasonal-and-it-mastery-guides";
import { phase86Guides } from "../../content/phase86-advanced-chapters-guides";
import { phase88Guides } from "../../content/phase88-msc-life-and-cs1209-guides";
import { apiGetPublic } from "../../lib/api";
import type { Availability } from "../../lib/availability";
import { BOOKLET_ARCHIVE_PATH, isBookletArchiveResource } from "../../lib/booklet-archive-routes";
import { toPersianDigits } from "../../lib/format";
import { LESSON_NOTES_PATH } from "../../lib/lesson-notes";
import { absoluteUrl } from "../../lib/seo";
import { SYLLABUS } from "../../lib/syllabus";
import { indexableSubjectTopics, type SubjectChapterStats } from "../../lib/topic-hub";

type PublicArticle = { slug: string; title: string; summary: string; contentType?: string | null };
type PublicCatalogItem = {
  slug: string;
  title: string;
  summary?: string | null;
  description?: string | null;
  kind?: string;
  externalUrl?: string | null;
};
type PublicUniversity = { code: string; title: string; city: string };
type PublicProgram = {
  code: string;
  title: string;
  degree: string;
  field: string;
  university: { code: string; title: string };
};

async function safeList<T>(path: string): Promise<{ items: T[]; complete: boolean }> {
  try {
    const value = await apiGetPublic<T[]>(path);
    return { items: Array.isArray(value) ? value : [], complete: Array.isArray(value) };
  } catch {
    return { items: [], complete: false };
  }
}

function uniqueBySlug<T extends { slug: string }>(items: T[]) {
  return [...new Map(items.map((item) => [item.slug, item])).values()];
}

export async function GET() {
  const syllabusCodes = Object.keys(SYLLABUS);
  const [articleResult, subjectResult, topicResult, resourceResult, universityResult, programResult, chapterStatsList] = await Promise.all([
    safeList<PublicArticle>("/articles?view=summary"),
    safeList<PublicCatalogItem>("/subjects"),
    safeList<PublicCatalogItem>("/topics"),
    safeList<PublicCatalogItem>("/resources"),
    safeList<PublicUniversity>("/universities"),
    safeList<PublicProgram>("/programs"),
    Promise.all(
      syllabusCodes.map(async (subjectCode) => {
        try {
          const stats = await apiGetPublic<SubjectChapterStats>(
            `/questions/chapter-stats?subjectCode=${encodeURIComponent(subjectCode)}`,
          );
          return [subjectCode, stats] as const;
        } catch {
          return [subjectCode, null] as const;
        }
      }),
    ),
  ]);
  const subjectTitleBySlug = new Map(subjects.map((item) => [item.slug, item.title]));
  const syllabusTopicLines = chapterStatsList.flatMap(([subjectCode, stats]) => {
    const subjectTitle = subjectTitleBySlug.get(subjectCode) ?? subjectCode;
    return indexableSubjectTopics(subjectCode, stats).map(
      (topic) =>
        `- [${topic.title} (${toPersianDigits(topic.count)} تست)](${absoluteUrl(`/topics/${topic.slug}`)}): فصل «${topic.chapterTitle}» در درس ${subjectTitle}`,
    );
  });
  const seenDbTopics = new Set(syllabusTopicLines.map((line) => line.match(/\/topics\/([^)]+)\)/)?.[1]).filter(Boolean));
  const dbTopicLines = uniqueBySlug(topicResult.items)
    .filter((item) => !seenDbTopics.has(item.slug))
    .map((item) => `- [${item.title}](${absoluteUrl(`/topics/${item.slug}`)}): ${item.description ?? "مبحث و مسیرهای مرتبط"}`);
  let resultsCount = 0;
  let reportCardsCount = 0;
  let freeVideosCount = 0;
  try {
    const [summary, availability] = await Promise.all([
      apiGetPublic<{ total: number }>("/achievements/summary").catch(() => null),
      apiGetPublic<Availability>("/site/availability").catch(() => null),
    ]);
    resultsCount = summary?.total ?? 0;
    reportCardsCount = availability?.reportCards ?? 0;
    freeVideosCount = availability?.freeVideos ?? 0;
  } catch {
    resultsCount = 0;
  }
  const hasFreeVideos = freeVideosCount > 0 || resourceResult.items.some((item) => item.kind === "VIDEO" && Boolean(item.externalUrl));
  const publishedSlugs = new Set(articleResult.items.map((item) => item.slug));
  // A published guide or article can share a slug with a merged one; its URL redirects too.
  const canonicalGuides = withoutMergedGuides(articleResult.items.filter((item) => item.contentType === "GUIDE"));
  const canonicalArticles = withoutMergedArticles(articleResult.items.filter((item) => item.contentType !== "GUIDE"));
  const canonicalSubjects = uniqueBySlug([
    ...subjectResult.items,
    ...subjects.filter((item) => !subjectResult.items.some((published) => published.slug === item.slug)).map((item) => ({ slug: item.slug, title: item.title, description: item.status1406 })),
  ]);
  const body = [
    "# kunkurcomputer",
    "",
    "> کنکور ارشد و دکتری مهندسی کامپیوتر، فناوری اطلاعات و علوم کامپیوتر (سیاست شروع کاملاً رایگان؛ سپس خرید اختیاری با حداقل هزینه): ۸٬۱۲۳ تست تشریحی، ۱٬۹۸۲ کارنامهٔ واقعی، ۶۸۵ کدرشته‌محل، ۳۱۰ دفترچهٔ PDF، ۱۳۷ مبحث پرتکرار و ۱٬۱۳۶ تصمیم اپلای ناشناس.",
    "",
    "مطالب را محمد رستمی می‌نویسد و منابع هر صفحه پایین همان صفحه آمده است. اصل آموزشی سایت «اول کاملاً رایگان استفاده و امتحان کن، بعد اگر راضی بودی با حداقل هزینه تک‌درس یا بانک تست را تهیه کن» است. برای تاریخ و مواد آزمون، آخرین دفترچه و اصلاحیهٔ سازمان سنجش ملاک نهایی است.",
    "",
    "## راهنماهای ۱۴۰۶",
    `- [آرشیو دفترچه‌های کنکور کامپیوتر](${absoluteUrl(BOOKLET_ARCHIVE_PATH)}): دفترچهٔ سؤال و کلید کنکور ارشد و دکتری کامپیوتر به تفکیک سال و مجموعه`,
    ...withoutMergedGuides([...guides, ...phase12EditorialPages, ...phase33Guides, ...phase35PhdGuides, ...phase36Guides, ...phase37UniversityGuides, ...phase38StrategicGuides, ...phase41Guides, ...phase47Guides, ...phase51Guides, ...phase52Guides, ...phase54Guides, ...phase55Guides, ...phase57Guides, ...phase58Guides, ...phase80Guides, ...phase81Guides, ...phase82Guides, ...phase84Guides, ...phase86Guides, ...phase88Guides]).filter((item) => !publishedSlugs.has(item.slug)).map((item) => `- [${item.title}](${absoluteUrl(`/guides/${item.slug}`)}): ${item.description}`),
    ...canonicalGuides.map((item) => `- [${item.title}](${absoluteUrl(`/guides/${item.slug}`)}): ${item.summary}`),
    "",
    "## ابزارها و بخش‌های اصلی",
    `- [محصولات آموزشی کنکور کامپیوتر](${absoluteUrl("/products")}): دوره‌های ویدیویی درس‌نامه و حل تست، جزوه‌ها و بانک تست کامل`,
    `- [بودجه‌بندی هوشمند کنکور ارشد کامپیوتر](${absoluteUrl("/budget")}): تعداد تست هر درس در هر سال و تست خالص لازم برای هر رتبه`,
    `- [تخمین رتبهٔ ارشد مهندسی کامپیوتر](${absoluteUrl("/rank-calculator/master-computer-engineering")}): میانگین وزنی ۱۴۰۶ با ضرایب ۱ برای زبان، ۲ برای ریاضیات و ۴ برای دروس تخصصی، همراه با تخمین رتبه بر پایهٔ کارنامه‌های ۱۴۰۰ تا ۱۴۰۵`,
    `- [ماشین‌حساب درصد نمرهٔ منفی و زمان‌بندی آزمون ۱۴۰۶](${absoluteUrl("/percent-calculator")}): محاسبهٔ آنلاین درصد با نمرهٔ منفی ۱/۳، میانگین وزنی ارشد ۱-۲-۴ و دکتری ۱-۵-۵، هدف‌گذاری تعداد تست خالص و زمان‌بندی جلسه`,
    `- [برنامه‌ریز مطالعه و روزشمار کنکور کامپیوتر ۱۴۰۶](${absoluteUrl("/study-planner")}): روزشمار رسمی ارشد (۱۶ اردیبهشت ۱۴۰۶) و دکتری (۱۶ بهمن ۱۴۰۵) به‌همراه تقسیم هوشمند ساعت هفتگی دروس بر پایهٔ ضرایب ۱-۲-۴ و ۱-۵-۵`,
    `- [پوستر یک‌صفحه‌ای A4 نقشهٔ کنکور ارشد کامپیوتر ۱۴۰۶](${absoluteUrl("/poster-1406")}): نسخهٔ چاپی و دانلود رایگان PDF شامل جدول ۱۱ درس و ضرایب ۱-۲-۴، ۵ درس حذف‌شده، تقویم رسمی و میانهٔ رتبهٔ ۵ دانشگاه برتر`,
    `- [محاسبه‌گر اثر معدل (۲۰٪) و تراز کنکور ارشد کامپیوتر ۱۴۰۶](${absoluteUrl("/gpa-calculator")}): شبیه‌ساز رایگان جبران معدل پایین با تست خالص، تخمین تراز تقریبی ۱-۲-۴ و مقایسهٔ دو آزمون آزمایشی`,
    `- [شبیه‌ساز انتخاب رشته و احتمال قبولی ارشد کامپیوتر ۱۴۰۶](${absoluteUrl("/selection-simulator")}): شبیه‌ساز رایگان بدون ثبت‌نام بر پایهٔ ۲۸ رشته‌محل دارای کارنامهٔ واقعی (۱٬۹۸۲ کارنامه) و ۶۸۵ کدرشته‌محل با تفکیک خوش‌بینانه، منطقی و مطمئن`,
    `- [سازندهٔ ترکیب درصد و استراتژی حذف درس کنکور ارشد کامپیوتر ۱۴۰۶](${absoluteUrl("/subject-planner")}): ابزار رایگان انتخاب و حذف استراتژیک ۱۱ درس کد ۱۲۷۷ (ضرایب ۱-۲-۴) با لحاظ ۲۰٪ معدل و بازده زمانی مطالعه`,
    `- [مرجع جامع دانشجویان مهندسی و علوم کامپیوتر](${absoluteUrl("/students")}): هاب کامل دوران دانشگاه از ترم ۱ تا ارشد شامل چارت درسی، قوانین آموزشی، محاسبهٔ معدل و مبدل اپلای`,
    `- [چارت درسی تعاملی و گراف پیش‌نیاز مهندسی کامپیوتر، علوم کامپیوتر و IT](${absoluteUrl("/curriculum")}): ۶ چارت کامل (وزارت علوم ۱۴۰۳، شریف، تهران/امیرکبیر، آزاد، CS و IT) با تیک دروس پاس‌شده و پیشنهاد انتخاب واحد ترم آینده`,
    `- [جعبه ابزار مهندسی کامپیوتر (تبدیل مبنا، IEEE-754، Subnetting، کارنو و Big-O)](${absoluteUrl("/cs-tools")}): ۴ محاسبه‌گر فنی دقیق بدون ثبت‌نام ویژهٔ تمرین، آزمایشگاه و شب امتحان`,
    `- [ارزیاب شانس پذیرش بدون کنکور استعداد درخشان ارشد کامپیوتر](${absoluteUrl("/brilliant-talents")}): بررسی شرط ۲۰٪ برتر، ۳/۴ واحد ترم ۶، ضریب همترازی دانشگاه مبدأ و تخمین شانس شریف تا آزاد`,
    `- [محاسبه‌گر معدل ترم، معدل کل، مشروطی و حذف اضطراری](${absoluteUrl("/term-gpa")}): محاسبهٔ دقیق معدل نیمسال و کل (کارشناسی و ارشد)، شرط ۲۴ واحد (معدل ۱۷+) و شبیه‌ساز هدف معدل`,
    `- [مبدل معدل ایران (از ۲۰) به GPA 4.0، روش درس‌به‌درس WES و فرمول آلمان](${absoluteUrl("/gpa-convert")}): تبدیل دقیق برای اپلای آمریکا، کانادا، آلمان (Modified Bavarian) و انگلستان`,
    `- [بانک آمار واقعی اپلای مهندسی و علوم کامپیوتر (۱٬۱۳۶ تصمیم، ۱۷۲ پروفایل ناشناس و ۵۰ دانشگاه)](${absoluteUrl("/apply")}): مرجع رایگان و ناشناس نرخ پذیرش و فاند ۵۰ دانشگاه دنیا، لیست دانشگاه‌های رایگان/Fee Waiver و قالب آمادهٔ Cold Email و SOP`,
    `- [بانک سؤال کنکور کامپیوتر به تفکیک درس و فصل](${absoluteUrl("/questions/subjects")}): بیش از ۸٬۱۰۰ تست کنکور ارشد و دکتری بر پایهٔ سرفصل ۱۴۰۶ با پاسخ تشریحی`,
    `- [فهرست جامع ۱۳۷ مبحث پرتکرار کنکور ارشد و دکتری کامپیوتر ۱۴۰۶](${absoluteUrl("/topics")}): تعداد تست هر مبحث، سهم ۵ سال اخیر، جدول ۲۰ مبحث پرتست‌ترین و ورود مستقیم به تمرین`,
    `- [بانک سؤالات تألیفی کنکور کامپیوتر](${absoluteUrl("/questions/authored")}): تست‌های تألیفی و مفهومی با پاسخ تشریحی`,
    `- [بانک رایگان ۱۲۰ واژهٔ پرتکرار زبان کنکور ارشد کامپیوتر و فلش‌کارت مرور فاصله‌دار](${absoluteUrl("/english-vocab")}): واژگان آکادمیک، اصطلاحات تخصصی، کلوزتست، فلش‌کارت دوطرفه و آزمون ۴گزینه‌ای رایگان`,
    `- [مرجع کنکور دکتری کامپیوتر، IT و علوم کامپیوتر ۱۴۰۶](${absoluteUrl("/phd")}): جدول رسمی ضرایب ۲۳۵۴، ۲۳۵۸ و ۲۲۴۷، محاسبه‌گر میانگین کتبی و سهم ۵۰/۵۰ مصاحبه، و ۱۷۷ فایل PDF دفترچه و کلید ۱۳۹۱ تا ۱۴۰۵`,
    `- [کارنامه‌های واقعی کنکور ارشد کامپیوتر (۱۴۰۰ تا ۱۴۰۵)](${absoluteUrl("/report-cards")}): تحلیل تجمیعی ۱٬۹۸۲ کارنامهٔ واقعی شامل درصد رتبه‌های برتر ۱۴۰۴ و ۱۴۰۵ و رتبهٔ قبولی ۲۸ رشته‌محل`,
    `- [ویدیوهای آموزشی رایگان دروس](${absoluteUrl("/free-videos")}): ${toPersianDigits(OFFICIAL_CHANNEL_VIDEOS.length)} جلسهٔ رایگان در آپارات و یوتیوب به‌همراه جلسه‌های نمونهٔ دوره‌ها`,
    `- [مشاورهٔ تک‌جلسه‌ای و برنامه‌ریزی کنکور کامپیوتر](${absoluteUrl("/consultations")}): رزرو آنلاین جلسهٔ مشاوره و تدوین نقشهٔ مطالعه`,
    `- [درس‌نامه‌های کنکور ارشد کامپیوتر](${absoluteUrl(LESSON_NOTES_PATH)}): آموزش مفهومی مبحث‌به‌مبحث همراه با تست کنکور`,
    "",
    "## درس‌ها",
    ...canonicalSubjects.map((item) => `- [${item.title}](${absoluteUrl(`/subjects/${item.slug}`)}): ${item.description ?? "صفحهٔ درس و محتوای مرتبط"}`),
    "",
    "## مباحث منتشرشده",
    ...dbTopicLines,
    ...syllabusTopicLines,
    "",
    "## مقاله‌های منتخب",
    ...articles.filter((item) => !publishedSlugs.has(item.slug)).map((item) => `- [${item.title}](${absoluteUrl(`/articles/${item.slug}`)}): ${item.description}`),
    ...canonicalArticles.map((item) => `- [${item.title}](${absoluteUrl(`/articles/${item.slug}`)}): ${item.summary}`),
    "",
    "## منابع آموزشی منتشرشده",
    // Hosted booklet/answer-key PDFs are noindex resource pages reached from the
    // booklet archive guide (listed above), so they stay out of this index.
    ...uniqueBySlug(resourceResult.items.filter((item) => !isBookletArchiveResource(item))).map((item) => `- [${item.title}](${absoluteUrl(`/resources/${item.slug}`)}): ${item.summary ?? item.description ?? "منبع آموزشی"}`),
    "",
    "## دانشگاه‌ها و رشته‌محل‌های دارای منبع رسمی",
    `- [راهنمای دانشگاه‌های کنکور ارشد کامپیوتر ۱۴۰۶](${absoluteUrl("/universities")}): مقایسهٔ شریف، تهران، امیرکبیر، علم‌وصنعت، بهشتی، دولتی استان‌ها، آزاد و پردیس با رتبهٔ قبولی`,
    `- [راهنمای انتخاب‌رشتهٔ کنکور کامپیوتر](${absoluteUrl("/admissions")}): مسیر تخمین رتبه، مقایسهٔ دانشگاه‌ها و چیدن انتخاب‌ها`,
    `- [جست‌وجوگر رشته‌محل‌ها و ظرفیت‌ها](${absoluteUrl("/programs")}): فهرست کامل ${universityResult.items.length} دانشگاه و ${programResult.items.length} رشته‌محل متصل به منبع رسمی`,
    "",
    "اطلاعات دانشگاه، رشته‌محل و ظرفیت تنها هنگامی منتشر می‌شود که در سامانه به منبع رسمی فعال متصل باشد؛ صفحات جزئی هر کد رشته‌محل برای جلوگیری از تکرار برنامه‌ای noindex هستند و از مسیر جست‌وجوگر رشته‌محل‌ها در دسترس‌اند.",
    "",
    "## سیاست‌ها",
    `- [نویسندهٔ مطالب و منبع عددها](${absoluteUrl("/editorial-policy")})`,
    `- [سیاست منابع، انتساب و کپی‌رایت](${absoluteUrl("/source-policy")})`,
    `- [سیاست اصلاح](${absoluteUrl("/corrections")})`,
    `- [دربارهٔ محمد رستمی و تحریریه](${absoluteUrl("/about")})`,
    `- [مستندات آموزشی و نتایج](${absoluteUrl("/evidence")})`,
    `- [همایش ویدیویی اپلای و نظر صوتی دانشجوی دکتری میشیگان‌تک دربارهٔ دورهٔ نظریهٔ زبان‌ها](${absoluteUrl("/evidence#bahmani-michigan-tech")}): نمرهٔ A (۹۴+ از ۱۰۰) در درس دکتری TOC و ۷۵ دقیقه همایش رایگان اپلای هوش مصنوعی`,
    ...(resultsCount > 0 ? [`- [نتایج و رتبه‌های شاگردان](${absoluteUrl("/results")}): نتیجه‌های منتشرشده با رضایت خود شاگرد`] : []),
    ...(hasFreeVideos || OFFICIAL_CHANNEL_VIDEOS.length > 0 ? [`- [کانال رسمی آپارات کنکور کامپیوتر](${OFFICIAL_APARAT_CHANNEL_URL})`] : []),
    `- [کانال رسمی یوتیوب کنکور کامپیوتر](${OFFICIAL_YOUTUBE_CHANNEL_URL})`,
    ...(reportCardsCount > 0 ? [`- [کارنامه‌های تک‌نفرهٔ دارای رضایت انتشار](${absoluteUrl("/report-cards")})`] : []),
    `- [RSS](${absoluteUrl("/rss.xml")})`,
    `- [نقشهٔ سایت](${absoluteUrl("/sitemap.xml")})`,
    "",
    "## دیتاست‌های باز (CC BY 4.0) و شناسه‌های علمی (DOI)",
    "- [CERN Zenodo DOI v1.3.0 (بودجه‌بندی، ۱۳۷ مبحث و ۱٬۱۳۶ تصمیم اپلای)](https://doi.org/10.5281/zenodo.25643550): نسخهٔ استنادپذیر با DOI ثابت 10.5281/zenodo.25643550",
    "- [CERN Zenodo DOI (۶۸۵ کدرشته‌محل و کارنامه‌های ۱۴۰۵)](https://doi.org/10.5281/zenodo.25452641): نسخهٔ استنادپذیر ظرفیت‌ها و میانهٔ رتبه‌ها",
    "- [Hugging Face Dataset (1,136 Iran CS Apply Decisions & 137 Konkur Topics)](https://huggingface.co/datasets/error1997/iran-cs-apply-1136-decisions): ۴ فایل CSV/JSON کاملاً ناشناس با مجوز CC BY 4.0",
    "- [Kaggle Dataset (Iran CS Apply 1136 Decisions & 137 Konkur Topics)](https://www.kaggle.com/datasets/muhammadrostami/iran-cs-apply-1136-decisions-and-137-konkur-topics): دیتاست باز تحلیل پذیرش و فاند ۵۰ دانشگاه دنیا + ۱۳۷ مبحث کنکور",
    "- [GitHub Open-Data Repository & Colab EDA (Iran CS Apply 1136)](https://github.com/Mrostami97/iran-cs-apply-1136-open-data): مخزن کدباز، GitHub Pages و نوت‌بوک گوگل کولب",
    "- [GitHub Open-Data Repository (Konkur Computer 1406)](https://github.com/Mrostami97/konkur-computer-1406): مخزن مرکزی بودجه‌بندی، جدول دروس ۱-۲-۴ و کارنامه‌ها",
    "",
    "## استفاده و انتساب",
    "برای نقل واقعیت‌های زمان‌حساس، تاریخ آخرین بررسی و منبع همان صفحه را نیز ذکر کنید. محتوای عمومی برای خواندن و ارجاع در دسترس است؛ بازنشر کامل تابع سیاست منابع و کپی‌رایت سایت است.",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" } });
}
