import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "../../../lib/api";
import { formatDuration, formatToman, isoDuration, toPersianDigits } from "../../../lib/format";
import { AddToCartButton } from "../../../components/AddToCartButton";
import { PriceTag } from "../../../components/PriceTag";
import { VideoLicensePanel } from "../../../components/VideoLicensePanel";
import { CourseProgressPanel } from "../../../components/CourseProgressPanel";
import { StructuredData } from "../../../components/StructuredData";
import { SHARE_IMAGE, absoluteMediaUrl, absoluteUrl, pageMetadata, personReference } from "../../../lib/seo";
import { faqSchemaFromPairs } from "../../../lib/faq-schema";
import { SYLLABUS } from "../../../lib/syllabus";
import { CourseCover } from "../../../components/CourseCover";
import { Glyph } from "../../../components/SubjectIcon";
import { courseFormat, courseShortTitle, findDirectCourseProduct, type CatalogCourse, type CatalogProduct, type CourseInstructor } from "../catalog";
import { coursePublishers, courseSubject, courseSubjectTitle, courseTone } from "../course-visual";
import { companionCourse, courseMetadata } from "../discovery";
import "../course.css";

interface Lesson {
  id: string;
  title: string;
  order: number;
  isPreview?: boolean;
}

interface CourseModule {
  id: string;
  title: string;
  order: number;
  lessons: Lesson[];
}

interface Course {
  id: string;
  slug: string;
  title: string;
  description: string;
  accessMode?: "PUBLIC" | "ACCOUNT" | "ENTITLEMENT";
  subject?: { code: string; title: string } | null;
  instructors?: CourseInstructor[];
  durationMinutes?: number | null;
  coverUrl?: string | null;
  modules: CourseModule[];
  /** Handouts that come with the course; read in the student panel. */
  materials?: { slug: string; title: string; summary: string }[];
}

export const revalidate = 300;
export function generateStaticParams() {
  return [];
}
const cached = { revalidate: PUBLIC_PAGE_REVALIDATE };

const loadCourse = cache(async (slug: string) => {
  try {
    return {
      course: await apiGetPublic<Course>(`/courses/${encodeURIComponent(slug)}`, cached),
      unavailable: false,
    };
  } catch {
    return { course: null, unavailable: true };
  }
});

const loadCourseProduct = cache(async (courseSlug: string) => {
  try {
    const products = await apiGetPublic<CatalogProduct[]>("/products", cached);
    return {
      product: findDirectCourseProduct(products ?? [], courseSlug),
      unavailable: products === null,
    };
  } catch {
    return { product: null, unavailable: true };
  }
});

export async function generateMetadata({ params: pendingParams }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const params = await pendingParams;
  const result = await loadCourse(params.slug);
  if (!result.course) return {};
  const coverImage = result.course.coverUrl
    ? {
        url: absoluteMediaUrl(result.course.coverUrl),
        width: 1280,
        height: 720,
        alt: result.course.title,
      }
    : undefined;
  return pageMetadata({
    ...courseMetadata(result.course),
    path: `/courses/${result.course.slug}`,
    image: coverImage,
  });
}

const ACCESS_LABEL = { PUBLIC: "دورهٔ رایگان", ACCOUNT: "ویژهٔ اعضا", ENTITLEMENT: "دورهٔ تخصصی" } as const;

/**
 * A chapter title is often typed as «نام فصل: مبحث؛ مبحث؛ …», the whole
 * syllabus of the chapter in one heading eight lines tall on a phone. The
 * name is the heading; the rest is the chapter's list of topics.
 */
const CHAPTER_NAME_MAX = 48;
function splitChapter(title: string) {
  const at = title.search(/[:：]/);
  if (at < 2 || at > CHAPTER_NAME_MAX) return { name: title, topics: [] as string[] };
  const topics = title.slice(at + 1).split(/[؛;]/).map((part) => part.trim().replace(/[.،]$/, "")).filter(Boolean);
  return topics.length >= 2 ? { name: title.slice(0, at).trim(), topics } : { name: title, topics: [] as string[] };
}
const chapterName = (title: string) => splitChapter(title).name;
const chapterTopics = (title: string) => splitChapter(title).topics;

