import { formatDuration, toPersianDigits } from "../../lib/format";
import { courseFormat, courseShortTitle, type CatalogCourse, type CourseCatalogItem } from "./catalog";
import { courseSubject, courseSubjectTitle } from "./course-visual";

interface Shelf {
  key: string;
  title: string | null;
  items: CourseCatalogItem[];
}

/** Courses of one subject side by side: the lesson course first, then its test course. */
export function shelvesOf(items: CourseCatalogItem[]): Shelf[] {
  const shelves = new Map<string, Shelf>();
  for (const item of items) {
    const key = courseSubject(item.course) ?? item.course.slug;
    const shelf = shelves.get(key) ?? { key, title: courseSubjectTitle(item.course), items: [] };
    shelf.items.push(item);
    shelves.set(key, shelf);
  }
  for (const shelf of shelves.values()) {
    shelf.items.sort((a, b) => Number(courseFormat(a.course) === "حل تست") - Number(courseFormat(b.course) === "حل تست"));
  }
  return [...shelves.values()];
}

type SampleCourse = Pick<CatalogCourse, "title" | "previewCount">;

function topic(title: string) {
  return courseShortTitle(title).replace(/^حل تست\s+/, "").trim();
}

function topicNames(courses: SampleCourse[]) {
  const names = [...new Set(courses.map(({ title }) => topic(title)).filter(Boolean))];
  if (!names.length || names.length > 2 || names.join("").length > 54) return "";
  return names.map((name) => `«${name}»`).join(" و ");
}

export function previewTotal(courses: SampleCourse[]) {
  return courses.reduce((total, course) => total + (course.previewCount ?? 0), 0);
}

export function catalogDescription(courses: SampleCourse[]) {
  const subjects = topicNames(courses);
  const count = previewTotal(courses);
  const intro = `سرفصل و مدت دوره‌های ${subjects || "کنکور ارشد و دکتری کامپیوتر"} را ببین.`;
  return count > 0
    ? `${intro} پیش از انتخاب دوره می‌توانی از ${toPersianDigits(count)} جلسهٔ رایگان شروع کنی.`
    : `${intro} مباحث هر فصل و شرایط دسترسی را در صفحهٔ دوره بررسی کن.`;
}

export const FREE_VIDEO_TITLE = "فیلم‌های رایگان کنکور ارشد کامپیوتر";

export function freeVideoDescription(courses: SampleCourse[], externalCount: number) {
  const samples = courses.filter(({ previewCount }) => (previewCount ?? 0) > 0);
  const subjects = topicNames(samples);
  const external = externalCount > 0 ? `${toPersianDigits(externalCount)} مجموعهٔ ویدیویی با لینک مستقیم به منبع اصلی` : "";
  if (!samples.length) return external ? `${external} را برای مطالعهٔ درس‌های کنکور کامپیوتر ببین.` : "ویدیوها و جلسه‌های رایگان برای شروع مطالعهٔ کنکور کامپیوتر.";
  const intro = `${toPersianDigits(previewTotal(samples))} جلسهٔ رایگان از ${toPersianDigits(samples.length)} دوره`;
  if (external) return `${intro} و ${external} را ببین.`;
  return `${intro} در زمینهٔ ${subjects || "کنکور کامپیوتر"} را بدون ثبت‌نام ببین.`;
}

type CourseDetails = Pick<CatalogCourse, "title" | "slug" | "description" | "durationMinutes"> & {
  modules: { lessons: { isPreview?: boolean }[] }[];
};

export function courseMetadata(course: CourseDetails) {
  // Preserve the supplied title and scope for any unrelated or future courses.
  const fallback = { title: course.title, description: course.description };
  const name = topic(course.title);
  if (!name || !/ارشد و دکتری/.test(course.title)) return fallback;
  const kind = courseFormat(course) === "حل تست" ? "حل تست" : "آموزش";
  const title = `${kind} ${name} برای کنکور ارشد و دکتری`;
  const previews = course.modules.flatMap((module) => module.lessons).filter((lesson) => lesson.isPreview).length;
  if (title.length > 60 || !course.modules.length) return fallback;
  const details = [
    `${toPersianDigits(course.modules.length)} فصل`,
    course.durationMinutes ? formatDuration(course.durationMinutes) : null,
    previews ? `${toPersianDigits(previews)} جلسهٔ نمونهٔ رایگان` : null,
  ].filter(Boolean).join("، ");
  const description = `دورهٔ ${title} کامپیوتر با ${details}. سرفصل و مباحث هر فصل را ببین.`;
  return { title, description: description.length <= 160 ? description : `دورهٔ ${title} کامپیوتر با ${details}.` };
}

export function companionCourse(course: Pick<CatalogCourse, "slug" | "title" | "subject">, courses: CatalogCourse[]) {
  const subject = courseSubject(course);
  if (!subject) return undefined;
  return courses.find((candidate) => candidate.slug !== course.slug && courseSubject(candidate) === subject
    && courseFormat(candidate) !== courseFormat(course));
}
