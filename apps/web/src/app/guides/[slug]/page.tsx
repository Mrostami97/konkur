import { cache } from "react";
import { needsScheduleNotice, priorSchedule, REGISTRATION_NOTICE, REGISTRATION_SLUG } from "../../../lib/registration-notice";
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
import { editorialDateIso, findEditorialPage, guides, subjects as editorialSubjects, type EditorialPage } from "../../../content/editorial";
import {
  findPhase12EditorialPage,
  findPhase12Page,
  phase12EditorialPages,
  phase12PlanningPages,
  type Phase12Page,
} from "../../../content/phase12";
import { findPhase33Guide, phase33Guides, phase33RelatedLinks } from "../../../content/phase33-guides";
import { findPhase35PhdGuide, phase35PhdGuides, phase35RelatedLinks } from "../../../content/phase35-phd-guides";
import { findPhase36Guide, phase36Guides, phase36RelatedLinks } from "../../../content/phase36-guides";
import { findPhase37UniversityGuide, phase37RelatedLinks, phase37UniversityGuides } from "../../../content/phase37-university-guides";
import { findPhase38StrategicGuide, phase38RelatedLinks, phase38StrategicGuides } from "../../../content/phase38-strategic-guides";
import { findPhase41Guide, phase41Guides, phase41RelatedLinks } from "../../../content/phase41-textbooks-and-blueprints";
import { findPhase47Guide, phase47Guides, phase47RelatedLinks } from "../../../content/phase47-conceptual-and-decisions";
import { findPhase51Guide, phase51Guides, phase51RelatedLinks } from "../../../content/phase51-final-gaps";
import { findPhase52Guide, phase52Guides, phase52RelatedLinks } from "../../../content/phase52-roi-and-registration";
import { findPhase54Guide, phase54Guides, phase54RelatedLinks } from "../../../content/phase54-student-hub";
import { findPhase55Guide, phase55Guides, phase55RelatedLinks } from "../../../content/phase55-exam-night-and-labs";
import { findPhase57Guide, phase57Guides, phase57RelatedLinks } from "../../../content/phase57-elite-and-career";
import { findPhase58Guide, phase58Guides, phase58RelatedLinks } from "../../../content/phase58-postgrad-and-apply";
import { findPhase80Guide, phase80Guides, phase80RelatedLinks } from "../../../content/phase80-high-intent-guides";
import { findPhase81Guide, phase81Guides, phase81RelatedLinks } from "../../../content/phase81-subject-mastery-guides";
import { findPhase82Guide, phase82Guides, phase82RelatedLinks } from "../../../content/phase82-remaining-subjects-guides";
import { findPhase84Guide, phase84Guides, phase84RelatedLinks } from "../../../content/phase84-seasonal-and-it-mastery-guides";
import { findPhase86Guide, phase86Guides, phase86RelatedLinks } from "../../../content/phase86-advanced-chapters-guides";
import { findPhase88Guide, phase88Guides, phase88RelatedLinks } from "../../../content/phase88-msc-life-and-cs1209-guides";
import { PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "../../../lib/api";
import { loadGuideReviews, withReview } from "../../../lib/guide-reviews";
import { canonicalHref, isMergedGuide, withoutMergedGuides } from "../../../lib/merged-pages";
import { pageMetadata } from "../../../lib/seo";
import {
  articleFallbackShareImage,
  guideShareImage,
  loadSubjectShareImages,
  resolveArticleFallbackShareImage,
} from "../../../lib/subject-share-image";
import { relatedArticleItems, type RelatedArticleCandidate } from "../../../lib/related-articles";
import { relatedTaxonomyItems } from "../../../lib/related-taxonomy";
import {
  effectiveArticleSubjectCodes,
  relatedTopicItemsForArticle,
  syllabusSubjectsForArticle,
  withEffectiveArticleTaxonomy,
  type SubjectChapterStats,
} from "../../../lib/topic-hub";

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

const loadGuide = cache(async (slug: string) => {
  try {
    return { article: await apiGetPublic<PublicArticleRecord>(`/articles/${encodeURIComponent(slug)}`, cached), unavailable: false };
  } catch {
    return { article: null, unavailable: true };
  }
});

const subjectTitleBySlug = new Map(editorialSubjects.map((item) => [item.slug, item.title]));

const STATIC_GUIDE_SEO_OVERRIDES: Record<string, { title: string; description: string }> = {
  "master-computer-engineering-1406": {
    title: "راهنمای مجموعه ۱۲۷۷ ارشد کامپیوتر ۱۴۰۶؛ دروس، ضرایب و منابع",
    description:
      "راهنمای تخصصی مجموعهٔ ۱۲۷۷ (مهندسی و علم کامپیوتر ۱۴۰۶): جدول ۱۱ درس با ضرایب ۱-۲-۴، حذف ۵ درس قدیم، منابع مرجع، بودجه‌بندی ۱۷ ساله و بانک تست.",
  },
  "master-exam-changes-1406": {
    title: "تغییرات کنکور ارشد کامپیوتر ۱۴۰۶؛ حذف ۵ درس و ضرایب ۱-۲-۴",
    description:
      "جدول کامل تغییرات کنکور ارشد کامپیوتر ۱۴۰۶ (۱۲۷۷): حذف ریاضی عمومی، شبکه، دیتابیس، سیگنال و الکترونیک؛ افزودن جبر خطی و مبانی برنامه‌سازی با ضریب ۱-۲-۴.",
  },
  "master-computer-engineering-subjects-1406": {
    title: "دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶ (کد ۱۲۷۷: ۱-۲-۴)",
    description:
      "جدول رسمی ۱۱ درس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶ (زبان ۱، ریاضی ۲، تخصصی ۴): افزودن جبر خطی و مبانی برنامه‌سازی، حذف ۵ درس قدیمی و لینک تست هر درس.",
  },
  "master-information-technology-subjects-1406": {
    title: "دروس و ضرایب کنکور ارشد فناوری اطلاعات ۱۴۰۶ (کد ۱۲۷۶)",
    description:
      "جدول رسمی دروس و ضرایب ارشد فناوری اطلاعات (IT) ۱۴۰۶ (کد ۱۲۷۶): زبان (ضریب ۱)، گسسته و آمار (۲)، شبکه، پایگاه داده، سیستم‌عامل، هوش و ساختمان داده (۴).",
  },
  "master-computer-science-subjects-1406": {
    title: "دروس و ضرایب کنکور ارشد علوم کامپیوتر ۱۴۰۶ (کد ۱۲۰۹)",
    description:
      "جدول رسمی دروس و ضرایب ارشد علوم کامپیوتر ۱۴۰۶ (کد ۱۲۰۹؛ اصلی‌شده در ۱۴۰۶): زبان (ضریب ۲)، ریاضیات و جبر خطی (۳)، نظریه و دروس تخصصی علوم کامپیوتر (۴).",
  },
  "active-review": {
    title: "مرور فعال برای دروس کنکور ارشد کامپیوتر ۱۴۰۶؛ بازیابی و تست",
    description:
      "چطور مرور کنکور ارشد کامپیوتر ۱۴۰۶ را از دوباره‌خوانی منفعل به بازیابی فعال، تست فاصله‌دار، دفترچهٔ خطا و آزمونک زمان‌دار تبدیل کنیم تا مطالب فراموش نشوند؟",
  },
  "final-month-review": {
    title: "جمع‌بندی ماه آخر کنکور ارشد کامپیوتر ۱۴۰۶؛ آزمون و مرور",
    description:
      "برنامهٔ عملی ۳۰ روز پایانی کنکور ارشد کامپیوتر ۱۴۰۶: اولویت‌بندی درس‌های ضریب ۴، شبیه‌سازی دفترچه‌های ۱۴۰۰ تا ۱۴۰۵، مدیریت زمان و تثبیت درصدهای کسب‌شده.",
  },
  "error-log": {
    title: "دفترچه خطا در کنکور ارشد کامپیوتر ۱۴۰۶؛ ثبت اشتباهات رایج",
    description:
      "راهنمای ساخت و استفاده از دفترچهٔ خطا در کنکور ارشد کامپیوتر ۱۴۰۶: دسته‌بندی اشتباهات مفهومی و محاسباتی، زمان مرور هر خطا و تبدیل تست غلط به درصد مطمئن.",
  },
  "three-month-study-plan": {
    title: "برنامه سه‌ماهه کنکور ارشد کامپیوتر ۱۴۰۶؛ مسیر فشرده و دقیق",
    description:
      "برنامهٔ مطالعهٔ ۳ ماهه کنکور ارشد کامپیوتر ۱۴۰۶ برای جمع‌بندی هوشمند: انتخاب درس‌های پربازده ضریب ۴، حذف کم‌ریسک و ترکیب مطالعه، تست و آزمون شبیه‌ساز.",
  },
  "twelve-month-study-plan": {
    title: "برنامه ۱۲ ماهه کنکور ارشد کامپیوتر ۱۴۰۶؛ از پایه تا آزمون",
    description:
      "نقشهٔ مطالعهٔ ۱۲ ماهه کنکور ارشد مهندسی کامپیوتر ۱۴۰۶ از صفر تا روز آزمون اردیبهشت: تقسیم فازهای یادگیری، تثبیت، تست فصل‌به‌فصل و مرورهای دوره‌ای.",
  },
  "weekly-study-plan": {
    title: "طراحی برنامه هفتگی کنکور ارشد کامپیوتر ۱۴۰۶ (قابل اجرا)",
    description:
      "چطور یک هفتهٔ مطالعاتی واقعی و قابل اجرا برای کنکور ارشد کامپیوتر ۱۴۰۶ بسازیم؟ الگوی چرخش دروس ضریب ۴، ریاضی و زبان + ابزار برنامه‌ریز رایگان روی سایت.",
  },
  "six-month-study-plan": {
    title: "برنامه شش‌ماهه کنکور ارشد کامپیوتر ۱۴۰۶؛ انتخاب هوشمندانه",
    description:
      "برنامهٔ مطالعهٔ ۶ ماهه کنکور ارشد کامپیوتر ۱۴۰۶ (مجموعه ۱۲۷۷): ترتیب شروع درس‌های تخصصی ضریب ۴ و ریاضی ضریب ۲، بودجه‌بندی هفتگی و زمان شروع تست‌زنی.",
  },
  "working-candidate-study-plan": {
    title: "برنامه کنکور ارشد کامپیوتر ۱۴۰۶ برای داوطلبان شاغل و سرباز",
    description:
      "برنامهٔ مطالعهٔ واقع‌بینانهٔ کنکور ارشد کامپیوتر ۱۴۰۶ با ۱۵ تا ۲۵ ساعت مطالعه در هفته: اولویت‌بندی درس‌های پربازده ضریب ۴ و استفاده از آخرهفته‌ها برای تست.",
  },
  "computer-it-cs-comparison": {
    title: "مقایسهٔ ارشد کامپیوتر، IT و علوم کامپیوتر ۱۴۰۶",
    description:
      "مقایسهٔ سه مجموعهٔ ۱۲۷۷، ۱۲۷۶ و ۱۲۰۹ در کنکور ارشد ۱۴۰۶ از نظر مواد رسمی، ضرایب ۱-۲-۴، عمق ریاضی و معیار عملی انتخاب بهترین مسیر مطالعه.",
  },
  "computer-science-specializations-research": {
    title: "گرایش‌ها و مسیر پژوهشی ارشد علوم کامپیوتر ۱۴۰۶ (۱۲۰۹)",
    description:
      "شناخت شاخه‌های نظری، الگوریتمی و محاسباتی ارشد علوم کامپیوتر ۱۲۰۹، مقایسهٔ دو کد ضریب ۱۴۰۶، دانشگاه‌های برتر و معیار دقیق انتخاب گروه پژوهشی.",
  },
  "historical-budget-computer-science": {
    title: "بودجه‌بندی تاریخی ارشد علوم کامپیوتر ۱۲۰۹ (۱۳۸۶ تا ۱۴۰۵)",
    description:
      "تعداد تست ساختمان داده، الگوریتم و نظریهٔ محاسبه در ارشد علوم کامپیوتر (۱۲۰۹) از ۱۳۸۶ تا ۱۴۰۵، ساختار کامل دفترچهٔ ۱۴۰۴ و ۱۴۰۵ و ارزش هر تست در دو کد ضریب.",
  },
  "master-computer-science-1406": {
    title: "راهنمای کنکور ارشد علوم کامپیوتر ۱۴۰۶ (مجموعه ۱۲۰۹)",
    description:
      "مواد و ضرایب رسمی مجموعهٔ ۱۲۰۹ در کنکور ۱۴۰۶، تفاوت ساختمان داده و طراحی الگوریتم با مجموعهٔ ۱۲۷۷، ظرفیت دانشگاه‌ها و نقشهٔ شروع مطالعهٔ رایگان.",
  },
};

/**
 * Differentiates DB-published sibling guides so they reinforce (never compete with)
 * the canonical Master 1406 pillar (/guides/master-computer-engineering-1406) on
 * the head query «کنکور ارشد کامپیوتر», while matching each guide's exact intent.
 */
const DB_GUIDE_SEO_OVERRIDES: Record<string, { seoTitle: string; seoDescription: string }> = {
  "master-computer-exam-years-guide": {
    seoTitle: "تحلیل سال‌به‌سال ارشد کامپیوتر ۱۴۰۰ تا ۱۴۰۵ (۱٬۹۸۲ کارنامه)",
    seoDescription:
      "مقایسهٔ دشواری، کلید نهایی و درصد لازم برای هر رتبه در کنکور ارشد کامپیوتر ۱۴۰۰ تا ۱۴۰۵ بر پایهٔ ۱٬۹۸۲ کارنامهٔ واقعی + سؤالات معتبر برای ۱۴۰۶.",
  },
  "master-computer-1406-preparation-guide": {
    seoTitle: "برنامه جامع مطالعه ارشد کامپیوتر ۱۴۰۶؛ مسیر ضرایب ۱-۲-۴",
    seoDescription:
      "نقشهٔ عملی آمادگی ارشد کامپیوتر ۱۴۰۶ تا اردیبهشت: اولویت درس‌های ضریب ۴، ترتیب مطالعهٔ ۱۱ درس، برنامهٔ مرور و تست فصل‌به‌فصل + برنامه‌ریز رایگان.",
  },
  "master-computer-subjects-and-coefficients-guide": {
    seoTitle: "ضرایب ۱-۲-۴ و ارزش هر درس ارشد کامپیوتر ۱۴۰۶ (حذف ۵ درس)",
    seoDescription:
      "تحلیل وزن واقعی ۱۱ درس مجموعهٔ ۱۲۷۷ در ۱۴۰۶ (زبان ۱، ریاضی ۲، تخصصی ۴): کدام درس‌ها بیشترین جهش رتبه را می‌سازند و ۵ درس حذف‌شده کدام‌اند؟",
  },
  "master-computer-engineering-subjects-1406": {
    seoTitle: "دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶ (کد ۱۲۷۷: ۱-۲-۴)",
    seoDescription:
      "جدول رسمی ۱۱ درس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶ (زبان ۱، ریاضی ۲، تخصصی ۴): افزودن جبر خطی و مبانی برنامه‌سازی، حذف ۵ درس قدیمی و لینک تست هر درس.",
  },
  "master-information-technology-subjects-1406": {
    seoTitle: "دروس و ضرایب کنکور ارشد فناوری اطلاعات ۱۴۰۶ (کد ۱۲۷۶)",
    seoDescription:
      "جدول رسمی دروس و ضرایب ارشد فناوری اطلاعات (IT) ۱۴۰۶ (کد ۱۲۷۶): زبان (ضریب ۱)، گسسته و آمار (۲)، شبکه، پایگاه داده، سیستم‌عامل، هوش و ساختمان داده (۴).",
  },
  "master-computer-science-subjects-1406": {
    seoTitle: "دروس و ضرایب کنکور ارشد علوم کامپیوتر ۱۴۰۶ (کد ۱۲۰۹)",
    seoDescription:
      "جدول رسمی دروس و ضرایب ارشد علوم کامپیوتر ۱۴۰۶ (کد ۱۲۰۹؛ اصلی‌شده در ۱۴۰۶): زبان (ضریب ۲)، ریاضیات و جبر خطی (۳)، نظریه و دروس تخصصی علوم کامپیوتر (۴).",
  },
  "master-computer-admissions-guide": {
    seoTitle: "رتبه و درصد قبولی دانشگاه‌های ارشد کامپیوتر ۱۴۰۶ (جدول)",
    seoDescription:
      "جدول رتبه و درصد قبولی روزانه و شبانهٔ شریف، تهران، امیرکبیر، علم‌وصنعت، بهشتی و قطب‌های استانی از ۱٬۹۸۲ کارنامهٔ واقعی + شبیه‌ساز رایگان ۱۴۰۶.",
  },
  "computer-engineering-master-specializations": {
    seoTitle: "مقایسهٔ گرایش‌های ارشد کامپیوتر ۱۴۰۶؛ چارت، پژوهش و بازار",
    seoDescription:
      "مقایسهٔ عملی هوش مصنوعی، نرم‌افزار، معماری، شبکه، رایانش امن و الگوریتم در ارشد کامپیوتر بر پایهٔ چارت رسمی، ظرفیت پذیرش و مسیر پژوهشی.",
  },
  "phd-computer-engineering-1406": {
    seoTitle: "کنکور دکتری کامپیوتر ۱۴۰۶؛ آزمون ۱۶ بهمن، دروس و منابع",
    seoDescription:
      "راهنمای کامل دکتری مهندسی و علم کامپیوتر ۱۴۰۶ (کد ۲۳۵۴): تاریخ آزمون ۱۶ بهمن ۱۴۰۵، مواد و ضرایب رسمی، رشته‌های کارشناسی ارشد مجاز و منابع.",
  },
  "phd-information-technology-1406": {
    seoTitle: "کنکور دکتری فناوری اطلاعات ۱۴۰۶؛ آزمون ۱۶ بهمن و منابع",
    seoDescription:
      "راهنمای دکتری مهندسی فناوری اطلاعات ۱۴۰۶ شامل تاریخ آزمون ۱۶ بهمن ۱۴۰۵، مواد امتحانی، رشته‌های کارشناسی ارشد مجاز و پیشنهادهای مطالعه.",
  },
  "phd-computer-science-1406": {
    seoTitle: "کنکور دکتری علوم کامپیوتر ۱۴۰۶؛ آزمون ۱۶ بهمن و منابع",
    seoDescription:
      "راهنمای دکتری علوم کامپیوتر و بیوانفورماتیک ۱۴۰۶ شامل تاریخ آزمون ۱۶ بهمن ۱۴۰۵، تفاوت مواد امتحانی دو رشته، گرایش‌ها و شرایط شرکت در آزمون.",
  },
  "master-information-technology-1406": {
    seoTitle: "راهنمای کنکور ارشد مهندسی فناوری اطلاعات (IT) ۱۴۰۶ (کد ۱۲۷۶)",
    seoDescription:
      "راهنمای کامل کنکور ارشد فناوری اطلاعات (IT) ۱۴۰۶ (کد ۱۲۷۶): جدول دروس و ضرایب ۱-۲-۴، حذف مدیریت، ظرفیت ۱٬۰۴۷ نفری و تفاوت با مهندسی کامپیوتر.",
  },
  "active-review": {
    seoTitle: "مرور فعال برای دروس کنکور ارشد کامپیوتر ۱۴۰۶؛ بازیابی و تست",
    seoDescription:
      "چطور مرور کنکور ارشد کامپیوتر ۱۴۰۶ را از دوباره‌خوانی منفعل به بازیابی فعال، تست فاصله‌دار، دفترچهٔ خطا و آزمونک زمان‌دار تبدیل کنیم تا مطالب فراموش نشوند؟",
  },
  "final-month-review": {
    seoTitle: "جمع‌بندی ماه آخر کنکور ارشد کامپیوتر ۱۴۰۶؛ آزمون و مرور",
    seoDescription:
      "برنامهٔ عملی ۳۰ روز پایانی کنکور ارشد کامپیوتر ۱۴۰۶: اولویت‌بندی درس‌های ضریب ۴، شبیه‌سازی دفترچه‌های ۱۴۰۰ تا ۱۴۰۵، مدیریت زمان و تثبیت درصدهای کسب‌شده.",
  },
  "error-log": {
    seoTitle: "دفترچه خطا در کنکور ارشد کامپیوتر ۱۴۰۶؛ ثبت اشتباهات رایج",
    seoDescription:
      "راهنمای ساخت و استفاده از دفترچهٔ خطا در کنکور ارشد کامپیوتر ۱۴۰۶: دسته‌بندی اشتباهات مفهومی و محاسباتی، زمان مرور هر خطا و تبدیل تست غلط به درصد مطمئن.",
  },
  "three-month-study-plan": {
    seoTitle: "برنامه سه‌ماهه کنکور ارشد کامپیوتر ۱۴۰۶؛ مسیر فشرده و دقیق",
    seoDescription:
      "برنامهٔ مطالعهٔ ۳ ماهه کنکور ارشد کامپیوتر ۱۴۰۶ برای جمع‌بندی هوشمند: انتخاب درس‌های پربازده ضریب ۴، حذف کم‌ریسک و ترکیب مطالعه، تست و آزمون شبیه‌ساز.",
  },
  "twelve-month-study-plan": {
    seoTitle: "برنامه ۱۲ ماهه کنکور ارشد کامپیوتر ۱۴۰۶؛ از پایه تا آزمون",
    seoDescription:
      "نقشهٔ مطالعهٔ ۱۲ ماهه کنکور ارشد مهندسی کامپیوتر ۱۴۰۶ از صفر تا روز آزمون اردیبهشت: تقسیم فازهای یادگیری، تثبیت، تست فصل‌به‌فصل و مرورهای دوره‌ای.",
  },
  "weekly-study-plan": {
    seoTitle: "طراحی برنامه هفتگی کنکور ارشد کامپیوتر ۱۴۰۶ (قابل اجرا)",
    seoDescription:
      "چطور یک هفتهٔ مطالعاتی واقعی و قابل اجرا برای کنکور ارشد کامپیوتر ۱۴۰۶ بسازیم؟ الگوی چرخش دروس ضریب ۴، ریاضی و زبان + ابزار برنامه‌ریز رایگان روی سایت.",
  },
  "six-month-study-plan": {
    seoTitle: "برنامه شش‌ماهه کنکور ارشد کامپیوتر ۱۴۰۶؛ انتخاب هوشمندانه",
    seoDescription:
      "برنامهٔ مطالعهٔ ۶ ماهه کنکور ارشد کامپیوتر ۱۴۰۶ (مجموعه ۱۲۷۷): ترتیب شروع درس‌های تخصصی ضریب ۴ و ریاضی ضریب ۲، بودجه‌بندی هفتگی و زمان شروع تست‌زنی.",
  },
  "working-candidate-study-plan": {
    seoTitle: "برنامه کنکور ارشد کامپیوتر ۱۴۰۶ برای داوطلبان شاغل و سرباز",
    seoDescription:
      "برنامهٔ مطالعهٔ واقع‌بینانهٔ کنکور ارشد کامپیوتر ۱۴۰۶ با ۱۵ تا ۲۵ ساعت مطالعه در هفته: اولویت‌بندی درس‌های پربازده ضریب ۴ و استفاده از آخرهفته‌ها برای تست.",
  },
  "master-computer-rank-and-percentage-guide": {
    seoTitle: "رتبه و درصد لازم در ارشد کامپیوتر ۱۴۰۶ (از ۱٬۹۸۲ کارنامه)",
    seoDescription:
      "برای رتبه‌های ۱۰، ۱۰۰، ۳۰۰، ۱۰۰۰ و ۳۰۰۰ ارشد کامپیوتر ۱۴۰۶ چه درصدهایی در دروس ضریب ۴، ریاضی و زبان لازم است؟ جدول کارنامه‌ها + تخمین رتبه رایگان.",
  },
  "master-computer-quota-gpa-guide": {
    seoTitle: "اثر ۲۰٪ معدل، سهمیه ۵٪ و شبانه در ارشد کامپیوتر ۱۴۰۶",
    seoDescription:
      "راهنمای جامع اثر ۲۰٪ معدل کارشناسی، سهمیهٔ ۵٪ و ۲۵٪، دورهٔ شبانه و پردیس و ارشد بدون کنکور کامپیوتر ۱۴۰۶ با آمار کارنامه‌های واقعی و محاسبه‌گر رایگان.",
  },
  "computer-it-cs-comparison": {
    seoTitle: "مقایسهٔ ارشد کامپیوتر، IT و علوم کامپیوتر ۱۴۰۶",
    seoDescription:
      "مقایسهٔ سه مجموعهٔ ۱۲۷۷، ۱۲۷۶ و ۱۲۰۹ در کنکور ارشد ۱۴۰۶ از نظر مواد رسمی، ضرایب ۱-۲-۴، عمق ریاضی و معیار عملی انتخاب بهترین مسیر مطالعه.",
  },
  "computer-science-specializations-research": {
    seoTitle: "گرایش‌ها و مسیر پژوهشی ارشد علوم کامپیوتر ۱۴۰۶ (۱۲۰۹)",
    seoDescription:
      "شناخت شاخه‌های نظری، الگوریتمی و محاسباتی ارشد علوم کامپیوتر ۱۲۰۹، مقایسهٔ دو کد ضریب ۱۴۰۶، دانشگاه‌های برتر و معیار دقیق انتخاب گروه پژوهشی.",
  },
  "historical-budget-computer-science": {
    seoTitle: "بودجه‌بندی تاریخی ارشد علوم کامپیوتر ۱۲۰۹ (۱۳۸۶ تا ۱۴۰۵)",
    seoDescription:
      "تعداد تست ساختمان داده، الگوریتم و نظریهٔ محاسبه در ارشد علوم کامپیوتر (۱۲۰۹) از ۱۳۸۶ تا ۱۴۰۵، ساختار کامل دفترچهٔ ۱۴۰۴ و ۱۴۰۵ و ارزش هر تست در دو کد ضریب.",
  },
  "master-computer-science-1406": {
    seoTitle: "راهنمای کنکور ارشد علوم کامپیوتر ۱۴۰۶ (مجموعه ۱۲۰۹)",
    seoDescription:
      "مواد و ضرایب رسمی مجموعهٔ ۱۲۰۹ در کنکور ۱۴۰۶، تفاوت ساختمان داده و طراحی الگوریتم با مجموعهٔ ۱۲۷۷، ظرفیت دانشگاه‌ها و نقشهٔ شروع مطالعهٔ رایگان.",
  },
};

const PHD_1406_GUIDE_SLUGS = new Set([
  "phd-computer-engineering-1406",
  "phd-information-technology-1406",
  "phd-computer-science-1406",
]);

const PHD_1406_COMPANION_LINKS: RelatedPublicItem[] = [
  {
    href: "/phd",
    title: "مرجع کنکور دکتری کامپیوتر ۱۴۰۶ + محاسبه‌گر نمره و ۱۷۷ دفترچه",
    label: "هاب دکتری ۱۴۰۶",
    summary: "جدول رسمی ۲۳۵۴، ۲۳۵۸ و ۲۲۴۷، شبیه‌ساز میانگین کتبی ۱-۵-۵ و ۵۰/۵۰ مصاحبه، و آرشیو رایگان دفترچه‌ها.",
  },
  {
    href: "/percent-calculator",
    title: "ماشین‌حساب درصد نمرهٔ منفی، هدف‌گذاری تست و زمان‌بندی دکتری ۱۴۰۶",
    label: "محاسبهٔ درصد دکتری",
    summary: "محاسبهٔ دقیق نمرهٔ منفی ۱/۳ و میانگین وزنی ۱-۵-۵ بدون GMAT + جدول زمان‌بندی جلسهٔ ۱۶ بهمن.",
  },
  {
    href: "/study-planner",
    title: "برنامه‌ریز مطالعه و روزشمار کنکور دکتری ۱۴۰۶ (آزمون ۱۶ بهمن)",
    label: "برنامه‌ریز دکتری",
    summary: "تقسیم ساعت هفتگی ریاضیات و تخصصی (ضرایب ۱-۵-۵) بر پایهٔ هفته‌های باقی‌مانده تا ۱۶ بهمن.",
  },
  {
    href: "/guides/booklets-and-answer-keys",
    title: "آرشیو رایگان دفترچه‌ها و کلیدهای رسمی دکتری کامپیوتر (۱۳۹۱ تا ۱۴۰۵)",
    label: "دفترچه و کلید دکتری",
    summary: "دانلود مستقیم PDF دفترچهٔ سؤالات و کلیدهای رسمی دکتری مهندسی کامپیوتر، IT و علوم کامپیوتر.",
  },
  {
    href: "/guides/master-computer-engineering-subjects-1406",
    title: "دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶ (کد ۱۲۷۷: ۱-۲-۴)",
    label: "دروس و ضرایب ۱۴۰۶",
    summary: "جدول رسمی ۱۱ درس مجموعهٔ ۱۲۷۷ با ضرایب ۱-۲-۴، ۵ درس حذف‌شده و لینک تمرین هر درس.",
  },
  {
    href: "/articles/master-computer-references-1406",
    title: "منابع کنکور ارشد کامپیوتر ۱۴۰۶؛ کتاب مرجع، جزوه و منابع رایگان",
    label: "منابع ۱۴۰۶",
    summary: "ماتریس انتخاب منبع، مقایسهٔ کتاب‌های مرجع دانشگاهی و جزوه‌های کنکوری برای هر ۱۱ درس.",
  },
  {
    href: "/topics",
    title: "نقشهٔ ۱۳۷ مبحث پرتکرار کنکور ارشد و دکتری کامپیوتر ۱۴۰۶",
    label: "۱۳۷ مبحث پرتکرار",
    summary: "فهرست یک‌صفحه‌ای مباحث هر درس بر اساس تعداد تست ۱۷ ساله و ورود مستقیم به تمرین.",
  },
  {
    href: "/questions/subjects",
    title: "بانک تست فصل‌به‌فصل ارشد و دکتری کامپیوتر با پاسخ تشریحی",
    label: "بانک تست دکتری",
    summary: "تمرین سؤالات کنکور دکتری و ارشد در ساختمان داده، الگوریتم، نظریهٔ زبان‌ها، معماری و سیستم‌عامل.",
  },
  {
    href: "/free-videos",
    title: "ویدیوهای آموزشی رایگان کنکور ارشد و دکتری کامپیوتر ۱۴۰۶",
    label: "ویدیوی رایگان",
    summary: "جلسات نمونهٔ رایگان دوره‌های ساختمان داده و الگوریتم و نظریهٔ زبان‌ها و ماشین‌ها برای ۱۴۰۶.",
  },
  {
    href: "/guides/phd-computer-engineering-1406",
    title: "کنکور دکتری مهندسی و علم کامپیوتر ۱۴۰۶ (مجموعه ۲۳۵۴)",
    label: "دکتری کامپیوتر ۲۳۵۴",
    summary: "مواد آزمون، رشته‌های کارشناسی ارشد مجاز، تاریخ ۱۶ بهمن و ساختار پذیرش ۵۰-۵۰.",
  },
  {
    href: "/guides/phd-information-technology-1406",
    title: "کنکور دکتری مهندسی فناوری اطلاعات ۱۴۰۶",
    label: "دکتری فناوری اطلاعات",
    summary: "جدول رسمی مواد آزمون، رشته‌های مجاز و گرایش‌های دکتری فناوری اطلاعات ۱۴۰۶.",
  },
  {
    href: "/guides/phd-computer-science-1406",
    title: "کنکور دکتری علوم کامپیوتر و بیوانفورماتیک ۱۴۰۶",
    label: "دکتری علوم کامپیوتر",
    summary: "مواد امتحانی، رشته‌های مجاز و مسیر مطالعهٔ دکتری علوم کامپیوتر و بیوانفورماتیک.",
  },
];

function insertGuideBeforeFaqAndAppendFaqs(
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

const PHD_1406_EXAM_AND_ADMISSIONS_BLOCKS: PublicArticleRecord["contentBlocks"] = [
  {
    type: "heading",
    level: 2,
    text: "زمان آزمون دکتری ۱۴۰۶، ساختار پذیرش ۵۰-۵۰ و مسیر انتخاب رشته",
  },
  {
    type: "text",
    text: "آزمون ورودی مقطع دکتری نیمه‌متمرکز ۱۴۰۶ روز جمعه ۱۶ بهمن ۱۴۰۵ توسط سازمان سنجش آموزش کشور برگزار می‌شود. پذیرش نهایی در دانشگاه‌های دولتی در دو مرحلهٔ آزمون متمرکز و ارزیابی تخصصی (مصاحبه و سوابق علمی) انجام می‌گیرد.",
  },
  {
    type: "table",
    headers: ["مرحلهٔ پذیرش دکتری ۱۴۰۶", "سهم در نمرهٔ نهایی", "جزئیات رسمی و اقدام عملی داوطلب"],
    rows: [
      ["مرحلهٔ اول: آزمون متمرکز سازمان سنجش (۱۶ بهمن ۱۴۰۵)", "۵۰٪ (دورهٔ آموزشی-پژوهشی) / ۳۰٪ (پژوهش‌محور)", "سنجش زبان انگلیسی، ریاضیات و دروس تخصصی مجموعه مطابق جدول رسمی ۱۴۰۶ (بدون استعداد تحصیلی)؛ معیار دعوت به مصاحبه"],
      ["مرحلهٔ دوم: ارزیابی تخصصی و مصاحبهٔ دانشگاه‌ها", "۵۰٪ (دورهٔ آموزشی-پژوهشی) / ۷۰٪ (پژوهش‌محور)", "بررسی سوابق آموزشی (معدل کارشناسی و ارشد)، سوابق پژوهشی (مقاله، پایان‌نامه، کتاب) و مصاحبهٔ علمی"],
      ["انتخاب رشته و کد رشته‌محل‌های دکتری", "پس از اعلام نتایج اولیهٔ آزمون", "کد رشته‌محل‌ها و ظرفیت دقیق هر دانشگاه در دفترچهٔ رسمی انتخاب رشتهٔ دکتری ۱۴۰۶ منتشر می‌شود"],
    ],
  },
  {
    type: "text",
    text: "تا زمان انتشار دفترچهٔ انتخاب رشتهٔ دکتری ۱۴۰۶ و فعال‌شدن کاتالوگ کد رشته‌محل‌های رسمی، بهترین راه بالا بردن نمرهٔ کتبی ۱۶ بهمن، حل زمان‌دار دفترچه‌های رسمی دکتری ۱۳۹۱ تا ۱۴۰۵ (موجود در آرشیو رایگان سایت) و تمرکز روی درس‌های مشترک ساختمان داده، الگوریتم، نظریهٔ زبان‌ها، معماری و سیستم‌عامل است.",
  },
  {
    type: "link_group",
    items: [
      { label: "مرجع کنکور دکتری کامپیوتر ۱۴۰۶ + محاسبه‌گر نمره و ۱۷۷ دفترچه", href: "/phd" },
      { label: "دانلود رایگان دفترچه‌ها و کلیدهای رسمی دکتری ۱۳۹۱ تا ۱۴۰۵", href: "/guides/booklets-and-answer-keys" },
      { label: "بانک تست فصل‌به‌فصل ارشد و دکتری با پاسخ تشریحی", href: "/questions/subjects" },
      { label: "ویدیوهای رایگان ساختمان داده، الگوریتم و نظریهٔ زبان‌ها", href: "/free-videos" },
      { label: "دورهٔ جامع ساختمان داده و الگوریتم (ارشد و دکتری ۱۴۰۶)", href: "/courses/data-structures-algorithms" },
      { label: "دورهٔ جامع نظریهٔ زبان‌ها و ماشین‌ها (ارشد و دکتری ۱۴۰۶)", href: "/courses/theory-of-automata-and-computation" },
    ],
  },
];

const PHD_1406_EXTRA_FAQS: PublicArticleRecord["contentBlocks"] = [
  {
    type: "heading",
    level: 3,
    text: "آزمون دکتری کامپیوتر ۱۴۰۶ چه تاریخی برگزار می‌شود؟",
  },
  {
    type: "text",
    text: "بر اساس تقویم رسمی سازمان سنجش، آزمون دکتری نیمه‌متمرکز ۱۴۰۶ در روز جمعه ۱۶ بهمن ۱۴۰۵ برگزار می‌شود و نتایج اولیه و دفترچهٔ انتخاب رشته پس از آزمون منتشر خواهند شد.",
  },
  {
    type: "heading",
    level: 3,
    text: "سهم آزمون کتبی و مصاحبه در پذیرش دکتری کامپیوتر ۱۴۰۶ چقدر است؟",
  },
  {
    type: "text",
    text: "در شیوهٔ آموزشی-پژوهشی (رایج‌ترین دوره در دانشگاه‌های دولتی)، ۵۰ درصد نمرهٔ کل مربوط به آزمون متمرکز سازمان سنجش و ۵۰ درصد مربوط به ارزیابی تخصصی دانشگاه‌ها (سوابق آموزشی، پژوهشی و مصاحبهٔ علمی) است؛ در دوره‌های پژوهش‌محور سهم آزمون ۳۰ درصد و ارزیابی تخصصی ۷۰ درصد است.",
  },
  {
    type: "heading",
    level: 3,
    text: "دفترچهٔ سؤالات و کلیدهای رسمی دکتری کامپیوتر سال‌های قبل را از کجا دانلود کنیم؟",
  },
  {
    type: "text",
    text: "آرشیو رایگان دفترچه‌های رسمی و کلیدهای سازمان سنجش برای دکتری مهندسی کامپیوتر، فناوری اطلاعات و علوم کامپیوتر از سال ۱۳۹۱ تا ۱۴۰۵ در صفحهٔ «دفترچه و کلید کنکور کامپیوتر» (/guides/booklets-and-answer-keys) قابل دانلود مستقیم است.",
  },
];

const SUBJECTS_1406_ENRICHMENT_BLOCKS: PublicArticleRecord["contentBlocks"] = [
  {
    type: "heading",
    level: 2,
    text: "اینفوگرافیک و مقایسهٔ دروس و ضرایب ۱۴۰۶ (۱۲۷۷ در برابر IT و علوم کامپیوتر)",
  },
  {
    type: "image",
    src: "/brand/infographics/doroos-zarayeb-konkur-arshad-computer-1406.png",
    width: 1200,
    height: 675,
    alt: "جدول تصویری دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶ (مجموعه ۱۲۷۷ با ضرایب ۱، ۲ و ۴)",
    caption: "نمای یک‌صفحه‌ای ۱۱ درس رسمی مجموعهٔ ۱۲۷۷ با ضرایب یکسان ۱-۲-۴ و ۵ درس حذف‌شده در کنکور ارشد ۱۴۰۶.",
  },
  {
    type: "text",
    text: "بسیاری از داوطلبان هنگام مطالعه یا ثبت‌نام، سرفصل مجموعهٔ ۱۲۷۷ (مهندسی و علم کامپیوتر) را با مجموعهٔ ۱۲۷۶ (فناوری اطلاعات) یا ۱۲۰۹ (علوم کامپیوتر) اشتباه می‌گیرند. جدول زیر تفاوت دقیق دروس و ضرایب هر سه مجموعه را در سال ۱۴۰۶ یک‌جا نشان می‌دهد:",
  },
  {
    type: "table",
    headers: ["مجموعهٔ امتحانی ۱۴۰۶", "زبان انگلیسی", "بستهٔ ریاضیات", "بستهٔ دروس تخصصی"],
    rows: [
      ["مهندسی و علم کامپیوتر (کد ۱۲۷۷)", "ضریب ۱ (۱۴٫۳٪ وزن کل)", "ضریب ۲ (۲۸٫۶٪): گسسته، آمار و احتمال، جبر خطی (جدید)", "ضریب ۴ (۵۷٫۱٪): مبانی برنامه‌سازی (جدید)، مدار منطقی، معماری، ساختمان داده و الگوریتم، نظریهٔ زبان‌ها، سیستم‌عامل، هوش مصنوعی"],
      ["مهندسی فناوری اطلاعات — IT (کد ۱۲۷۶)", "ضریب ۱", "ضریب ۲: ریاضیات گسسته، آمار و احتمال مهندسی (بدون جبر خطی)", "ضریب ۴: مبانی برنامه‌سازی، ساختمان داده و الگوریتم، سیستم‌عامل، شبکه‌های کامپیوتری، پایگاه داده‌ها، هوش مصنوعی"],
      ["علوم کامپیوتر (کد ۱۲۰۹ — اصلی در ۱۴۰۶)", "ضریب ۲", "ضریب ۳: ریاضی عمومی، جبر خطی، آمار و احتمال (بسته به کد ضریب ۱ یا ۲)", "ضریب ۴: ساختمان داده و الگوریتم، نظریهٔ محاسبه، منطق، گراف و ترکیبیات (تخصصی علوم کامپیوتر)"],
    ],
  },
  {
    type: "heading",
    level: 2,
    text: "سهم وزنی و اولویت مطالعهٔ هر ۱۱ درس کد ۱۲۷۷ بر پایهٔ ۱۷ سال بودجه‌بندی",
  },
  {
    type: "table",
    headers: ["درس رسمی ۱۴۰۶", "ضریب و سهم کل", "فصل‌های پرتکرار و اولویت مطالعه", "تکلیف در ۱۴۰۵ ← ۱۴۰۶"],
    rows: [
      ["داده‌ساختارها و الگوریتم‌ها", "ضریب ۴ (ستون اصلی)", "درخت، هیپ، گراف، پیچیدگی زمانی، حریصانه و DP", "پرتست‌ترین درس مشترک ۱۷ ساله"],
      ["سیستم‌های عامل", "ضریب ۴", "زمان‌بندی CPU، همگام‌سازی، بن‌بست و حافظهٔ مجازی", "ثابت و بسیار پربازده"],
      ["مدار منطقی و معماری کامپیوتر", "ضریب ۴", "جدول کارنو، مدارهای ترتیبی، حافظهٔ نهان (Cache) و خط لوله", "ثابت؛ بازده محاسباتی بالا"],
      ["نظریهٔ زبان‌ها و ماشین‌ها", "ضریب ۴", "DFA/NFA، لم تزریق، CFG/PDA، ماشین تورینگ و تصمیم‌پذیری", "ثابت؛ کم‌حجم‌ترین درس ضریب ۴"],
      ["هوش مصنوعی", "ضریب ۴", "جست‌وجوی آگاهانه (A*)، بازی‌ها، CSP، منطق و یادگیری ماشین", "ثابت و پرتست در سال‌های اخیر"],
      ["مبانی کامپیوتر و برنامه‌سازی", "ضریب ۴ (جدید ۱۴۰۶)", "اشاره‌گر، آرایه، بازگشت، حافظهٔ پویا و ردگیری کد C/C++", "تازه‌وارد؛ برای تراز بالا حیاتی"],
      ["گسسته، آمار و جبر خطی", "ضریب ۲ (۲۸٫۶٪ کل)", "گراف و ترکیبیات، احتمال/بیز/توزیع، ماتریس و مقادیر ویژه", "جبر خطی جایگزین ریاضی عمومی ۱ و ۲"],
      ["زبان عمومی و تخصصی", "ضریب ۱ (۱۴٫۳٪ کل)", "۱۲۰ واژهٔ پرتکرار، کلوزتست و درک مطلب فنی کامپیوتر", "ثابت؛ بهترین اهرم برای رتبهٔ زیر ۲۰۰"],
    ],
  },
  {
    type: "link_group",
    items: [
      { label: "مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶ (صفحهٔ اصلی و ۱۳ ابزار)", href: "/" },
      { label: "سازندهٔ ترکیب درصد و استراتژی حذف درس ۱۴۰۶ (/subject-planner)", href: "/subject-planner" },
      { label: "تخمین رتبه رایگان ارشد کامپیوتر ۱۴۰۶ با ضرایب ۱-۲-۴", href: "/rank-calculator/master-computer-engineering" },
      { label: "بودجه‌بندی ۱۷ سالهٔ هر درس و جدول ۱۴۰۵", href: "/budget" },
      { label: "بهترین منابع هر ۱۱ درس کنکور ارشد کامپیوتر ۱۴۰۶", href: "/articles/master-computer-references-1406" },
      { label: "بانک تست فصل‌به‌فصل ۸٬۱۲۳ سؤال کنکور", href: "/questions/subjects" },
    ],
  },
];

const SUBJECTS_1406_EXTRA_FAQS: PublicArticleRecord["contentBlocks"] = [
  {
    type: "heading",
    level: 3,
    text: "آیا در کنکور ارشد کامپیوتر ۱۴۰۶ ضرایب هوش مصنوعی، نرم‌افزار و معماری با هم فرق دارد؟",
  },
  {
    type: "text",
    text: "خیر؛ مطابق جدول رسمی دفترچهٔ ۱۴۰۶ مجموعهٔ ۱۲۷۷ (مهندسی و علم کامپیوتر)، ضرایب همهٔ گرایش‌ها یکپارچه شده و برای تمام گرایش‌ها زبان ضریب ۱، ریاضیات ضریب ۲ و دروس تخصصی ضریب ۴ دارند (نسبت ۱-۲-۴).",
  },
  {
    type: "heading",
    level: 3,
    text: "کدام ۵ درس از کنکور ارشد مهندسی کامپیوتر ۱۴۰۶ حذف شده‌اند؟",
  },
  {
    type: "text",
    text: "پنج درس ریاضی عمومی ۱ و ۲، شبکه‌های کامپیوتری، طراحی پایگاه داده‌ها، سیگنال‌ها و سیستم‌ها و الکترونیک دیجیتال از مجموعهٔ ۱۲۷۷ حذف شده‌اند (دقت کن که شبکه و پایگاه داده همچنان در مجموعهٔ ۱۲۷۶ فناوری اطلاعات حضور دارند).",
  },
];

const CHANGES_1406_ENRICHMENT_BLOCKS: PublicArticleRecord["contentBlocks"] = [
  {
    type: "heading",
    level: 2,
    text: "اینفوگرافیک و جدول مقایسهٔ کامل ۱۴۰۵ در برابر ۱۴۰۶ (چه کسانی سود می‌کنند؟)",
  },
  {
    type: "image",
    src: "/brand/infographics/doroos-zarayeb-konkur-arshad-computer-1406.png",
    width: 1200,
    height: 675,
    alt: "اینفوگرافیک تغییرات دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶ نسبت به ۱۴۰۵",
    caption: "خلاصهٔ تصویری حذف ۵ درس قدیم، افزودن جبر خطی و مبانی برنامه‌سازی و فرمول جدید ۱-۲-۴ در ۱۴۰۶.",
  },
  {
    type: "table",
    headers: ["محور تغییر", "وضعیت تا کنکور ۱۴۰۵", "وضعیت جدید کنکور ۱۴۰۶ (کد ۱۲۷۷)", "توصیهٔ استراتژیک"],
    rows: [
      ["ساختار ضرایب گرایش‌ها", "۴ کد ضریب جداگانه (مجموع ضرایب ۱۵) برای نرم‌افزار، هوش، معماری و شبکه", "یک فرمول واحد ۱-۲-۴ برای کل مجموعهٔ ۱۲۷۷ (زبان ۱، ریاضی ۲، تخصصی ۴)", "تمرکز روی ۵ درس کلیدی تخصصی ۵۷٫۱٪ نمره را می‌سازد"],
      ["ریاضی عمومی ۱ و ۲", "حاضر در بستهٔ ریاضیات", "حذف کامل و جایگزینی با جبر خطی", "وقت خود را روی ریاضی عمومی نگذار؛ جبر خطی را با تست ببند"],
      ["شبکه، پایگاه داده، سیگنال و الکترونیک", "جزو دروس امتحانی مجموعهٔ ۱۲۷۷", "حذف از ۱۲۷۷ (شبکه و دیتابیس در ۱۲۷۶ IT باقی ماندند)", "در حل دفترچه‌های ۱۴۰۵ و قبل، فقط ۸۴ سؤال مشترک را بزن"],
      ["مبانی کامپیوتر و برنامه‌سازی", "حذف‌شده در سال‌های ۱۳۹۹ تا ۱۴۰۵", "بازگشت به بستهٔ تخصصی با ضریب ۴", "تست‌های C/C++، اشاره‌گر و بازگشت را از /questions/subjects/programming-fundamentals کار کن"],
    ],
  },
  {
    type: "link_group",
    items: [
      { label: "مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶ (صفحهٔ اصلی)", href: "/" },
      { label: "جدول کامل دروس و ضرایب ۱۴۰۶ (۱۲۷۷، ۱۲۷۶ و ۱۲۰۹)", href: "/guides/master-computer-engineering-subjects-1406" },
      { label: "شبیه‌ساز حذف درس و انتخاب ۵ درس پربازده ۱۴۰۶", href: "/subject-planner" },
      { label: "تخمین رتبه با فرمول جدید ۱-۲-۴", href: "/rank-calculator/master-computer-engineering" },
      { label: "پوستر چاپی A4 نقشهٔ تغییرات ۱۴۰۶ (PDF رایگان)", href: "/poster-1406" },
    ],
  },
];

function withGuideSeoOverride(article: PublicArticleRecord): PublicArticleRecord {
  const override = DB_GUIDE_SEO_OVERRIDES[article.slug];
  const titleOverride =
    article.slug === "master-computer-engineering-1406"
      ? { title: "راهنمای مجموعه ۱۲۷۷ کنکور ارشد مهندسی کامپیوتر ۱۴۰۶" }
      : article.slug === "master-computer-engineering-subjects-1406"
        ? { title: "دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶ (کد ۱۲۷۷؛ ساختار ۱-۲-۴)" }
        : {};
  const withSeo = { ...article, ...(override ?? {}), ...titleOverride };
  if (PHD_1406_GUIDE_SLUGS.has(withSeo.slug)) {
    const alreadyEnriched = (withSeo.contentBlocks ?? []).some(
      (b) => b.type === "heading" && String(b.text ?? "").includes("ساختار پذیرش ۵۰-۵۰"),
    );
    if (alreadyEnriched) return withSeo;
    return {
      ...withSeo,
      contentBlocks: insertGuideBeforeFaqAndAppendFaqs(
        withSeo.contentBlocks,
        PHD_1406_EXAM_AND_ADMISSIONS_BLOCKS,
        PHD_1406_EXTRA_FAQS,
      ),
    };
  }
  if (withSeo.slug === "master-computer-engineering-subjects-1406") {
    const alreadyEnriched = (withSeo.contentBlocks ?? []).some(
      (b) => b.type === "heading" && String(b.text ?? "").includes("مقایسهٔ دروس و ضرایب ۱۴۰۶"),
    );
    if (alreadyEnriched) return withSeo;
    return {
      ...withSeo,
      contentBlocks: insertGuideBeforeFaqAndAppendFaqs(
        withSeo.contentBlocks,
        SUBJECTS_1406_ENRICHMENT_BLOCKS,
        SUBJECTS_1406_EXTRA_FAQS,
      ),
    };
  }
  if (withSeo.slug === "master-exam-changes-1406") {
    const alreadyEnriched = (withSeo.contentBlocks ?? []).some(
      (b) => b.type === "heading" && String(b.text ?? "").includes("مقایسهٔ کامل ۱۴۰۵ در برابر ۱۴۰۶"),
    );
    if (alreadyEnriched) return withSeo;
    return {
      ...withSeo,
      contentBlocks: insertGuideBeforeFaqAndAppendFaqs(
        withSeo.contentBlocks,
        CHANGES_1406_ENRICHMENT_BLOCKS,
        [],
      ),
    };
  }
  return withSeo;
}

const MASTER_PILLAR_UPWARD_LINKS: RelatedPublicItem[] = [
  {
    href: "/",
    title: "مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶ (بانک ۸٬۱۲۳ تست و ۱۲ ابزار رایگان)",
    label: "کنکور ارشد کامپیوتر",
    summary: "صفحهٔ اصلی کنکور ارشد و دکتری کامپیوتر ۱۴۰۶: جدول دروس ۱-۲-۴، تخمین رتبه، کارنامه‌ها، برنامه‌ریز و بانک تست.",
  },
  {
    href: "/guides/master-computer-engineering-1406",
    title: "راهنمای مجموعه ۱۲۷۷ ارشد کامپیوتر ۱۴۰۶؛ دروس، ضرایب و منابع",
    label: "راهنمای مجموعه ۱۲۷۷",
    summary: "نمای کامل مجموعهٔ ۱۲۷۷، جدول ۱۱ درس، تغییرات ۱۴۰۶ نسبت به ۱۴۰۵، منابع و ظرفیت پذیرش.",
  },
  {
    href: "/guides/master-computer-engineering-subjects-1406",
    title: "دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶ (کد ۱۲۷۷: ۱-۲-۴)",
    label: "دروس و ضرایب ۱۴۰۶",
    summary: "جدول رسمی ۱۱ درس مجموعهٔ ۱۲۷۷ با ضرایب ۱-۲-۴، ۵ درس حذف‌شده و لینک تمرین هر درس.",
  },
  {
    href: "/articles/master-computer-references-1406",
    title: "منابع کنکور ارشد کامپیوتر ۱۴۰۶؛ کتاب مرجع، جزوه و منابع رایگان",
    label: "منابع ۱۴۰۶",
    summary: "ماتریس انتخاب منبع، مقایسهٔ کتاب‌های مرجع دانشگاهی و جزوه‌های کنکوری برای هر ۱۱ درس.",
  },
  {
    href: "/topics",
    title: "نقشهٔ ۱۳۷ مبحث پرتکرار کنکور ارشد و دکتری کامپیوتر ۱۴۰۶",
    label: "۱۳۷ مبحث پرتکرار",
    summary: "فهرست یک‌صفحه‌ای مباحث هر درس بر اساس تعداد تست ۱۷ ساله و ورود مستقیم به تمرین.",
  },
  {
    href: "/questions/subjects",
    title: "بانک تست فصل‌به‌فصل کنکور ارشد و دکتری کامپیوتر",
    label: "بانک سؤال",
    summary: "بیش از ۶٬۶۰۰ تست کنکور با پاسخ تشریحی به تفکیک درس و فصل‌های سرفصل ۱۴۰۶.",
  },
  {
    href: "/rank-calculator/master-computer-engineering",
    title: "تخمین رتبه کنکور ارشد کامپیوتر ۱۴۰۶ با درصد و معدل",
    label: "تخمین رتبه",
    summary: "محاسبهٔ میانگین وزنی با ضرایب ۱۴۰۶ و مقایسه با ۱٬۹۲۸ کارنامهٔ واقعی.",
  },
  {
    href: "/budget",
    title: "بودجه‌بندی کنکور ارشد کامپیوتر ۱۴۰۶ (۱۳۸۹ تا ۱۴۰۵)",
    label: "بودجه‌بندی",
    summary: "تعداد سؤالات هر درس در ادوار گذشته و میانهٔ درصدها در هر بازهٔ رتبه.",
  },
  {
    href: "/study-planner",
    title: "برنامه‌ریز مطالعه و روزشمار کنکور کامپیوتر ۱۴۰۶ (رایگان)",
    label: "برنامه‌ریز و روزشمار",
    summary: "روزشمار زنده تا ۱۶ اردیبهشت ۱۴۰۶ و تقسیم ساعت هفتگی هر ۱۱ درس با خروجی چاپی.",
  },
  {
    href: "/articles/exam-1405-analysis",
    title: "تحلیل کنکور ارشد کامپیوتر ۱۴۰۵؛ کلید، دشواری و درصد قبولی",
    label: "تحلیل ۱۴۰۵",
    summary: "بررسی سطح دشواری ۹ درس دفترچهٔ ۱۴۰۵، درصد رتبه‌های برتر و تست‌های کلیدی ۱۴۰۶.",
  },
];

const MASTER_CE_SIBLING_GUIDES = new Set([
  "master-computer-exam-years-guide",
  "master-computer-admissions-guide",
  "master-computer-subjects-and-coefficients-guide",
  "master-computer-1406-preparation-guide",
  "computer-engineering-master-specializations",
  "registration-calendar-1406",
]);

async function loadGuideFallbackImage(article: PublicArticleRecord) {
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
  const result = await loadGuide(params.slug);
  if (result.article) {
    const article = withGuideSeoOverride(result.article);
    const update = article.slug === REGISTRATION_SLUG && needsScheduleNotice(article);
    const fallbackImage = update ? undefined : await loadGuideFallbackImage(article);
    return pageMetadata({
      title: update ? REGISTRATION_NOTICE.title : article.seoTitle ?? article.title,
      description: update ? REGISTRATION_NOTICE.description : article.seoDescription ?? article.summary,
      path: publicArticlePath(article),
      type: "article",
      publishedTime: article.publishedAt,
      modifiedTime: article.reviewedAt,
      image: update ? undefined : articleShareImage(article) ?? fallbackImage,
    });
  }
  const phase33Guide = findPhase33Guide(params.slug);
  const phase35Guide = findPhase35PhdGuide(params.slug);
  const phase36Guide = findPhase36Guide(params.slug);
  const phase37Guide = findPhase37UniversityGuide(params.slug);
  const phase38Guide = findPhase38StrategicGuide(params.slug);
  const phase41Guide = findPhase41Guide(params.slug);
  const phase47Guide = findPhase47Guide(params.slug);
  const phase51Guide = findPhase51Guide(params.slug);
  const phase52Guide = findPhase52Guide(params.slug);
  const phase54Guide = findPhase54Guide(params.slug);
  const phase55Guide = findPhase55Guide(params.slug);
  const phase57Guide = findPhase57Guide(params.slug);
  const phase58Guide = findPhase58Guide(params.slug);
  const phase80Guide = findPhase80Guide(params.slug);
  const phase81Guide = findPhase81Guide(params.slug);
  const phase82Guide = findPhase82Guide(params.slug);
  const phase84Guide = findPhase84Guide(params.slug);
  const phase86Guide = findPhase86Guide(params.slug);
  const phase88Guide = findPhase88Guide(params.slug);
  const staticGuide = findEditorialPage(params.slug) ?? findPhase12EditorialPage(params.slug) ?? phase33Guide ?? phase35Guide ?? phase36Guide ?? phase37Guide ?? phase38Guide ?? phase41Guide ?? phase47Guide ?? phase51Guide ?? phase52Guide ?? phase54Guide ?? phase55Guide ?? phase57Guide ?? phase58Guide ?? phase80Guide ?? phase81Guide ?? phase82Guide ?? phase84Guide ?? phase86Guide ?? phase88Guide;
  if (staticGuide && [...guides, ...phase12EditorialPages, ...phase33Guides, ...phase35PhdGuides, ...phase36Guides, ...phase37UniversityGuides, ...phase38StrategicGuides, ...phase41Guides, ...phase47Guides, ...phase51Guides, ...phase52Guides, ...phase54Guides, ...phase55Guides, ...phase57Guides, ...phase58Guides, ...phase80Guides, ...phase81Guides, ...phase82Guides, ...phase84Guides, ...phase86Guides, ...phase88Guides].some((item) => item.slug === params.slug)) {
    const shareImage = guideShareImage(staticGuide.slug, await loadSubjectShareImages(), staticGuide.title);
    const seoOverride = staticGuide.slug === REGISTRATION_SLUG && priorSchedule(staticGuide.slug, staticGuide.quickAnswer ?? "")
      ? REGISTRATION_NOTICE : STATIC_GUIDE_SEO_OVERRIDES[staticGuide.slug];
    return pageMetadata({
      title: seoOverride?.title ?? phase33Guide?.seoTitle ?? phase35Guide?.seoTitle ?? phase36Guide?.seoTitle ?? phase37Guide?.seoTitle ?? phase38Guide?.seoTitle ?? phase41Guide?.seoTitle ?? phase47Guide?.seoTitle ?? phase51Guide?.seoTitle ?? phase52Guide?.seoTitle ?? phase54Guide?.seoTitle ?? phase55Guide?.seoTitle ?? phase57Guide?.seoTitle ?? phase58Guide?.seoTitle ?? phase80Guide?.seoTitle ?? phase81Guide?.seoTitle ?? phase82Guide?.seoTitle ?? phase84Guide?.seoTitle ?? phase86Guide?.seoTitle ?? phase88Guide?.seoTitle ?? staticGuide.title,
      description: seoOverride?.description ?? staticGuide.description,
      path: `/guides/${staticGuide.slug}`,
      type: "article",
      publishedTime: editorialDateIso(staticGuide.publishedAt),
      modifiedTime: staticGuide.reviewer === "در انتظار بازبینی انسانی" ? undefined : (staticGuide.reviewedAtIso ?? editorialDateIso(staticGuide.reviewedAt)),
      image: shareImage,
    });
  }
  return {};
}

async function relatedContent(article: PublicArticleRecord): Promise<RelatedPublicItem[]> {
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
  const topicHubs = relatedTopicItemsForArticle(enrichedArticle, new Map(statsEntries), 3);
  const pillarLinks = MASTER_CE_SIBLING_GUIDES.has(article.slug)
    ? MASTER_PILLAR_UPWARD_LINKS
    : PHD_1406_GUIDE_SLUGS.has(article.slug)
      ? PHD_1406_COMPANION_LINKS.filter((item) => item.href !== `/guides/${article.slug}`)
      : [];
  const combined: RelatedPublicItem[] = [
    ...pillarLinks,
    ...relatedTaxonomyItems(enrichedArticle, subjects ?? [], topics ?? []),
    ...topicHubs,
    ...relatedArticleItems(enrichedArticle, enrichedCatalog, 4),
  ];
  const seen = new Set<string>([publicArticlePath(article)]);
  return combined.filter((item) => !seen.has(item.href) && Boolean(seen.add(item.href)));
}

const PLANNING_SIBLING_PRIORITY = [
  "working-candidate-study-plan",
  "twelve-month-study-plan",
  "three-month-study-plan",
  "six-month-study-plan",
  "weekly-study-plan",
] as const;

const TRACK_COMPANION_LINKS: Record<string, RelatedPublicItem[]> = {
  "master-computer-engineering-1406": [
    {
      href: "/questions/subjects",
      title: "بانک تست فصل‌به‌فصل کنکور ارشد و دکتری کامپیوتر",
      label: "بانک سؤال ۱۴۰۶",
      summary: "بیش از ۶٬۶۰۰ تست کنکور با پاسخ تشریحی به تفکیک درس و فصل‌های سرفصل ۱۴۰۶.",
    },
    {
      href: "/rank-calculator/master-computer-engineering",
      title: "تخمین رتبه کنکور ارشد کامپیوتر ۱۴۰۶ با درصد و معدل",
      label: "تخمین رتبه",
      summary: "محاسبهٔ میانگین وزنی با ضرایب ۱۴۰۶ و مقایسه با ۱٬۹۲۸ کارنامهٔ واقعی.",
    },
    {
      href: "/articles/exam-1405-analysis",
      title: "تحلیل کنکور ارشد کامپیوتر ۱۴۰۵؛ کلید، سطح دشواری و درصد هر رتبه",
      label: "تحلیل آزمون ۱۴۰۵",
      summary: "مقایسهٔ سطح دشواری ۱۴۰۵ با ۱۴۰۴، درصد لازم برای رتبه‌های برتر و نقش ریاضی و زبان در کارنامه‌ها.",
    },
    {
      href: "/guides/historical-budget-computer-engineering",
      title: "بودجه‌بندی تاریخی کنکور ارشد مهندسی کامپیوتر",
      label: "بودجه‌بندی رسمی",
      summary: "مرجع سهم سؤالات هر درس در دفترچه‌های ادوار گذشتهٔ مجموعهٔ ۱۲۷۷.",
    },
    {
      href: "/guides/computer-it-cs-comparison",
      title: "مقایسهٔ مهندسی کامپیوتر، فناوری اطلاعات و علوم کامپیوتر",
      label: "انتخاب مسیر",
      summary: "مقایسهٔ مواد رسمی ۱۴۰۶، ضرایب و نوع مسئله در مجموعه‌های ۱۲۷۷، ۱۲۷۶ و ۱۲۰۹.",
    },
    {
      href: "/guides/computer-engineering-master-specializations",
      title: "مقایسهٔ گرایش‌های ارشد مهندسی کامپیوتر",
      label: "شناخت گرایش",
      summary: "چارچوب بررسی نرم‌افزار، هوش، معماری، شبکه و امنیت بر اساس درس، استاد و آزمایشگاه.",
    },
    {
      href: "/subjects/software-engineering",
      title: "مهندسی نرم‌افزار؛ دانش تکمیلی مسیر کامپیوتر",
      label: "صفحهٔ درس",
      summary: "وضعیت درس در دفترچهٔ ۱۴۰۶، پیش‌نیازها و نقش آن در مسیر مهندسی کامپیوتر.",
    },
  ],
  "master-computer-engineering-subjects-1406": [
    {
      href: "/guides/historical-budget-computer-engineering",
      title: "بودجه‌بندی تاریخی کنکور ارشد مهندسی کامپیوتر",
      label: "بودجه‌بندی رسمی",
      summary: "مرجع سهم سؤالات هر درس در دفترچه‌های ادوار گذشتهٔ مجموعهٔ ۱۲۷۷.",
    },
    {
      href: "/subjects/software-engineering",
      title: "مهندسی نرم‌افزار؛ دانش تکمیلی مسیر کامپیوتر",
      label: "صفحهٔ درس",
      summary: "وضعیت درس در دفترچهٔ ۱۴۰۶، پیش‌نیازها و نقش آن در مسیر مهندسی کامپیوتر.",
    },
  ],
  "master-information-technology-1406": [
    {
      href: "/guides/historical-budget-information-technology",
      title: "بودجه‌بندی تاریخی کنکور ارشد مهندسی فناوری اطلاعات",
      label: "بودجه‌بندی رسمی",
      summary: "مرجع سهم سؤالات هر درس در دفترچه‌های ادوار گذشتهٔ مجموعهٔ ۱۲۷۶.",
    },
    {
      href: "/guides/computer-it-cs-comparison",
      title: "مقایسهٔ مهندسی کامپیوتر، فناوری اطلاعات و علوم کامپیوتر",
      label: "انتخاب مسیر",
      summary: "تفاوت مواد رسمی ۱۴۰۶ و ضرایب سه مجموعهٔ ۱۲۷۷، ۱۲۷۶ و ۱۲۰۹.",
    },
    {
      href: "/guides/information-technology-specializations-careers",
      title: "گرایش‌ها و مسیرهای حرفه‌ای فناوری اطلاعات",
      label: "شناخت گرایش",
      summary: "تفکیک لایهٔ فنی (شبکه، داده، امنیت) و لایهٔ سازمانی IT بر اساس سرفصل و پروژه.",
    },
    {
      href: "/subjects/it-management",
      title: "اصول و خدمات فناوری اطلاعات؛ دانش تکمیلی مسیر IT",
      label: "صفحهٔ درس",
      summary: "وضعیت درس در دفترچهٔ ۱۴۰۶ و نگاه سازمانی به خدمات و تجارت الکترونیکی.",
    },
  ],
  "master-information-technology-subjects-1406": [
    {
      href: "/guides/historical-budget-information-technology",
      title: "بودجه‌بندی تاریخی کنکور ارشد مهندسی فناوری اطلاعات",
      label: "بودجه‌بندی رسمی",
      summary: "مرجع سهم سؤالات هر درس در دفترچه‌های ادوار گذشتهٔ مجموعهٔ ۱۲۷۶.",
    },
    {
      href: "/subjects/it-management",
      title: "اصول و خدمات فناوری اطلاعات؛ دانش تکمیلی مسیر IT",
      label: "صفحهٔ درس",
      summary: "وضعیت درس در دفترچهٔ ۱۴۰۶ و نگاه سازمانی به خدمات و تجارت الکترونیکی.",
    },
  ],
  "master-computer-science-1406": [
    {
      href: "/guides/historical-budget-computer-science",
      title: "بودجه‌بندی تاریخی کنکور ارشد علوم کامپیوتر",
      label: "بودجه‌بندی رسمی",
      summary: "مرجع سهم سؤالات هر درس در دفترچه‌های ادوار گذشتهٔ مجموعهٔ ۱۲۰۹.",
    },
    {
      href: "/guides/computer-it-cs-comparison",
      title: "مقایسهٔ مهندسی کامپیوتر، فناوری اطلاعات و علوم کامپیوتر",
      label: "انتخاب مسیر",
      summary: "مقایسهٔ مجموعهٔ ۱۲۰۹ با ۱۲۷۷ و ۱۲۷۶ از نظر ریاضیات، الگوریتم و ضرایب ۱۴۰۶.",
    },
    {
      href: "/guides/computer-science-specializations-research",
      title: "گرایش‌ها و مسیر پژوهشی علوم کامپیوتر",
      label: "شناخت گرایش",
      summary: "چارچوب شناخت شاخه‌های نظری، الگوریتمی و محاسباتی و سنجش آمادگی ریاضی.",
    },
  ],
  "master-computer-science-subjects-1406": [
    {
      href: "/guides/historical-budget-computer-science",
      title: "بودجه‌بندی تاریخی کنکور ارشد علوم کامپیوتر",
      label: "بودجه‌بندی رسمی",
      summary: "مرجع سهم سؤالات هر درس در دفترچه‌های ادوار گذشتهٔ مجموعهٔ ۱۲۰۹.",
    },
  ],
};

function staticGuideRelated(slug: string, phase12?: Phase12Page): RelatedPublicItem[] {
  const base: RelatedPublicItem[] = (phase12?.internalLinks ?? []).map((item) => ({
    href: canonicalHref(item.href),
    title: item.title,
    label: item.label,
    summary: item.description,
  }));
  const seen = new Set<string>([`/guides/${slug}`, ...base.map((item) => item.href)]);
  const pushUnique = (item: RelatedPublicItem) => {
    const href = canonicalHref(item.href);
    if (seen.has(href)) return;
    seen.add(href);
    base.push({ ...item, href });
  };
  for (const companion of TRACK_COMPANION_LINKS[slug] ?? []) {
    pushUnique(companion);
  }
  if (phase12?.kind === "PLANNING") {
    pushUnique({
      href: "/study-planner",
      title: "برنامه‌ریز هوشمند مطالعه و روزشمار کنکور کامپیوتر ۱۴۰۶",
      label: "ابزار برنامه‌ریز",
      summary: "روزشمار تا ۱۶ اردیبهشت و تقسیم خودکار ساعت هفتگی هر ۱۱ درس با خروجی PDF رایگان.",
    });
    let added = 0;
    for (const candidateSlug of PLANNING_SIBLING_PRIORITY) {
      if (added >= 2) break;
      if (candidateSlug === slug || isMergedGuide(candidateSlug)) continue;
      const sibling = phase12PlanningPages.find((page) => page.slug === candidateSlug);
      if (!sibling) continue;
      const href = canonicalHref(`/guides/${sibling.slug}`);
      if (seen.has(href)) continue;
      seen.add(href);
      base.push({
        href,
        title: sibling.title,
        label: sibling.category,
        summary: sibling.description,
      });
      added += 1;
    }
  }
  return base;
}

const MASTER_1406_SUBJECTS_SECTION: EditorialPage["sections"][number] = {
  title: "جدول ۱۱ درس کنکور ارشد کامپیوتر ۱۴۰۶ و لینک تمرین هر درس",
  paragraphs: [
    "برای مطالعهٔ هدفمند در مجموعهٔ ۱۲۷۷، بهتر است هر یک از ۱۱ درس رسمی ۱۴۰۶ را کنار جایگاه آن در سه بستهٔ ضریب‌دار ببینی و هم‌زمان پس از خواندن هر فصل، تست‌های کنکور همان فصل را حل کنی.",
  ],
  table: {
    headers: ["درس رسمی ۱۴۰۶", "بسته و ضریب", "وضعیت نسبت به ۱۴۰۵"],
    rows: [
      ["زبان عمومی و تخصصی انگلیسی", "زبان (ضریب ۱)", "تداوم از سال‌های قبل (۲۰ تا ۲۵ تست در ادوار گذشته)"],
      ["ریاضیات گسسته", "ریاضیات (ضریب ۲)", "مشترک با ۱۴۰۵؛ فصل‌های گراف و ترکیبیات پرتکرار"],
      ["آمار و احتمال مهندسی", "ریاضیات (ضریب ۲)", "مشترک با ۱۴۰۵؛ احتمال، متغیر تصادفی و آزمون فرض"],
      ["جبر خطی", "ریاضیات (ضریب ۲)", "جدید در ۱۴۰۶ (جایگزین ریاضی عمومی ۱ و ۲)"],
      ["مبانی کامپیوتر و برنامه‌سازی", "تخصصی (ضریب ۴)", "جدید در ۱۴۰۶ (متمرکز بر C/C++، اشاره‌گر و بازگشت)"],
      ["مدارهای منطقی", "تخصصی (ضریب ۴)", "مشترک؛ مدارهای ترکیبی و ترتیبی سنکرون"],
      ["معماری کامپیوتر", "تخصصی (ضریب ۴)", "مشترک؛ حافظهٔ نهان، پایپ‌لاین و محاسبات"],
      ["داده‌ساختارها و الگوریتم‌ها", "تخصصی (ضریب ۴)", "پرتست‌ترین محور تخصصی در ادوار گذشته (درخت، گراف، پیچیدگی و DP)"],
      ["نظریه زبان‌ها و ماشین‌ها", "تخصصی (ضریب ۴)", "مشترک؛ زبان‌های منظم، مستقل از متن و تورینگ"],
      ["سیستم‌های عامل", "تخصصی (ضریب ۴)", "مشترک؛ همگام‌سازی، زمان‌بندی CPU و مدیریت حافظه"],
      ["هوش مصنوعی", "تخصصی (ضریب ۴)", "مشترک؛ جست‌وجوی آگاهانه، CSP، منطق و یادگیری ماشین"],
    ],
  },
  links: [
    { label: "مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶ (صفحهٔ اصلی و ۱۲ ابزار رایگان)", href: "/" },
    { label: "نقشهٔ کامل درس‌ها و پیش‌نیازها", href: "/subjects" },
    { label: "بانک تست فصل‌به‌فصل کنکور کامپیوتر", href: "/questions/subjects" },
    { label: "درس‌نامه‌ها و تمرین‌های حل‌شده", href: "/lesson-notes" },
    { label: "تخمین رتبه با ضرایب جدید ۱۴۰۶", href: "/rank-calculator/master-computer-engineering" },
    { label: "ماشین‌حساب درصد نمرهٔ منفی و زمان‌بندی جلسه ۱۴۰۶", href: "/percent-calculator" },
    { label: "برنامه‌ریز هوشمند مطالعه و روزشمار کنکور ۱۴۰۶", href: "/study-planner" },
    { label: "تحلیل کنکور ارشد کامپیوتر ۱۴۰۵ (دشواری و کارنامه‌ها)", href: "/articles/exam-1405-analysis" },
    { label: "بانک ۱٬۹۸۲ کارنامهٔ واقعی ۱۴۰۴ و ۱۴۰۵", href: "/report-cards" },
    { label: "جست‌وجوی ۶۸۵ کد رشته‌محل و ۶٬۸۹۰ ظرفیت رسمی", href: "/programs" },
    { label: "بانک ۱۲۰ واژهٔ پرتکرار زبان + فلش‌کارت رایگان", href: "/english-vocab" },
    { label: "فهرست یک‌صفحه‌ای ۱۳۷ مبحث پرتکرار کنکور ۱۴۰۶", href: "/topics" },
    { label: "دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶ (کد ۱۲۷۷)", href: "/guides/master-computer-engineering-subjects-1406" },
    { label: "منابع کنکور ارشد کامپیوتر ۱۴۰۶ (مقایسهٔ مرجع و جزوه)", href: "/articles/master-computer-references-1406" },
    { label: "بودجه‌بندی کنکور ارشد کامپیوتر ۱۴۰۶", href: "/budget" },
    { label: "راهنمای انتخاب رشته و کارنامه‌ها", href: "/admissions" },
    { label: "دوره‌های ویدیویی و جزوه‌های تخصصی", href: "/products" },
  ],
};

const MASTER_1406_EXTRA_FAQS: NonNullable<EditorialPage["faq"]> = [
  {
    question: "تعداد سؤالات کنکور ارشد کامپیوتر ۱۴۰۶ چقدر است؟",
    answer:
      "تعداد قطعی سؤالات هر درس در فرمت جدید ۱۴۰۶ با انتشار دفترچهٔ آزمون مشخص می‌شود. در کنکور ۱۴۰۵ مهندسی کامپیوتر ۱۲۵ سؤال در بخش‌های زبان، ریاضی و تخصصی مطرح شد که جزئیات کامل ۱۳۸۹ تا ۱۴۰۵ در صفحهٔ بودجه‌بندی آمده است.",
  },
  {
    question: "بهترین منابع کنکور ارشد کامپیوتر ۱۴۰۶ چیست؟",
    answer:
      "برای هر درس یک کتاب مرجع استاندارد (مثل کورمن برای الگوریتم، پترسون برای معماری، سیلبرشاتز برای سیستم‌عامل، مانو برای مدار منطقی و روزن برای گسسته) یا جزوهٔ خلاصهٔ کنکوری را در کنار حل فصل‌به‌فصل تست‌های کنکور ۱۰ تا ۱۵ سال اخیر با پاسخ تشریحی انتخاب کن.",
  },
  {
    question: "تفاوت مجموعهٔ ۱۲۷۷ مهندسی کامپیوتر با IT (۱۲۷۶) و علوم کامپیوتر (۱۲۰۹) چیست؟",
    answer:
      "در سال ۱۴۰۶ مجموعهٔ ۱۲۷۷ شامل جبر خطی، مدار منطقی، معماری و نظریهٔ زبان‌هاست اما شبکه و پایگاه داده ندارد؛ در مقابل مجموعهٔ ۱۲۷۶ (فناوری اطلاعات) شبکه و پایگاه داده دارد و جبر خطی و معماری ندارد. مجموعهٔ ۱۲۰۹ (علوم کامپیوتر) دو کد ضریب مجزا و تمرکز ریاضی و نظری بالاتری دارد.",
  },
];

function withMaster1406PillarEnrichment(guide: EditorialPage): EditorialPage {
  if (guide.slug === "master-computer-engineering-1406") {
    return {
      ...guide,
      title: "راهنمای مجموعه ۱۲۷۷ کنکور ارشد مهندسی کامپیوتر ۱۴۰۶",
      sections: [...guide.sections, MASTER_1406_SUBJECTS_SECTION],
      faq: [...(guide.faq ?? []), ...MASTER_1406_EXTRA_FAQS],
    };
  }
  if (guide.slug === "master-computer-engineering-subjects-1406") {
    return {
      ...guide,
      title: "دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶ (کد ۱۲۷۷؛ ساختار ۱-۲-۴)",
      sections: [
        ...guide.sections,
        {
          title: "اینفوگرافیک و مقایسهٔ دروس و ضرایب ۱۴۰۶ (۱۲۷۷ در برابر ۱۲۷۶ و ۱۲۰۹)",
          image: {
            src: "/brand/infographics/doroos-zarayeb-konkur-arshad-computer-1406.png",
            alt: "جدول تصویری دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶ (مجموعه ۱۲۷۷ با ضرایب ۱، ۲ و ۴)",
            caption: "نمای یک‌صفحه‌ای ۱۱ درس رسمی مجموعهٔ ۱۲۷۷ با ضرایب ۱-۲-۴ و ۵ درس حذف‌شده در کنکور ۱۴۰۶.",
            width: 1200,
            height: 675,
          },
          paragraphs: [
            "برای جلوگیری از اشتباه گرفتن مواد امتحانی مهندسی کامپیوتر (۱۲۷۷) با فناوری اطلاعات (۱۲۷۶) و علوم کامپیوتر (۱۲۰۹)، مقایسهٔ دقیق سه مجموعه در جدول زیر جمع‌بندی شده است:",
          ],
          table: {
            headers: ["مجموعهٔ امتحانی ۱۴۰۶", "زبان انگلیسی", "بستهٔ ریاضیات", "بستهٔ دروس تخصصی"],
            rows: [
              ["مهندسی و علم کامپیوتر (۱۲۷۷)", "ضریب ۱ (۱۴٫۳٪)", "ضریب ۲ (۲۸٫۶٪): گسسته، آمار و احتمال، جبر خطی (جدید)", "ضریب ۴ (۵۷٫۱٪): مبانی برنامه‌سازی (جدید)، مدار، معماری، ساختمان داده و الگوریتم، نظریه، سیستم‌عامل، هوش"],
              ["فناوری اطلاعات — IT (۱۲۷۶)", "ضریب ۱", "ضریب ۲: گسسته و آمار و احتمال مهندسی", "ضریب ۴: مبانی برنامه‌سازی، ساختمان داده و الگوریتم، سیستم‌عامل، شبکه، پایگاه داده، هوش"],
              ["علوم کامپیوتر (۱۲۰۹)", "ضریب ۲", "ضریب ۳: ریاضی عمومی، جبر خطی، آمار و احتمال", "ضریب ۴: ساختمان داده و الگوریتم، نظریهٔ محاسبه، منطق، گراف و ترکیبیات"],
            ],
          },
          links: [
            { label: "مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶", href: "/" },
            { label: "سازندهٔ ترکیب درصد و حذف درس ۱۴۰۶", href: "/subject-planner" },
            { label: "تخمین رتبه رایگان ارشد کامپیوتر ۱۴۰۶", href: "/rank-calculator/master-computer-engineering" },
            { label: "بودجه‌بندی ۱۷ ساله و جدول ۱۴۰۵", href: "/budget" },
            { label: "بهترین منابع هر ۱۱ درس ۱۴۰۶", href: "/articles/master-computer-references-1406" },
            { label: "نقشهٔ ۱۳۷ مبحث پرتکرار کنکور ۱۴۰۶", href: "/topics" },
          ],
        },
      ],
      faq: [
        ...(guide.faq ?? []),
        {
          question: "آیا ضرایب گرایش‌های هوش مصنوعی، نرم‌افزار و معماری در ۱۴۰۶ با هم فرق دارد؟",
          answer: "خیر؛ در مجموعهٔ ۱۲۷۷ سال ۱۴۰۶ ضرایب یکپارچه شده‌اند و برای تمام گرایش‌ها زبان ضریب ۱، ریاضیات ضریب ۲ و تخصصی ضریب ۴ دارد.",
        },
        {
          question: "کدام ۵ درس از کنکور ارشد مهندسی کامپیوتر ۱۴۰۶ حذف شده‌اند؟",
          answer: "ریاضی عمومی ۱ و ۲، شبکه‌های کامپیوتری، پایگاه داده‌ها، سیگنال‌ها و سیستم‌ها و الکترونیک دیجیتال از کد ۱۲۷۷ حذف و جبر خطی و مبانی برنامه‌سازی اضافه شده‌اند.",
        },
      ],
    };
  }
  if (guide.slug === "master-exam-changes-1406") {
    return {
      ...guide,
      sections: [
        ...guide.sections,
        {
          title: "اینفوگرافیک و مقایسهٔ عملی ۱۴۰۵ در برابر ۱۴۰۶",
          image: {
            src: "/brand/infographics/doroos-zarayeb-konkur-arshad-computer-1406.png",
            alt: "اینفوگرافیک تغییرات دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶ نسبت به ۱۴۰۵",
            caption: "خلاصهٔ تصویری حذف ۵ درس قدیم، افزودن جبر خطی و مبانی برنامه‌سازی و فرمول جدید ۱-۲-۴ در ۱۴۰۶.",
            width: 1200,
            height: 675,
          },
          paragraphs: [
            "حذف ۵ درس و یکپارچه‌سازی ضرایب به نفع داوطلبانی است که به‌جای پراکنده‌خوانی، ۵ تا ۶ درس پربازدهٔ بستهٔ ضریب ۴ را عمیق می‌بندند:",
          ],
          table: {
            headers: ["محور تغییر", "کنکور ۱۴۰۵ و قبل", "کنکور ۱۴۰۶ (کد ۱۲۷۷)", "اقدام پیشنهادی"],
            rows: [
              ["ساختار ضرایب", "۴ کد ضریب جداگانه (جمع ۱۵)", "فرمول واحد ۱-۲-۴ برای همهٔ گرایش‌ها", "اولویت مطلق با بستهٔ تخصصی (۵۷٫۱٪ وزن کل)"],
              ["ریاضی عمومی ۱ و ۲", "حاضر در دفترچه", "حذف و جایگزینی با جبر خطی", "تمرین فصل‌به‌فصل جبر خطی در بانک تست"],
              ["شبکه و پایگاه داده", "حاضر در ۱۲۷۷", "حذف از ۱۲۷۷ (باقیمانده در ۱۲۷۶ IT)", "در دفترچهٔ ۱۴۰۵ فقط ۸۴ سؤال مشترک را بزن"],
              ["مبانی برنامه‌سازی", "حذف‌شده در ۹۹–۱۴۰۵", "بازگشت با ضریب ۴", "تست‌های C/C++ و اشاره‌گر را از بانک سؤال کار کن"],
            ],
          },
          links: [
            { label: "مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶", href: "/" },
            { label: "جدول کامل دروس و ضرایب ۱۴۰۶", href: "/guides/master-computer-engineering-subjects-1406" },
            { label: "استراتژی حذف درس ۱۴۰۶", href: "/subject-planner" },
            { label: "پوستر چاپی A4 تغییرات ۱۴۰۶", href: "/poster-1406" },
          ],
        },
      ],
    };
  }
  return guide;
}

export default async function GuidePage({ params: pendingParams }: { params: Promise<{ slug: string }> }) {
  const params = await pendingParams;
  // next.config.mjs answers these first; this keeps the merge if that layer is bypassed.
  if (isMergedGuide(params.slug)) permanentRedirect(canonicalHref(`/guides/${params.slug}`));
  const result = await loadGuide(params.slug);
  const phase12 = findPhase12Page(params.slug);
  if (result.article) {
    // An article reached here is redirected to /articles by middleware.ts; if
    // that list was stale, the page still shows it, with its own canonical.
    const article = withGuideSeoOverride(result.article);
    const [related, fallbackShareImage] = await Promise.all([
      relatedContent(article),
      loadGuideFallbackImage(article),
    ]);
    const view = (
      <PublicArticleView
        article={article}
        related={related}
        fallbackShareImage={fallbackShareImage}
        inferredSubjectCodes={effectiveArticleSubjectCodes(article)}
      />
    );
    return phase12 ? <div data-phase12="verified-guide">{view}</div> : view;
  }
  const phase33Guide = findPhase33Guide(params.slug);
  const phase35Guide = findPhase35PhdGuide(params.slug);
  const phase36Guide = findPhase36Guide(params.slug);
  const phase37Guide = findPhase37UniversityGuide(params.slug);
  const phase38Guide = findPhase38StrategicGuide(params.slug);
  const phase41Guide = findPhase41Guide(params.slug);
  const phase47Guide = findPhase47Guide(params.slug);
  const phase51Guide = findPhase51Guide(params.slug);
  const phase52Guide = findPhase52Guide(params.slug);
  const phase54Guide = findPhase54Guide(params.slug);
  const phase55Guide = findPhase55Guide(params.slug);
  const phase57Guide = findPhase57Guide(params.slug);
  const phase58Guide = findPhase58Guide(params.slug);
  const phase80Guide = findPhase80Guide(params.slug);
  const phase81Guide = findPhase81Guide(params.slug);
  const phase82Guide = findPhase82Guide(params.slug);
  const phase84Guide = findPhase84Guide(params.slug);
  const phase86Guide = findPhase86Guide(params.slug);
  const phase88Guide = findPhase88Guide(params.slug);
  const baseGuide = findEditorialPage(params.slug) ?? findPhase12EditorialPage(params.slug) ?? phase33Guide ?? phase35Guide ?? phase36Guide ?? phase37Guide ?? phase38Guide ?? phase41Guide ?? phase47Guide ?? phase51Guide ?? phase52Guide ?? phase54Guide ?? phase55Guide ?? phase57Guide ?? phase58Guide ?? phase80Guide ?? phase81Guide ?? phase82Guide ?? phase84Guide ?? phase86Guide ?? phase88Guide;
  const staticGuide = baseGuide && withReview(baseGuide, (await loadGuideReviews(cached)).get(baseGuide.slug));
  if (!staticGuide || ![...guides, ...phase12EditorialPages, ...phase33Guides, ...phase35PhdGuides, ...phase36Guides, ...phase37UniversityGuides, ...phase38StrategicGuides, ...phase41Guides, ...phase47Guides, ...phase51Guides, ...phase52Guides, ...phase54Guides, ...phase55Guides, ...phase57Guides, ...phase58Guides, ...phase80Guides, ...phase81Guides, ...phase82Guides, ...phase84Guides, ...phase86Guides, ...phase88Guides].some((item) => item.slug === params.slug)) {
    if (result.unavailable) throw new Error("Public content service is unavailable");
    notFound();
  }
  const enrichedStaticGuide = withMaster1406PillarEnrichment(staticGuide);
  const shareImage = guideShareImage(enrichedStaticGuide.slug, await loadSubjectShareImages(), enrichedStaticGuide.title);
  const relatedStatic = phase33Guide
    ? phase33RelatedLinks(phase33Guide.slug)
    : phase35Guide
      ? phase35RelatedLinks(phase35Guide.slug)
      : phase36Guide
        ? phase36RelatedLinks(phase36Guide.slug)
        : phase37Guide
          ? phase37RelatedLinks(phase37Guide.slug)
          : phase38Guide
            ? phase38RelatedLinks(phase38Guide.slug)
            : phase41Guide
              ? phase41RelatedLinks(phase41Guide.slug)
              : phase47Guide
                ? phase47RelatedLinks(phase47Guide.slug)
                : phase51Guide
                  ? phase51RelatedLinks(phase51Guide.slug)
                  : phase52Guide
                    ? phase52RelatedLinks(phase52Guide.slug)
                    : phase54Guide
                      ? phase54RelatedLinks(phase54Guide.slug)
                      : phase55Guide
                        ? phase55RelatedLinks(phase55Guide.slug)
                        : phase57Guide
                          ? phase57RelatedLinks(phase57Guide.slug)
                          : phase58Guide
                            ? phase58RelatedLinks(phase58Guide.slug)
                            : phase80Guide
                              ? phase80RelatedLinks(phase80Guide.slug)
                              : phase81Guide
                                ? phase81RelatedLinks(phase81Guide.slug)
                                : phase82Guide
                                  ? phase82RelatedLinks(phase82Guide.slug)
                                  : phase84Guide
                                    ? phase84RelatedLinks(phase84Guide.slug)
                                    : phase86Guide
                                      ? phase86RelatedLinks(phase86Guide.slug)
                                      : phase88Guide
                                        ? phase88RelatedLinks(phase88Guide.slug)
                                        : staticGuideRelated(enrichedStaticGuide.slug, phase12);
  const view = (
    <EditorialPageView
      page={enrichedStaticGuide}
      basePath="/guides"
      related={relatedStatic}
      showOfficialDisclaimer={!phase12 || phase12.kind === "OFFICIAL"}
      shareImage={shareImage}
    />
  );
  return phase12 ? <div data-phase12="verified-guide">{view}</div> : view;
}