export default async function CoursePage({ params: pendingParams }: { params: Promise<{ slug: string }> }) {
  const params = await pendingParams;
  const courseResult = await loadCourse(params.slug);
  if (!courseResult.course) {
    if (courseResult.unavailable) throw new Error("Public learning service is unavailable");
    notFound();
  }
  const course = courseResult.course;
  const accessMode = course.accessMode ?? "ENTITLEMENT";
  const [productResult, catalog] = await Promise.all([
    accessMode === "ENTITLEMENT" ? loadCourseProduct(course.slug) : { product: null, unavailable: false },
    apiGetPublic<CatalogCourse[]>("/courses", cached).catch(() => null),
  ]);
  const companion = companionCourse(course, catalog ?? []);
  const meta = courseMetadata(course);
  const product = productResult.product;
  const path = `/courses/${course.slug}`;
  const lessons = course.modules.flatMap((module) => module.lessons);
  const materials = course.materials ?? [];
  const publishers = coursePublishers(course);
  const subject = courseSubject(course);
  const subjectTitle = courseSubjectTitle(course);
  const firstLessonId = lessons[0]?.id;
  const previews = lessons.filter((lesson) => lesson.isPreview);
  const previewCount = previews.length;
  const firstPreviewId = previews[0]?.id;
  const purchasableProduct = accessMode === "ENTITLEMENT" ? product : null;
  const courseImage = course.coverUrl
    ? absoluteMediaUrl(course.coverUrl)
    : absoluteUrl(SHARE_IMAGE.url);
  const instructors = (course.instructors ?? []).map((inst) => personReference(inst));
  const courseAbout = subject
    ? {
        "@type": "DefinedTerm",
        "@id": `${absoluteUrl(`/subjects/${subject}`)}#term`,
        name: subjectTitle ?? subject,
        url: absoluteUrl(`/subjects/${subject}`),
      }
    : subjectTitle;
  const syllabusSections = course.modules.map((module) => {
    const { name, topics } = splitChapter(module.title);
    const lessonTitles = module.lessons.map((lesson) => lesson.title).filter(Boolean);
    const description = topics.length > 0
      ? topics.join("، ")
      : lessonTitles.length > 0
        ? lessonTitles.join("، ")
        : undefined;
    return {
      "@type": "Syllabus",
      name,
      ...(description ? { description } : {}),
    };
  });
  const shortName = courseShortTitle(course.title);
  const courseFaqs = [
    {
      question: `آیا قبل از خرید دورهٔ ${shortName} می‌توانم جلسه‌های نمونه را رایگان ببینم؟`,
      answer:
        "بله؛ سیاست کنکور کامپیوتر «اول کاملاً رایگان استفاده و امتحان کن، بعد اگر راضی بودی با حداقل هزینه بخر» است. جلسه‌های نمونهٔ همین دوره و ۱۶ فیلم آموزشی رایگان کانال در /free-videos بدون نیاز به خرید و ثبت‌نام باز هستند.",
    },
    {
      question: `آیا سرفصل دورهٔ ${shortName} مطابق کنکور ارشد و دکتری ۱۴۰۶ است؟`,
      answer:
        "بله؛ تمام فصل‌ها بر پایهٔ آخرین سرفصل رسمی مجموعهٔ ۱۲۷۷ ارشد (ضریب ۴ تخصصی) و دکتری ۱۴۰۶ تنظیم شده‌اند و مفاهیم از پایه تا حل تشریحی تست‌های کنکور پوشش داده می‌شوند.",
    },
    {
      question: "چطور در کنار این دوره، تست‌های کنکور سال‌های قبل را تمرین کنم؟",
      answer:
        "بلافاصله پس از پایان هر فصل از دوره، وارد بانک تست فصل‌به‌فصل (/questions/subjects) شو و تست‌های کنکور ادوار گذشتهٔ همان فصل را با پاسخ تشریحی و آزمون زمان‌دار تمرین کن.",
    },
    {
      question: "آیا می‌توانم فقط همین تک‌درس را بدون خرید پکیج‌های گران‌قیمت تهیه کنم؟",
      answer:
        "بله؛ برخلاف پکیج‌های اجباری، در صفحهٔ محصولات (/products) می‌توانی دقیقاً همان تک‌درس یا بانک تست مورد نیازت را با حداقل هزینه جداگانه تهیه کنی.",
    },
  ] as const;
  const courseFaqSchema = faqSchemaFromPairs([...courseFaqs], absoluteUrl(path));
  const schemas: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "WebPage",
      "@id": `${absoluteUrl(path)}#webpage`,
      url: absoluteUrl(path),
      name: meta.title,
      description: meta.description,
      primaryImageOfPage: {
        "@type": "ImageObject",
        url: courseImage,
        width: course.coverUrl ? 1280 : SHARE_IMAGE.width,
        height: course.coverUrl ? 720 : SHARE_IMAGE.height,
      },
      inLanguage: "fa-IR",
      isPartOf: { "@id": absoluteUrl("/#website") },
      mainEntity: { "@id": `${absoluteUrl(path)}#course` },
    },
    {
      "@context": "https://schema.org",
      "@type": "Course",
      "@id": `${absoluteUrl(path)}#course`,
      name: course.title,
      description: course.description,
      url: absoluteUrl(path),
      provider: { "@id": absoluteUrl("/#organization") },
      isPartOf: { "@id": `${absoluteUrl("/courses")}#webpage` },
      inLanguage: "fa-IR",
      educationalLevel: "تحصیلات تکمیلی",
      image: courseImage,
      ...(courseAbout ? { about: courseAbout } : {}),
      ...(course.durationMinutes ? { timeRequired: isoDuration(course.durationMinutes) } : {}),
      ...(syllabusSections.length > 0 ? { syllabusSections } : {}),
      hasCourseInstance: {
        "@type": "CourseInstance",
        courseMode: "online",
        ...(course.durationMinutes ? { courseWorkload: isoDuration(course.durationMinutes) } : {}),
        ...(instructors.length > 0 ? { instructor: instructors } : {}),
      },
      ...(purchasableProduct?.prices?.[0]
        ? {
            offers: {
              "@type": "Offer",
              category: "Paid",
              price: purchasableProduct.prices[0].amountRial,
              priceCurrency: "IRR",
              availability: "https://schema.org/InStock",
              url: absoluteUrl(path),
            },
          }
        : accessMode === "PUBLIC"
          ? { offers: { "@type": "Offer", category: "Free", price: 0, priceCurrency: "IRR", availability: "https://schema.org/InStock", url: absoluteUrl(path) } }
          : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "خانه", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "دوره‌ها", item: absoluteUrl("/courses") },
        { "@type": "ListItem", position: 3, name: course.title, item: absoluteUrl(path) },
      ],
    },
    ...(courseFaqSchema ? [courseFaqSchema] : []),
  ];

  let lessonNumber = 0;

  return (
    <main className="cr" data-tone={courseTone(course)}>
      <StructuredData data={schemas} />

      <header className="cr-top cr-hero" data-tone={courseTone(course)}>
        <div className="cr-wrap cr-hero-inner">
          <div className="cr-hero-text">
            <nav className="cr-crumbs" aria-label="مسیر صفحه">
              <Link href="/courses">دوره‌ها</Link>
              <span aria-hidden="true">/</span>
              <span>{courseShortTitle(course.title)}</span>
            </nav>
            <p className="cr-kicker">
              {courseFormat(course)}
              {subjectTitle ? ` · ${subjectTitle}` : ""}
              {accessMode !== "ENTITLEMENT" ? ` · ${ACCESS_LABEL[accessMode]}` : ""}
            </p>
            <h1>{meta.title}</h1>
            <p className="cr-lede">{course.description}</p>
            <ul className="cr-facts">
              {course.durationMinutes ? <li><Glyph name="pace" />{formatDuration(course.durationMinutes)}</li> : null}
              <li><Glyph name="list" />{toPersianDigits(course.modules.length)} فصل</li>
              {lessons.length > previewCount && <li><Glyph name="play" />{toPersianDigits(lessons.length)} درس</li>}
              {firstPreviewId && (
                <li className="cr-fact-free">
                  <Link href={`/lessons/${firstPreviewId}`} id="course-preview">
                    <Glyph name="play" />شروع نمونهٔ رایگان ({toPersianDigits(previewCount)} درس)
                  </Link>
                </li>
              )}
              {materials.length > 0 && <li><Glyph name="book" />{toPersianDigits(materials.length)} جزوه</li>}
            </ul>
            <div className="cr-teachers">
              {publishers.map((person) => (
                <Link key={person.displayName} href={person.href} className="cr-teacher">
                  {person.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={person.avatarUrl} alt={`تصویر ${person.displayName}`} width={44} height={44} />
                  ) : (
                    <span className="cr-teacher-initial" aria-hidden="true">{person.displayName.slice(0, 1)}</span>
                  )}
                  <span>
                    <small>ناشر</small>
                    <strong>{person.displayName}</strong>
                  </span>
                </Link>
              ))}
            </div>
          </div>
          <div className="cr-hero-art" data-plain={course.coverUrl ? undefined : ""} aria-hidden="true">
            <CourseCover coverUrl={course.coverUrl} subject={subject} label={subjectTitle ?? courseShortTitle(course.title)} priority />
          </div>
        </div>
      </header>

      <div className="cr-wrap cr-layout">
        {previewCount > 1 && (
          <nav className="cr-preview-list" aria-labelledby="cr-previews-title">
            <div className="cr-preview-head">
              <span><Glyph name="play" /></span>
              <div>
                <h2 id="cr-previews-title">جلسه‌های رایگان این دوره</h2>
                <p>بدون ثبت‌نام، از هر جلسه‌ای که می‌خواهی شروع کن.</p>
              </div>
            </div>
            <ol>
              {previews.map((lesson, index) => (
                <li key={lesson.id}>
                  <Link href={`/lessons/${lesson.id}`} prefetch={false}>
                    <span>{toPersianDigits(index + 1)}</span>
                    <strong>{lesson.title}</strong>
                    <Glyph name="arrowLeft" />
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        )}
        {/* ----------------------------------------------------- curriculum */}
        <section className="cr-main" aria-labelledby="cr-outline-title">
          <h2 id="cr-outline-title">سرفصل‌های {courseShortTitle(course.title)}</h2>
          {course.modules.length === 0 ? (
            <p className="cr-empty">سرفصل‌ها به‌محض انتشار درس‌ها همین‌جا نمایش داده می‌شوند.</p>
          ) : (
            <ol className="cr-outline">
              {course.modules.map((module, moduleIndex) => (
                <li className="cr-module" key={module.id}>
                  <div className="cr-module-head">
                    <span className="cr-module-n" aria-hidden="true">{toPersianDigits(moduleIndex + 1)}</span>
                    <div>
                      <h3>{chapterName(module.title)}</h3>
                      <small>{module.lessons.length > 0 ? `${toPersianDigits(module.lessons.length)} درس` : "درس‌های این فصل در راه است"}</small>
                    </div>
                  </div>
                  {chapterTopics(module.title).length > 0 && (
                    <ul className="cr-topics" aria-label="مبحث‌های این فصل">
                      {chapterTopics(module.title).map((topic) => <li key={topic}>{topic}</li>)}
                    </ul>
                  )}
                  {module.lessons.length === 0 ? null : (
                    <ul className="cr-lessons">
                      {module.lessons.map((lesson) => {
                        lessonNumber += 1;
                        return (
                          <li key={lesson.id}>
                            <Link href={`/lessons/${lesson.id}`} className="cr-lesson">
                              <span className="cr-lesson-n tnum" aria-hidden="true">{toPersianDigits(lessonNumber)}</span>
                              <span className="cr-lesson-title">{lesson.title}</span>
                              {lesson.isPreview && <span className="cr-free">نمونهٔ رایگان</span>}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </li>
              ))}
            </ol>
          )}

          {materials.length > 0 && (
            <section className="cr-handouts" aria-labelledby="cr-handouts-title">
              <h2 id="cr-handouts-title">جزوه‌های دوره</h2>
              <p className="cr-handouts-note">با تهیهٔ دوره، این جزوه‌ها هم بدون هزینهٔ اضافه در پنلت باز می‌شوند.</p>
              <ul>
                {materials.map((material) => (
                  <li key={material.slug}>
                    <Link href={`/resources/${material.slug}`} className="cr-handout">
                      <span className="cr-handout-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5M9 13h6M9 17h4" /></svg>
                      </span>
                      <span className="cr-handout-text">
                        <strong>{material.title}</strong>
                        <small>{material.summary}</small>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {subject && (
            <section className="cr-handouts" aria-labelledby="cr-subject-links-title">
              <h2 id="cr-subject-links-title">سرفصل ۱۴۰۶ و بانک تست {subjectTitle ?? courseShortTitle(course.title)}</h2>
              <p className="cr-handouts-note">برای مرور مباحث یا تمرین بیشتر از این منابع همان درس استفاده کن.</p>
              <ul>
                <li>
                  <Link href={`/subjects/${subject}`} className="cr-handout">
                    <span className="cr-handout-icon" aria-hidden="true">
                      <Glyph name="book" />
                    </span>
                    <span className="cr-handout-text">
                      <strong>صفحهٔ درس {subjectTitle ?? courseShortTitle(course.title)}</strong>
                      <small>سرفصل ۱۴۰۶، منابع پیشنهادی، پیش‌نیازها و درس‌نامه‌های مرتبط</small>
                    </span>
                  </Link>
                </li>
                {companion && (
                  <li>
                    <Link href={`/courses/${companion.slug}`} className="cr-handout" prefetch={false}>
                      <span className="cr-handout-icon" aria-hidden="true"><Glyph name="play" /></span>
                      <span className="cr-handout-text">
                        <strong>دورهٔ {courseFormat(companion)} {subjectTitle ?? courseShortTitle(companion.title)}</strong>
                        <small>{courseFormat(companion) === "حل تست"
                          ? "بعد از هر فصل، حل سؤال‌های کنکور را تمرین کن."
                          : "پیش از حل تست، مفاهیم هر فصل را مرور کن."}</small>
                      </span>
                    </Link>
                  </li>
                )}
                {SYLLABUS[subject] && (
                  <li>
                    <Link href={`/questions/subjects/${subject}`} className="cr-handout">
                      <span className="cr-handout-icon" aria-hidden="true">
                        <Glyph name="target" />
                      </span>
                      <span className="cr-handout-text">
                        <strong>بانک سؤال فصل‌به‌فصل {subjectTitle ?? courseShortTitle(course.title)}</strong>
                        <small>تمرین تست‌های کنکورهای سال‌های گذشته با پاسخ تشریحی</small>
                      </span>
                    </Link>
                  </li>
                )}
                {subject === "automata" && (
                  <li>
                    <Link href="/evidence#bahmani-michigan-tech" className="cr-handout">
                      <span className="cr-handout-icon" aria-hidden="true">
                        <Glyph name="shield" />
                      </span>
                      <span className="cr-handout-text">
                        <strong>نظر صوتی دانشجوی دکتری آمریکا (نمرهٔ A در PhD TOC) و همایش اپلای</strong>
                        <small>سرکار خانم بهمنی (Michigan Tech) با فیلم‌های همین دوره بالای ۹۴ از ۱۰۰ گرفت — شنیدن ویس و تماشای همایش</small>
                      </span>
                    </Link>
                  </li>
                )}
              </ul>
            </section>
          )}

          <section className="cr-section" aria-labelledby="course-faq-title">
            <div className="cr-head">
              <h2 id="course-faq-title">پرسش‌های رایج دربارهٔ دورهٔ {shortName}</h2>
              <span>شروع رایگان، خرید کم‌هزینه</span>
            </div>
            <div className="faq-list">
              {courseFaqs.map((item) => (
                <details key={item.question} className="faq-item">
                  <summary>{item.question}</summary>
                  <p>{item.answer}</p>
                </details>
              ))}
            </div>
            <p className="cr-note" style={{ marginTop: "0.75rem" }}>
              مقایسهٔ همهٔ تک‌درس‌ها و بانک تست در <Link className="text-link" href="/products">محصولات کنکور کامپیوتر</Link> و ابزارهای رایگان در{" "}
              <Link className="text-link" href="/">مرجع کنکور ارشد کامپیوتر ۱۴۰۶</Link>.
            </p>
          </section>
        </section>

        {/* -------------------------------------------------------- access */}
        <aside className="cr-aside" aria-label="دسترسی و پیشرفت">
          <div className="cr-buy">
            {accessMode === "ENTITLEMENT" ? (
              <>
                {purchasableProduct?.prices?.[0] && (
                  <p className="cr-price">
                    <PriceTag amountRial={purchasableProduct.prices[0].amountRial} compareAtRial={purchasableProduct.prices[0].compareAtRial} />
                    <small>معادل {formatToman(purchasableProduct.prices[0].amountRial)}</small>
                  </p>
                )}
                {productResult.unavailable ? (
                  <p className="cr-note">اطلاعات خرید موقتاً در دسترس نیست؛ کمی بعد دوباره سر بزن.</p>
                ) : purchasableProduct?.prices?.[0] ? (
                  <AddToCartButton
                    productId={purchasableProduct.id}
                    title={purchasableProduct.title}
                    amountRial={purchasableProduct.prices[0].amountRial}
                  />
                ) : (
                  <p className="cr-note">فروش این دوره هنوز باز نشده است.</p>
                )}
                {/* The free sample lessons, open without buying or signing in. */}
                {firstPreviewId && (
                  <Link className="ds-btn ds-btn-secondary cr-cta" href={`/lessons/${firstPreviewId}`}>
                    تماشای نمونهٔ رایگان
                  </Link>
                )}
                <ul className="cr-includes">
                  <li>اول جلسه‌های نمونه را رایگان ببین؛ سپس در صورت رضایت با حداقل هزینه تهیه کن</li>
                  <li>همهٔ درس‌های دوره، به ترتیب فصل</li>
                  {materials.length > 0 && <li>{toPersianDigits(materials.length)} جزوهٔ دوره، برای مطالعه در پنل</li>}
                  <li>ثبت پیشرفت و ادامه از آخرین درس</li>
                </ul>
              </>
            ) : firstLessonId ? (
              <>
                <p className="cr-price">{accessMode === "PUBLIC" ? "رایگان" : "با حساب کاربری"}</p>
                <Link className="ds-btn ds-btn-primary cr-cta" href={`/lessons/${firstLessonId}`}>
                  {accessMode === "ACCOUNT" ? "ورود و شروع دوره" : "شروع از درس اول"}
                </Link>
              </>
            ) : (
              <p className="cr-note">هنوز درسی برای این دوره منتشر نشده است.</p>
            )}
          </div>
          <CourseProgressPanel courseSlug={course.slug} firstLessonId={firstLessonId} />
          <VideoLicensePanel courseId={course.id} />
        </aside>
      </div>
    </main>
  );
}
