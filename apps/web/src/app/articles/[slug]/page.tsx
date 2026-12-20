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
export const revalidate = 60;
export function generateStaticParams() {
  return [];
}
const cached = { revalidate: PUBLIC_PAGE_REVALIDATE };

const examAnalysisLinks: RelatedPublicItem[] = [
  {
    href: "/guides/master-computer-engineering-1406",
    title: "کنکور ارشد کامپیوتر ۱۴۰۶؛ راهنمای جامع دروس، ضرایب و منابع",
    label: "راهنمای مرجع ۱۴۰۶",
    summary: "ببین دروس، ضرایب و ساختار مجموعهٔ ۱۲۷۷ در سال ۱۴۰۶ نسبت به ادوار گذشته چه تغییری کرده‌اند.",
  },
  {
    href: "/budget",
    title: "بودجه‌بندی کنکور ارشد کامپیوتر ۱۴۰۶ (۱۳۸۹ تا ۱۴۰۵)",
    label: "بودجه‌بندی",
    summary: "مقایسهٔ تعداد تست هر درس در دفترچه‌های سال‌های گذشته و میانهٔ درصدها در هر بازهٔ رتبه.",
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
    seoTitle: "رتبه قبولی بیوانفورماتیک، الگوریتم و علم داده ارشد کامپیوتر",
    seoDescription: "برای قبولی ارشد بیوانفورماتیک چه رتبه‌ای ثبت شده؟ رتبه، درصد و معدل پذیرفته‌شدگان سه گرایش را در نمونهٔ کارنامه‌های ۱۴۰۰ تا ۱۴۰۴ مقایسه کن.",
  },
  "exam-1405-analysis": {
    seoTitle: "تحلیل کنکور ارشد کامپیوتر ۱۴۰۵ | کلید، دشواری و کارنامه‌ها",
    seoDescription: "تحلیل کامل دفترچهٔ کنکور ارشد کامپیوتر ۱۴۰۵: مقایسهٔ سطح دشواری ۹ درس با ۱۴۰۴، کلید رسمی، درصد رتبه‌های برتر و کدام تست‌ها برای ۱۴۰۶ مفیدند.",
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
    seoTitle: "منابع کنکور ارشد کامپیوتر ۱۴۰۶ | کتاب مرجع و جزوه هر درس",
    seoDescription: "جدول کامل منابع کنکور ارشد مهندسی کامپیوتر ۱۴۰۶ (کد ۱۲۷۷) و IT به تفکیک سه بستهٔ ضریب ۱، ۲ و ۴؛ مقایسهٔ کتاب مرجع دانشگاهی در برابر جزوه و تست هر درس.",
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
    seoTitle: "رتبه قبولی ارشد هوش مصنوعی ۱۴۰۶ | شریف، تهران و امیرکبیر",
    seoDescription: "آخرین رتبه و میانهٔ قبولی ارشد هوش مصنوعی از ۲۵۵ کارنامهٔ واقعی: شریف (میانهٔ ۱۵)، تهران (۴۲)، امیرکبیر (۹۶)، علم‌وصنعت (۱۵۴) و بهشتی (۱۸۴).",
  },
  "master-computer-sharif-admission": {
    seoTitle: "رتبه قبولی ارشد کامپیوتر دانشگاه شریف | درصد از ۱۵۱ کارنامه",
    seoDescription: "با چه رتبه و درصدی در ارشد کامپیوتر دانشگاه صنعتی شریف قبول می‌شویم؟ جدول میانهٔ رتبه، درصد هر درس و معدل گرایش‌های شریف از ۱۵۱ کارنامهٔ واقعی ۱۴۰۰ تا ۱۴۰۴.",
  },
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
    text: "ماتریس انتخاب منبع کنکور ارشد کامپیوتر ۱۴۰۶ (مرجع در برابر جزوه و تست برای هر ۱۱ درس)",
  },
  {
    type: "text",
    text: "در جدول زیر همهٔ ۱۱ درس رسمی مجموعهٔ ۱۲۷۷ (مهندسی و علم کامپیوتر ۱۴۰۶) به تفکیک سه بستهٔ ضریب‌دار کنار هم آمده‌اند تا سریع تشخیص دهی در هر درس دقیقاً کدام فصل‌ها را از کتاب مرجع بخوانی و در کدام بخش‌ها جزوهٔ کنکوری به‌همراه بانک تست فصل‌به‌فصل بازده بیشتری دارد.",
  },
  {
    type: "table",
    headers: ["درس رسمی ۱۴۰۶", "بسته و ضریب", "کتاب مرجع دانشگاهی", "مقایسهٔ عملی مرجع در برابر جزوه و تست"],
    rows: [
      ["زبان عمومی و تخصصی انگلیسی", "زبان (ضریب ۱)", "منبع مرجع واحدی ندارد", "به‌جای کتاب حجیم، مرور روزانهٔ واژگان و درک مطلب تست‌های کنکور ۱۳۹۵ تا ۱۴۰۵ بهترین بازده را دارد"],
      ["ریاضیات گسسته", "ریاضیات (ضریب ۲)", "Discrete Mathematics، کنت روزن", "تمرین‌های شمارش، گراف و روابط بازگشتیِ روزن عالی‌اند؛ برای سرعت تست‌زنی کنار جزوهٔ کنکوری کار کن"],
      ["آمار و احتمال مهندسی", "ریاضیات (ضریب ۲)", "A First Course in Probability، شلدون راس", "فصل‌های احتمال پایه، متغیر تصادفی و توزیع‌ها از مرجع + تمرین تست‌های سال‌های قبل"],
      ["جبر خطی (جدید ۱۴۰۶)", "ریاضیات (ضریب ۲)", "Linear Algebra، گیلبرت استرنگ یا دیوید لی", "فصل‌های ماتریس، فضای برداری، تبدیل خطی و مقادیر ویژه را عمیق از مرجع یا جزوهٔ استاندارد کار کن"],
      ["مبانی کامپیوتر و برنامه‌سازی (جدید ۱۴۰۶)", "تخصصی (ضریب ۴)", "C How to Program، دایتل (یا کرنیگان و ریچی)", "اشاره‌گرها، آرایه‌ها، توابع بازگشتی و ردگیری کد را عملی با مثال‌های C/C++ و تست کنکوری تمرین کن"],
      ["مدارهای منطقی", "تخصصی (ضریب ۴)", "Digital Design، موریس مانو", "جزوهٔ منظم + حل تمرینی جدول کارنو، مدارهای ترکیبی و فلیپ‌فلاپ‌ها سریع‌تر از خواندن خط‌به‌خط مرجع است"],
      ["معماری کامپیوتر", "تخصصی (ضریب ۴)", "مانو + پترسون و هنسی", "فصل‌های پایپ‌لاین و حافظهٔ نهان از پترسون و هنسی + تست‌های محاسباتی کنکور ارشد و دکتری"],
      ["داده‌ساختارها و الگوریتم‌ها", "تخصصی (ضریب ۴)", "Introduction to Algorithms (CLRS)، کورمن", "ستون اصلی بستهٔ ضریب ۴؛ تحلیل مجانبی، درخت‌ها، گراف، حریصانه و DP را عمیق با جزوه و تست‌های ۱۳۸۶–۱۴۰۵ ببند"],
      ["نظریهٔ زبان‌ها و ماشین‌ها", "تخصصی (ضریب ۴)", "پیتر لینز یا مایکل سیپسر", "سرفصل جمع‌وجور و پربازده؛ جزوهٔ خلاصه + تمرین DFA/NFA، لم تزریق، CFG و ماشین تورینگ کافی است"],
      ["سیستم‌های عامل", "تخصصی (ضریب ۴)", "Operating System Concepts، سیلبرشاتز (ویرایش ۱۰)", "فصل‌های زمان‌بندی CPU، همگام‌سازی، بن‌بست و حافظهٔ مجازی را دقیق از مرجع یا جزوهٔ منطبق با آن + تست بخوان"],
      ["هوش مصنوعی", "تخصصی (ضریب ۴)", "AI: A Modern Approach، راسل و نورویگ", "جست‌وجوی آگاهانه، CSP، بازی‌ها، منطق و مبانی یادگیری ماشین از مرجع + حل تست‌های کنکور اخیر"],
    ],
  },
  {
    type: "link_group",
    items: [
      { label: "صفحهٔ جبر خطی ۱۴۰۶ (سرفصل و مسیر مطالعه)", href: "/subjects/linear-algebra" },
      { label: "صفحهٔ مبانی برنامه‌سازی ۱۴۰۶", href: "/subjects/programming-fundamentals" },
      { label: "بانک تست فصل‌به‌فصل هر ۱۱ درس", href: "/questions/subjects" },
      { label: "بودجه‌بندی ۱۷ سالهٔ کنکور ارشد کامپیوتر ۱۴۰۶", href: "/budget" },
      { label: "تخمین رتبه با ضرایب جدید ۱-۲-۴ ۱۴۰۶", href: "/rank-calculator/master-computer-engineering" },
      { label: "ویدیوهای نمونهٔ رایگان دوره‌های ۱۴۰۶", href: "/free-videos" },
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
  const withSeo = override ? { ...article, ...override } : article;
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
  const seen = new Set<string>();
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
];

export default async function ArticlePage({ params: pendingParams }: { params: Promise<{ slug: string }> }) {
  const params = await pendingParams;
  // next.config.mjs answers these first; this keeps the merge if that layer is bypassed.
  if (isMergedArticle(params.slug)) permanentRedirect(canonicalHref(`/articles/${params.slug}`));
  const result = await loadArticle(params.slug);
  const editorialLinks = MASTER_PILLAR_ARTICLE_SLUGS.has(params.slug)
    ? examAnalysisLinks
    : params.slug === "master-ai-admission-ranks"
      ? AI_ADMISSION_LINKS
      : [];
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
