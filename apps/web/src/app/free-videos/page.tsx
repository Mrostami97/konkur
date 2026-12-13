import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ComingSoon } from "../../components/ComingSoon";
import { FreeVideoCard, type FreeVideo } from "../../components/FreeVideoCard";
import { StructuredData } from "../../components/StructuredData";
import { Glyph, SubjectGlyph, SUBJECT_TONE } from "../../components/SubjectIcon";
import { subjects } from "../../content/editorial";
import { PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "../../lib/api";
import { toPersianDigits } from "../../lib/format";
import { absoluteUrl, pageMetadata } from "../../lib/seo";
import { FREE_VIDEO_TITLE, freeVideoDescription, previewTotal } from "../courses/discovery";
import { courseSubject } from "../courses/course-visual";
import type { CatalogCourse } from "../courses/catalog";
import "../home.css";
import "../landing.css";

// Cached like the article pages: rendered once, served from cache for a minute, and dropped at
// once by /internal/revalidate after an edit or a deploy. Rendering this page on every request
// made it slow under crawler bursts (2026-10-29).
export const revalidate = 60;

type Course = Pick<CatalogCourse, "slug" | "title" | "subject" | "previewCount" | "hasVideo">;

type LinkedVideo = FreeVideo & { externalUrl: string };

async function load<T>(path: string): Promise<T | null> {
  try {
    return await apiGetPublic<T>(path, { revalidate: PUBLIC_PAGE_REVALIDATE });
  } catch {
    return null;
  }
}

const loadVideos = cache(async (): Promise<LinkedVideo[] | null> => {
  const rows = await load<FreeVideo[]>("/resources?kind=VIDEO");
  return rows ? rows.filter((row): row is LinkedVideo => Boolean(row.externalUrl) && subjects.some((subject) => row.subjectCodes.includes(subject.slug))) : null;
});

const loadCourses = cache(async (): Promise<Course[] | null> => load<Course[]>("/courses"));

export async function generateMetadata(): Promise<Metadata> {
  const [videos, courses] = await Promise.all([loadVideos(), loadCourses()]);
  const hasVideos = Boolean(videos && videos.length > 0);
  const hasSamples = Boolean(courses && courses.some((course) => (course.previewCount ?? 0) > 0));
  return pageMetadata({
    title: FREE_VIDEO_TITLE,
    description: freeVideoDescription(courses ?? [], videos?.length ?? 0),
    path: "/free-videos",
    noIndex: !hasVideos && !hasSamples,
  });
}

export default async function FreeVideosPage() {
  const [videos, courses] = await Promise.all([loadVideos(), loadCourses()]);
  const list = videos ?? [];
  const catalogue = courses ?? [];

  // A series filed under two subjects (the integrated and the standalone data
  // structures course share one) is listed once, under the first of them.
  const home = new Map(
    list.map((video) => [video.slug, subjects.find((subject) => video.subjectCodes.includes(subject.slug))?.slug]),
  );
  const groups = subjects
    .map((subject) => ({
      subject,
      videos: list.filter((video) => home.get(video.slug) === subject.slug),
      course: catalogue.find((course) => courseSubject(course) === subject.slug),
    }))
    .filter((group) => group.videos.length > 0);
  // Our own free lessons: the free samples of each published course.
  const samples = catalogue.filter((course) => (course.previewCount ?? 0) > 0);
  const sampleCount = previewTotal(samples);
  const covered = new Set(list.flatMap((video) => video.subjectCodes));
  const uncovered = subjects.filter((subject) => !covered.has(subject.slug));

  const itemListEntries = [
    ...samples.map((course) => ({
      name: `${course.title} (${toPersianDigits(course.previewCount ?? 0)} جلسهٔ رایگان)`,
      url: absoluteUrl(`/courses/${course.slug}`),
    })),
    ...groups.flatMap((group) => group.videos.map((video) => ({
      name: video.title,
      url: video.externalUrl,
    }))),
  ];

  const structured: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      "@id": `${absoluteUrl("/free-videos")}#webpage`,
      name: FREE_VIDEO_TITLE,
      description: freeVideoDescription(samples, list.length),
      url: absoluteUrl("/free-videos"),
      inLanguage: "fa-IR",
      isPartOf: { "@id": absoluteUrl("/#website") },
      ...(itemListEntries.length > 0
        ? {
            mainEntity: {
              "@type": "ItemList",
              name: FREE_VIDEO_TITLE,
              numberOfItems: itemListEntries.length,
              itemListElement: itemListEntries.map((item, index) => ({
                "@type": "ListItem",
                position: index + 1,
                name: item.name,
                url: item.url,
              })),
            },
          }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "خانه", item: absoluteUrl("/") },
        { "@type": "ListItem", position: 2, name: "ویدیوی رایگان", item: absoluteUrl("/free-videos") },
      ],
    },
  ];

  return (
    <main className="h">
      <StructuredData data={structured} />

      <section className="lp-hero lp-hero-teal">
        <div className="h-wrap">
          <nav className="lp-crumbs" aria-label="مسیر صفحه">
            <Link href="/">خانه</Link>
            <span aria-hidden="true">/</span>
            <span>ویدیوی رایگان</span>
          </nav>
          <p className="h-kicker h-kicker-light">
            <span className="h-free-badge">رایگان</span> برای شروع مطالعه
          </p>
          <h1>{FREE_VIDEO_TITLE}</h1>
          <p className="lp-lede">
            {sampleCount > 0
              ? "قبل از خرید، یک جلسهٔ نمونه ببین تا با روش تدریس آشنا شوی. بعد با چند تست از همان درس خودت را بسنج."
              : "یک درس انتخاب کن و از ویدیوهای آموزشی آن شروع کن."}
          </p>
          {sampleCount > 0 && (
            <div className="lp-facts">
              <span><b>{toPersianDigits(sampleCount)}</b> جلسهٔ رایگان</span>
              <span><b>{toPersianDigits(samples.length)}</b> دوره با نمونهٔ رایگان</span>
            </div>
          )}
          {list.length > 0 && (
            <div className="lp-facts">
              <span><b>{toPersianDigits(list.length)}</b> مجموعهٔ ویدیویی از ناشر اصلی</span>
              <span><b>{toPersianDigits(groups.length)}</b> درس کنکور</span>
            </div>
          )}
        </div>
      </section>

      <div className="h-wrap lp-body">
        {samples.length > 0 && (
          <section className="lp-group" id="course-samples">
            <header className="lp-group-head">
              <span className="lp-group-icon h-t-teal"><SubjectGlyph slug="data-structures-algorithms" /></span>
              <div>
                <h2>جلسه‌های رایگان دوره‌های کنکور کامپیوتر</h2>
                <p>دوره را انتخاب کن و در صفحهٔ آن روی «شروع نمونهٔ رایگان» بزن. برای دیدن جلسه‌های نمونه نیازی به خرید دوره نداری.</p>
              </div>
            </header>
            <div className="lp-samples">
              {samples.map((course) => (
                <Link href={`/courses/${course.slug}#course-preview`} key={course.slug} className="lp-sample">
                  <span className="lp-sample-play" aria-hidden="true"><Glyph name="play" /></span>
                  <span className="lp-sample-body">
                    <strong>{course.title}</strong>
                    <small><b>{toPersianDigits(course.previewCount ?? 0)}</b> جلسهٔ رایگان، بدون ثبت‌نام</small>
                  </span>
                  <span className="lp-sample-go">دیدن نمونه ←</span>
                </Link>
              ))}
            </div>
          </section>
        )}
        {(samples.length > 0 || groups.length > 0) && (
          <section className="lp-group" aria-labelledby="free-videos-guide-title">
            <header className="lp-group-head">
              <span className="lp-group-icon h-t-blue"><Glyph name="compass" /></span>
              <div>
                <h2 id="free-videos-guide-title">چطور از جلسه‌های رایگان بیشترین بازده را بگیری؟</h2>
                <p>ویدیوی رایگان وقتی بیشترین اثر را دارد که بلافاصله با سرفصل رسمی ۱۴۰۶ و تست کنکور واقعی تثبیت شود.</p>
              </div>
            </header>
            <div className="article-grid">
              <article className="article-card">
                <span className="article-meta">گام اول · ارزیابی سبک تدریس</span>
                <h3>پیش‌نمایش را با جزوه و دفترچهٔ خودت ببین</h3>
                <p>
                  پیش از انتخاب هر دوره، یک جلسهٔ نمونه را با سرعت عادی ببین، نکته‌ها را خلاصه کن و بسنج آیا روند حل مثال‌ها و عمق توضیح‌ها با پایهٔ فعلی تو سازگار است.
                </p>
                <Link className="text-link" href="/courses">مقایسهٔ سرفصل دوره‌ها ←</Link>
              </article>
              <article className="article-card">
                <span className="article-meta">گام دوم · تثبیت با تست واقعی</span>
                <h3>بلافاصله سراغ تست‌های همان فصل برو</h3>
                <p>
                  بعد از تماشا چند سؤال از همان مبحث حل کن. اگر جایی گیر کردی، پاسخ تشریحی را بخوان و آن قسمت از ویدیو را دوباره ببین.
                </p>
                <Link className="text-link" href="/questions/subjects">بانک تست فصل‌به‌فصل ←</Link>
              </article>
              <article className="article-card">
                <span className="article-meta">گام سوم · انتخاب بستهٔ مطالعه</span>
                <h3>مسیر درس‌نامه، جزوه و بانک سؤال را یکجا ببین</h3>
                <p>
                  اگر برای چند درس هم‌زمان برنامه‌ریزی می‌کنی، در صفحهٔ محصولات می‌توانی دوره‌های ویدیویی، جزوه‌های کنکوری و بانک تست را بر اساس نیاز هر درس کنار هم مقایسه کنی.
                </p>
                <Link className="text-link" href="/products">مشاهدهٔ همهٔ محصولات ←</Link>
              </article>
            </div>
          </section>
        )}
        {videos === null ? (
          <div className="lp-empty">
            <h2>فهرست ویدیوهای دانشگاهی فعلاً در دسترس نیست</h2>
            <p>چند دقیقهٔ دیگر دوباره سر بزن، یا تا آن زمان از صفحهٔ درس‌ها شروع کن.</p>
            <Link href="/subjects" className="h-btn h-btn-primary">دیدن درس‌ها</Link>
          </div>
        ) : groups.length === 0 ? (samples.length > 0 ? null : (
          <ComingSoon
            icon="spark"
            title="فهرست ویدیوهای رایگان به‌زودی"
            text="بهترین کلاس‌های ضبط‌شدهٔ رایگان دانشگاهی برای هر درس کنکور، با لینک به منبع اصلی، در حال بازبینی است. تا آن زمان، صفحهٔ هر درس سرفصل و مسیر مطالعه‌اش را دارد."
            alternatives={[
              { href: "/subjects", label: "نقشهٔ درس‌ها" },
              { href: "/articles/how-to-choose-study-resources", label: "انتخاب منبع مطالعه" },
              { href: "/articles/study-plan-from-zero", label: "شروع از صفر" },
            ]}
          />
        )) : (
          <>
            <nav className="lp-jump" aria-label="پرش به درس">
              {groups.map(({ subject }) => (
                <a href={`#${subject.slug}`} key={subject.slug} className={`lp-jump-chip h-ts-${SUBJECT_TONE[subject.slug] ?? "teal"}`}>
                  <SubjectGlyph slug={subject.slug} />
                  {subject.shortTitle}
                </a>
              ))}
            </nav>

            {groups.map(({ subject, videos: rows, course }) => (
              <section className="lp-group" id={subject.slug} key={subject.slug}>
                <header className="lp-group-head">
                  <span className={`lp-group-icon h-t-${SUBJECT_TONE[subject.slug] ?? "teal"}`}>
                    <SubjectGlyph slug={subject.slug} />
                  </span>
                  <div>
                    <h2>{subject.title}</h2>
                    <p>{subject.description}</p>
                  </div>
                  <Link href={`/subjects/${subject.slug}`} className="h-link">صفحهٔ درس ←</Link>
                </header>
                <div className="h-videos">
                  {rows.map((video) => <FreeVideoCard video={video} key={video.slug} />)}
                  {course && (
                    <Link href={`/courses/${course.slug}`} className="lp-upsell">
                      <small>بعد از ویدیوی رایگان</small>
                      <strong>دورهٔ کنکوری {course.title}</strong>
                      <span>دورهٔ کامل کنکوری همین درس ←</span>
                    </Link>
                  )}
                </div>
              </section>
            ))}

            {uncovered.length > 0 && (
              <section className="lp-group lp-uncovered">
                <h2>درس‌های بدون مجموعهٔ ویدیویی از ناشر بیرونی</h2>
                <p>برای این درس‌ها از سرفصل‌ها و منابع هر درس شروع کن.</p>
                <div className="lp-chips">
                  {uncovered.map((subject) => (
                    <Link href={`/subjects/${subject.slug}`} key={subject.slug} className="h-chip-soft">
                      {subject.title}
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <aside className="lp-note">
              <strong>دربارهٔ حق نشر</strong>
              <p>
                ویدیوهای بیرونی متعلق به ناشر اصلی‌شان هستند. هر کارت تو را
                به صفحهٔ اصلی درس در سایت ناشر می‌برد. <Link href="/source-policy">سیاست منبع و حق نشر</Link>
              </p>
            </aside>
          </>
        )}
      </div>
    </main>
  );
}
