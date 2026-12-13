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
  title: "تاریخ ثبت‌نام کنکور ارشد ۱۴۰۶ (۳۰ آذر تا ۶ دی) و زمان آزمون",
  description: "ثبت‌نام کنکور ارشد ۱۴۰۶ از ۳۰ آذر تا ۶ دی ۱۴۰۵ و آزمون ۱۶ و ۱۷ اردیبهشت ۱۴۰۶ است. تاریخ دکتری (۱۶ بهمن)، اطلاعیهٔ رسمی سنجش و چک‌لیست مدارک را ببین.",
};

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
