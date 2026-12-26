import { cache } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { ComingSoon } from "../../components/ComingSoon";
import { FreeVideoCard, type FreeVideo } from "../../components/FreeVideoCard";
import { StructuredData } from "../../components/StructuredData";
import { Glyph, SubjectGlyph, SUBJECT_TONE } from "../../components/SubjectIcon";
import {
  CHANNEL_VIDEO_PLAYLISTS,
  OFFICIAL_APARAT_CHANNEL_URL,
  OFFICIAL_CHANNEL_VIDEOS,
  OFFICIAL_YOUTUBE_CHANNEL_URL,
  aparatEmbedUrl,
  aparatWatchUrl,
  isoDurationFromSeconds,
  youtubeWatchUrl,
} from "../../content/channel-videos";
import { subjects } from "../../content/editorial";
import { PUBLIC_PAGE_REVALIDATE, apiGetPublic } from "../../lib/api";
import { formatDuration, toPersianDigits } from "../../lib/format";
import { faqSchemaFromPairs } from "../../lib/faq-schema";
import { OWNER_PROFILE_SLUG, SHARE_IMAGE, absoluteUrl, pageMetadata, personReference } from "../../lib/seo";
import { FREE_VIDEO_TITLE, freeVideoDescription, previewTotal } from "../courses/discovery";
import { courseSubject } from "../courses/course-visual";
import type { CatalogCourse } from "../courses/catalog";
import "../home.css";
import "../landing.css";

// Cached like the article pages: rendered once, served from cache for a minute, and dropped at
// once by /internal/revalidate after an edit or a deploy. Rendering this page on every request
// made it slow under crawler bursts (2026-10-29).
export const revalidate = 300;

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

const FREE_VIDEOS_FAQS = [
  {
    question: "فیلم‌های رایگان کنکور ارشد کامپیوتر ۱۴۰۶ شامل کدام درس‌ها هستند؟",
    answer:
      "در این صفحه ۱۶ فیلم آموزشی رایگان کانال رسمی کنکور کامپیوتر (نظریهٔ زبان‌ها و ماشین‌ها، داده‌ساختارها و طراحی الگوریتم، مباحث پیش‌نیاز و حل تست کنکور ۱۴۰۶) به‌همراه جلسه‌های نمونهٔ رایگان دوره‌های کامل سایت بدون نیاز به ثبت‌نام در دسترس است.",
  },
  {
    question: "آیا برای تماشای جلسه‌های نمونهٔ رایگان دوره‌ها نیاز به ثبت‌نام یا پرداخت است؟",
    answer:
      "خیر؛ تمام ویدیوهای کانال آپارات و یوتیوب و جلسه‌های نمونهٔ دوره‌های ساختمان داده، الگوریتم و نظریهٔ زبان‌ها کاملاً رایگان و بدون نیاز به ساخت حساب یا پرداخت قابل مشاهده هستند.",
  },
  {
    question: "چطور از ویدیوهای رایگان در کنار بانک تست ۱۴۰۶ بهترین نتیجه را بگیریم؟",
    answer:
      "پس از دیدن هر جلسهٔ آموزشی، بلافاصله فصل متناظر همان درس را در بانک تست (/questions/subjects) باز کن و تست‌های ۵ سال اخیر را با پاسخ تشریحی بزن تا مفاهیم تثبیت شوند.",
  },
  {
    question: "تفاوت ویدیوهای رایگان با دوره‌های کامل کنکور ارشد و دکتری کامپیوتر چیست؟",
    answer:
      "ویدیوهای رایگان برای آشنایی با سبک تدریس، یادگیری مفاهیم پایه و تست‌های کلیدی مناسب‌اند؛ دوره‌های کامل شامل پوشش ۱۰۰٪ سرفصل ۱۴۰۶، تمام فصل‌های درس‌نامه و حل تست جامع از ۱۳۸۶ تا ۱۴۰۵ به‌همراه جزوهٔ مرتب و پیگیری پیشرفت هستند.",
  },
] as const;

