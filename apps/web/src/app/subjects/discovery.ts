import { phase11MasterTracks, phase11SubjectContent, type Phase11SubjectSlug } from "../../content/phase11";
import { isLessonNote } from "../../lib/lesson-notes";
import { isMergedArticle } from "../../lib/merged-pages";
import type { PublicArticleRecord } from "../../lib/public-content-meta";
import { courseFormat, type CatalogCourse } from "../courses/catalog";
import { courseSubject } from "../courses/course-visual";

const programs = { "1277": "کامپیوتر", "1276": "IT", "1209": "علوم کامپیوتر" };

/** Reuse the placements printed in the page instead of treating every subject as a CE paper. */
export function subjectSearch(slug: string, name: string, lead?: string | null) {
  if (!Object.hasOwn(phase11SubjectContent, slug)) {
    return { title: name, description: lead || `مسیر مطالعه و مطالب آموزشی مرتبط با ${name} را ببین.` };
  }
  const tracks = Object.values(phase11MasterTracks)
    .filter((track) => track.bundles.some((bundle) => bundle.subjectSlugs.includes(slug as Phase11SubjectSlug)))
    .map((track) => programs[track.collectionCode]);
  if (!tracks.length) {
    return {
      title: `سرفصل و مطالعهٔ ${name} | دانش تکمیلی`,
      description: `${name} در سه مجموعهٔ ارشد کامپیوتر، IT و علوم کامپیوتر ۱۴۰۶ درس مستقل نیست. سرفصل‌های آموزشی، پیش‌نیازها و مسیر مطالعهٔ تکمیلی را ببین.`,
    };
  }
  const path = tracks.length === 1 ? tracks[0] : tracks.slice(0, -1).join("، ") + " و " + tracks.at(-1);
  if (slug === "programming-fundamentals") {
    return {
      title: "مبانی کامپیوتر و برنامه‌سازی کنکور ارشد ۱۴۰۶ (ضریب ۴ و تست)",
      description: `راهنمای کامل ${name} در کنکور ارشد ${path} ۱۴۰۶ (بستهٔ تخصصی با ضریب ۴): سرفصل C/C++، اشاره‌گر و بازگشت، منابع مرجع و تمرین رایگان.`,
    };
  }
  if (slug === "linear-algebra") {
    return {
      title: "جبر خطی کنکور ارشد کامپیوتر ۱۴۰۶؛ سرفصل، ضریب ۲ و تست رایگان",
      description: `راهنمای کامل ${name} در کنکور ارشد ${path} ۱۴۰۶ (بستهٔ ریاضی با ضریب ۲ و ۳): ماتریس، فضای برداری، مقادیر ویژه، منابع مرجع و تمرین رایگان.`,
    };
  }
  const title = `سرفصل و ضریب ${name} ارشد ${tracks[0]} ۱۴۰۶`;
  const description = `جایگاه ${name} در کنکور ارشد ${path} ۱۴۰۶ را ببین. ضریب بستهٔ امتحانی، سرفصل‌ها و ترتیب مطالعه را برای برنامه‌ریزی بررسی کن.`;
  return {
    title: title.length <= 60 ? title : `${name} در ارشد ${tracks[0]} ۱۴۰۶`,
    description: description.length <= 160 ? description : `برای کنکور ارشد ${path} ۱۴۰۶، سرفصل‌های ${name}، ضریب بستهٔ امتحانی و ترتیب مطالعه را بررسی کن.`,
  };
}

/** A short title like «زبان» also occurs in نظریه زبان‌ها. Use the catalog's subject identity. */
export function subjectCourse(slug: string, courses: CatalogCourse[]) {
  const matching = courses.filter((course) => (course.subject?.code || courseSubject(course)) === slug);
  return matching.find((course) => courseFormat(course) === "درس‌نامه") ?? matching[0] ?? null;
}

type StudyArticle = Pick<PublicArticleRecord, "slug" | "title" | "contentType" | "subjectCodes" | "taxonomyTags">;
export interface StudyLink {
  href: string;
  title: string;
  kind: "بودجه‌بندی" | "پاسخ تشریحی" | "درس‌نامه" | "حل تست";
}

/** The input is the public summary feed. Only feature articles specific to this subject.
 * Keep the two most recent years ahead of sample sets and worked examples. */
export function subjectStudyLinks(subject: string, articles: StudyArticle[]): StudyLink[] {
  const annual: StudyLink[] = [];
  const budget: StudyLink[] = [];
  const notes: StudyLink[] = [];
  const seen = new Set<string>();
  for (const article of articles) {
    const { slug, title, subjectCodes } = article;
    if (article.contentType !== "ARTICLE" || subjectCodes?.length !== 1 || subjectCodes[0] !== subject ||
        seen.has(slug) || isMergedArticle(slug)) continue;
    const entry = { href: "/articles/" + slug, title };
    if (slug === subject + "-questions-per-year") budget.push({ ...entry, kind: "بودجه‌بندی" });
    else if (/^konkur-\d{4}-/.test(slug) && slug.endsWith("-" + subject + "-solutions")) {
      annual.push({ ...entry, kind: "پاسخ تشریحی" });
    } else if (isLessonNote(article)) {
      notes.push({ ...entry, kind: article.taxonomyTags.includes("درس‌نامه") ? "درس‌نامه" : "حل تست" });
    }
    seen.add(slug);
  }
  annual.sort((a, b) => b.href.localeCompare(a.href));
  return [...budget, ...annual.slice(0, 2), ...notes].slice(0, 14);
}
