import type { PublicArticleRecord, PublicContentBlock } from "./public-content-meta";

// The official timetable can change before a versioned guide gets a new review.
// Keep its original claims and byline intact, and mark the outdated material separately.
export const REGISTRATION_SLUG = "registration-calendar-1406";

// Feeds only receive the summary. Pin the obsolete graphic by content, so a
// corrected upload using the same media key can be shared immediately.
const obsoleteChart = "71e74abbf1bf44b6096553858e38831853f68a47a865912d40ca56cdb7a1ab4a";
export function isSupersededCalendarImage(checksum: string) {
  return checksum === `sha256:${obsoleteChart}` || checksum === obsoleteChart;
}

export const REGISTRATION_NOTICE = {
  source: "https://www.sanjesh.org/fa-IR/sanjesh/4936/news/view/14591/14016/Staging",
  phdExtension: "https://www.sanjesh.org/fa-IR/sanjesh/4936/news/view/14591/13957/Staging",
  period: "۳۰ آذر تا ۶ دی ۱۴۰۵",
  title: "تاریخ ثبت‌نام کنکور ارشد ۱۴۰۶ و روزشمار آزمون (۱۶ اردیبهشت)",
  description: "روزشمار و تاریخ رسمی کنکور ارشد ۱۴۰۶: ثبت‌نام ۳۰ آذر تا ۶ دی ۱۴۰۵ و آزمون ۱۶ و ۱۷ اردیبهشت ۱۴۰۶ (دکتری ۱۶ بهمن) + اطلاعیهٔ سنجش و برنامه‌ریز مطالعه.",
};

export const REGISTRATION_1406_FAQS = [
  {
    question: "مهلت ثبت‌نام کنکور کارشناسی ارشد ۱۴۰۶ چه تاریخی است؟",
    answer:
      "بر اساس اطلاعیهٔ رسمی ۱۵ آذر سازمان سنجش، ثبت‌نام کنکور ارشد ۱۴۰۶ از ۳۰ آذر تا ۶ دی ۱۴۰۵ از طریق درگاه sanjesh.org انجام می‌شود و دفترچهٔ راهنمای ثبت‌نام هم‌زمان با شروع ثبت‌نام منتشر می‌گردد.",
  },
  {
    question: "تاریخ دقیق برگزاری کنکور ارشد کامپیوتر ۱۴۰۶ و دکتری ۱۴۰۶ کی است؟",
    answer:
      "کنکور کارشناسی ارشد ۱۴۰۶ در روزهای پنجشنبه و جمعه ۱۶ و ۱۷ اردیبهشت ۱۴۰۶ و آزمون دکتری کامپیوتر ۱۴۰۶ در روز جمعه ۱۶ بهمن ۱۴۰۵ برگزار می‌شود. روزشمار زنده و برنامه‌ریز هفتگی در /study-planner رایگان فعال است.",
  },
  {
    question: "آیا در ثبت‌نام کنکور ارشد ۱۴۰۶ می‌توان هم‌زمان در مهندسی کامپیوتر (۱۲۷۷) و IT (۱۲۷۶) شرکت کرد؟",
    answer:
      "خیر؛ در دفترچهٔ رسمی ۱۴۰۶ هر سه مجموعهٔ مهندسی و علم کامپیوتر (۱۲۷۷)، فناوری اطلاعات (۱۲۷۶) و علوم کامپیوتر (۱۲۰۹) مجموعهٔ اصلی هستند و داوطلب تنها مجاز به انتخاب یک رشتهٔ اصلی (در کنار یک رشتهٔ شناور مجاز در صورت تمایل) است.",
  },
  {
    question: "برای آمادگی تا ۱۶ اردیبهشت ۱۴۰۶ از کجا برنامهٔ مطالعه و منابع رایگان بگیرم؟",
    answer:
      "در سایت کنکور کامپیوتر ابتدا رایگان شروع کن: برنامه‌ریز هوشمند و روزشمار (/study-planner)، جدول ۱۱ درس و ضرایب ۱-۲-۴ (/guides/master-computer-engineering-subjects-1406) و آرشیو ۳۱۰ دفترچه PDF (/guides/booklets-and-answer-keys) همگی بدون ثبت‌نام باز هستند.",
  },
] as const;

const affected = [REGISTRATION_SLUG, "questions-and-coefficients", "master-computer-1406-preparation-guide"];

export function priorSchedule(slug: string, value: string) {
  return affected.includes(slug)
    && value.includes("۱۶ تا ۲۲ آذر") && !value.includes("۳۰ آذر تا ۶ دی");
}

export function needsScheduleNotice(article: Pick<PublicArticleRecord, "slug" | "quickAnswer" | "contentBlocks">) {
  if (!affected.includes(article.slug)) return false;
  return priorSchedule(article.slug, [article.quickAnswer, JSON.stringify(article.contentBlocks)].join(" "));
}

export function oldCalendarBlock(block: PublicContentBlock) {
  return block.media_key === "chart-registration-calendar-1406"
    || (block.type === "table" && /۱۴۴ روز|۲۲ آذر/.test(JSON.stringify(block.rows)))
    || (typeof block.text === "string" && /۱۶ تا ۲۲ آذر|۳ تا ۹ آبان ۱۴۰۵/.test(block.text));
}