export async function generateMetadata(): Promise<Metadata> {
  const [videos, courses] = await Promise.all([loadVideos(), loadCourses()]);
  const hasVideos = Boolean(videos && videos.length > 0) || OFFICIAL_CHANNEL_VIDEOS.length > 0;
  const hasSamples = Boolean(courses && courses.some((course) => (course.previewCount ?? 0) > 0));
  const baseDesc = freeVideoDescription(courses ?? [], (videos?.length ?? 0) + OFFICIAL_CHANNEL_VIDEOS.length);
  const description =
    baseDesc.length < 100
      ? `${baseDesc} اول رایگان ببین، بعد اگر راضی بودی با حداقل هزینه دوره بخر.`
      : baseDesc;
  return pageMetadata({
    title: FREE_VIDEO_TITLE,
    description: description.slice(0, 158),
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

  const channelHours = Math.round(
    OFFICIAL_CHANNEL_VIDEOS.reduce((sum, video) => sum + video.durationSeconds, 0) / 3600,
  );
  const videoObjects = OFFICIAL_CHANNEL_VIDEOS.map((video) => {
    const watchUrl = aparatWatchUrl(video.aparatUid);
    const thumbnailUrl = video.youtubeId
      ? `https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`
      : absoluteUrl(SHARE_IMAGE.url);
    return {
      "@context": "https://schema.org",
      "@type": "VideoObject",
      "@id": `${absoluteUrl("/free-videos")}#video-${video.id}`,
      name: video.title,
      description: video.description,
      thumbnailUrl: [thumbnailUrl],
      uploadDate: video.uploadDate,
      duration: isoDurationFromSeconds(video.durationSeconds),
      contentUrl: watchUrl,
      embedUrl: aparatEmbedUrl(video.aparatUid),
      ...(video.youtubeId ? { sameAs: youtubeWatchUrl(video.youtubeId) } : {}),
      inLanguage: "fa-IR",
      isAccessibleForFree: true,
      author: personReference({ slug: OWNER_PROFILE_SLUG, displayName: "محمد رستمی" }),
      publisher: { "@id": absoluteUrl("/#organization") },
    };
  });

  const itemListEntries = [
    ...samples.map((course) => ({
      name: `${course.title} (${toPersianDigits(course.previewCount ?? 0)} جلسهٔ رایگان)`,
      url: absoluteUrl(`/courses/${course.slug}`),
    })),
    ...OFFICIAL_CHANNEL_VIDEOS.map((video) => ({
      name: video.title,
      url: aparatWatchUrl(video.aparatUid),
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
      description: freeVideoDescription(samples, list.length + OFFICIAL_CHANNEL_VIDEOS.length),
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
    ...videoObjects,
    ...(faqSchemaFromPairs([...FREE_VIDEOS_FAQS], absoluteUrl("/free-videos"))
      ? [faqSchemaFromPairs([...FREE_VIDEOS_FAQS], absoluteUrl("/free-videos"))!]
      : []),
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
          <div className="lp-facts">
            {sampleCount > 0 && (
              <>
                <span><b>{toPersianDigits(sampleCount)}</b> جلسهٔ نمونه در سایت</span>
                <span><b>{toPersianDigits(samples.length)}</b> دوره با نمونهٔ رایگان</span>
              </>
            )}
            <span><b>{toPersianDigits(OFFICIAL_CHANNEL_VIDEOS.length)}</b> فیلم آموزشی در آپارات و یوتیوب</span>
            <span><b>{toPersianDigits(channelHours)}+</b> ساعت آموزش رایگان</span>
            {list.length > 0 && (
              <span><b>{toPersianDigits(list.length)}</b> مجموعهٔ دانشگاهی</span>
            )}
          </div>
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

        <section className="lp-group" id="official-channel-videos" aria-labelledby="official-channel-videos-title">
          <header className="lp-group-head">
            <span className="lp-group-icon h-t-teal"><Glyph name="play" /></span>
            <div>
              <h2 id="official-channel-videos-title">آرشیو {toPersianDigits(OFFICIAL_CHANNEL_VIDEOS.length)} ویدیوی آموزشی رایگان در کانال رسمی آپارات و یوتیوب</h2>
              <p>تمام جلسه‌های نمونهٔ رایگان ۱۴۰۶ و درس‌نامه‌های پیش‌نیاز ساختمان داده، طراحی الگوریتم و نظریه زبان‌ها با تدریس محمد رستمی به‌صورت عمومی و بدون ثبت‌نام منتشر شده‌اند.</p>
            </div>
          </header>
          <div className="lp-channel-bar">
            <a href={OFFICIAL_APARAT_CHANNEL_URL} target="_blank" rel="noopener noreferrer" className="lp-jump-chip">
              کانال رسمی آپارات کنکور کامپیوتر ({toPersianDigits(OFFICIAL_CHANNEL_VIDEOS.length)} ویدیو) ↗
            </a>
            <a href={OFFICIAL_YOUTUBE_CHANNEL_URL} target="_blank" rel="noopener noreferrer" className="lp-jump-chip">
              کانال رسمی یوتیوب (@kunkurcomputer) ↗
            </a>
            <Link href="/subjects/automata" className="lp-jump-chip">
              صفحهٔ درس نظریه زبان‌ها و ماشین‌ها ←
            </Link>
            <Link href="/subjects/data-structures-algorithms" className="lp-jump-chip">
              صفحهٔ درس ساختمان داده و الگوریتم ←
            </Link>
          </div>
          {CHANNEL_VIDEO_PLAYLISTS.map((playlist) => {
            const items = OFFICIAL_CHANNEL_VIDEOS.filter((video) => video.playlist === playlist.id);
            return (
              <div key={playlist.id} className="lp-playlist">
                <div className="lp-playlist-head">
                  <div>
                    <h3>{playlist.title}</h3>
                    <p>{playlist.summary}</p>
                  </div>
                  <Link href={`/courses/${playlist.courseSlug}`} className="h-link">
                    {playlist.courseLabel}
                  </Link>
                </div>
                <div className="lp-channel-grid">
                  {items.map((video) => (
                    <article key={video.id} className="lp-channel-card">
                      <span className="lp-channel-meta">
                        مدت: {formatDuration(Math.max(1, Math.round(video.durationSeconds / 60)))}
                      </span>
                      <h4>{video.title}</h4>
                      <p>{video.description}</p>
                      <div className="lp-channel-actions">
                        <a
                          href={aparatWatchUrl(video.aparatUid)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="lp-channel-btn lp-channel-btn-primary"
                        >
                          تماشا در آپارات ↗
                        </a>
                        {video.youtubeId && (
                          <a
                            href={youtubeWatchUrl(video.youtubeId)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="lp-channel-btn"
                          >
                            تماشا در یوتیوب ↗
                          </a>
                        )}
                        <Link href={`/courses/${video.courseSlug}`} className="lp-channel-link">
                          سرفصل دوره ←
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            );
          })}
        </section>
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
        ) : groups.length === 0 ? ((samples.length > 0 || OFFICIAL_CHANNEL_VIDEOS.length > 0) ? null : (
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

        <section className="lp-group" aria-labelledby="fv-faq-title">
          <header className="lp-group-head">
            <span className="lp-group-icon h-t-teal"><Glyph name="chat" /></span>
            <div>
              <h2 id="fv-faq-title">پرسش‌های پرتکرار دربارهٔ فیلم‌های رایگان کنکور ارشد کامپیوتر ۱۴۰۶</h2>
              <p>پاسخ کوتاه دربارهٔ نحوهٔ استفاده از ویدیوهای رایگان، تطابق با سرفصل ۱۴۰۶ و مسیر تکمیلی تمرین:</p>
            </div>
          </header>
          <div style={{ display: "grid", gap: "0.75rem" }}>
            {FREE_VIDEOS_FAQS.map((item) => (
              <details key={item.question} className="lp-note" open={item === FREE_VIDEOS_FAQS[0]}>
                <summary style={{ cursor: "pointer", fontWeight: 700 }}>{item.question}</summary>
                <p style={{ marginTop: "0.5rem" }}>{item.answer}</p>
              </details>
            ))}
          </div>
          <div className="lp-channel-bar" style={{ marginTop: "1rem" }}>
            <Link href="/" className="lp-jump-chip">مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶ ←</Link>
            <Link href="/products" className="lp-jump-chip">اول رایگان ببین، بعد با حداقل هزینه تک‌درس بخر ←</Link>
            <Link href="/evidence#bahmani-michigan-tech" className="lp-jump-chip">همایش ویدیویی اپلای و شاهد صوتی دکتری میشیگان‌تک ←</Link>
            <Link href="/guides/master-computer-free-courses-and-self-study-1406" className="lp-jump-chip">راهنمای قبولی خودخوان و منابع ۱۰۰٪ رایگان ۱۴۰۶ ←</Link>
            <Link href="/guides/master-computer-1406-study-mistakes-and-percentage-recovery" className="lp-jump-chip">۱۰ اشتباه مرگبار کنکور ۱۴۰۶ و راه جبران درصد ←</Link>
            <Link href="/courses" className="lp-jump-chip">مشاهدهٔ دوره‌های کامل کنکور ←</Link>
            <Link href="/questions/subjects" className="lp-jump-chip">بانک ۸٬۱۲۳ تست تشریحی ←</Link>
            <Link href="/articles/master-computer-references-1406" className="lp-jump-chip">منابع کنکور ارشد کامپیوتر ۱۴۰۶ ←</Link>
          </div>
        </section>
      </div>
    </main>
  );
}
