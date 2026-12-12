"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";
import { apiFetch, ApiError } from "../../../lib/api";
import { toPersianDigits } from "../../../lib/format";
import { ContentBlocks } from "../../../components/ContentBlocks";
import { Glyph } from "../../../components/SubjectIcon";
import { DataState } from "../../../components/ds";
import "../../courses/course.css";

interface Lesson {
  id: string;
  title: string;
  contentBlocks: { type: string; [key: string]: unknown }[];
  assets?: { media_key: string; checksum: string }[];
  isPreview: boolean;
  completedAt?: string | null;
  progress?: { completedAt?: string | null } | null;
  courseModule?: {
    title?: string;
    course?: { slug?: string; title?: string; accessMode?: string };
  };
}

type LessonLink = Pick<Lesson, "id" | "title" | "isPreview">;

interface Outline {
  modules: { lessons: LessonLink[] }[];
}

/**
 * A lesson as a reading page: the content in a comfortable measure, then
 * "done" and the way on -- previous and next come from the course's public
 * outline, so a student moves through a course without going back to it.
 */
export default function LessonPage({ params: pendingParams }: { params: Promise<{ id: string }> }) {
  const { id } = use(pendingParams);
  return <LessonView key={id} id={id} />;
}

function LessonView({ id }: { id: string }) {
  const loginHref = `/login?next=${encodeURIComponent(`/lessons/${encodeURIComponent(id)}`)}`;
  const router = useRouter();
  const [lesson, setLesson] = useState<Lesson | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [completed, setCompleted] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [siblings, setSiblings] = useState<LessonLink[]>([]);
  const [attempt, setAttempt] = useState(0);
  const [expired, setExpired] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    (async () => {
      try {
        const data = await apiFetch<Lesson>(`/lessons/${encodeURIComponent(id)}`);
        if (!active) return;
        setLesson(data);
        document.title = `${data.title} | کنکور کامپیوتر`;
        setCompleted(Boolean(data.completedAt ?? data.progress?.completedAt));
        const slug = data.courseModule?.course?.slug;
        if (slug) {
          apiFetch<Outline>(`/courses/${encodeURIComponent(slug)}`)
            .then((outline) => {
              if (active) setSiblings(outline.modules.flatMap((module) => module.lessons));
            })
            .catch(() => { /* The lesson remains usable without its outline. */ });
        }
      } catch (err) {
        if (!active) return;
        if (err instanceof ApiError && err.status === 401) {
          router.replace(loginHref);
          return;
        }
        if (err instanceof ApiError && err.status === 403) setForbidden(true);
        else if (err instanceof ApiError && err.status === 404) setNotFound(true);
        else setError("اتصال به محتوای درس برقرار نشد.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => { active = false; };
  }, [attempt, id, loginHref, router]);

  // An authenticated lesson read always includes a progress row, including a first visit.
  const signedIn = Boolean(lesson?.progress) && !expired;
  async function markComplete() {
    if (!signedIn || completed || completing) return;
    setCompleting(true);
    setMessage(null);
    try {
      await apiFetch(`/lessons/${encodeURIComponent(id)}/complete`, { method: "POST" });
      setCompleted(true);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) setExpired(true);
      else setMessage(err instanceof Error ? err.message : "ثبت تکمیل درس انجام نشد.");
    } finally {
      setCompleting(false);
    }
  }

  const course = lesson?.courseModule?.course;
  const samples = siblings.filter((row) => row.isPreview);
  const samplesOnly = lesson?.isPreview && course?.accessMode !== "PUBLIC" && !signedIn;
  const series = samplesOnly ? samples : siblings;
  const index = series.findIndex((row) => row.id === id);
  const previous = index > 0 ? series[index - 1] : null;
  const next = index >= 0 ? series[index + 1] : null;

  return (
    <main className="cr ls-page">
      <header className="cr-top">
        <div className="ls-wrap">
          <nav className="cr-crumbs" aria-label="مسیر صفحه">
            <Link href="/courses">دوره‌ها</Link>
            {course?.slug && (
              <>
                <span aria-hidden="true">/</span>
                <Link href={`/courses/${course.slug}`}>{course.title ?? "دوره"}</Link>
              </>
            )}
          </nav>
          {lesson?.courseModule?.title && <p className="cr-kicker">{lesson.courseModule.title}</p>}
          <h1>{lesson?.title ?? (forbidden ? "این درس برای حسابت باز نیست" : "درس")}</h1>
          {index >= 0 && (
            <p className="cr-facts">
              <span>{samplesOnly ? "نمونهٔ رایگان" : "درس"} {toPersianDigits(index + 1)} از {toPersianDigits(series.length)}</span>
            </p>
          )}
        </div>
      </header>

      <div className="ls-wrap ls-body">
        {forbidden ? (
          <section className="ls-locked">
            <h2>دسترسی فعال این دوره پیدا نشد</h2>
            <p>برای خواندن این درس، دسترسی دورهٔ آن لازم است. می‌توانی پیش از خرید، دوره‌های دارای نمونهٔ رایگان را ببینی.</p>
            <Link className="ds-btn ds-btn-primary" href="/courses">دیدن دوره‌ها</Link>
          </section>
        ) : (
          <DataState
            loading={loading}
            error={error}
            onRetry={() => setAttempt((count) => count + 1)}
            isEmpty={notFound}
            emptyAction={<Link href="/courses" className="ds-btn ds-btn-secondary">رفتن به دوره‌ها</Link>}
            emptyTitle="درس پیدا نشد"
            emptyDescription="ممکن است درس هنوز منتشر نشده یا نشانی آن تغییر کرده باشد."
            skeletonRows={6}
          >
            {lesson && (
              <>
                {lesson.isPreview && samples.length > 1 && (
                  <details className="ls-samples">
                    <summary><Glyph name="list" />جلسه‌های رایگان این دوره <span>{toPersianDigits(samples.length)} جلسه</span></summary>
                    <nav aria-label="جلسه‌های رایگان این دوره">
                      {samples.map((sample, number) => (
                        <Link key={sample.id} href={`/lessons/${sample.id}`} prefetch={false} aria-current={sample.id === id ? "page" : undefined}>
                          <span>{toPersianDigits(number + 1)}</span>
                          <strong>{sample.title}</strong>
                          <Glyph name={sample.id === id ? "play" : "arrowLeft"} />
                        </Link>
                      ))}
                    </nav>
                  </details>
                )}
                <article className="ls-article">
                  <ContentBlocks blocks={lesson.contentBlocks} assets={lesson.assets ?? []} />
                </article>

                <section className="ls-done" aria-live="polite">
                  {signedIn ? (
                    <>
                      <div>
                        <strong>{completed ? "این درس را تمام کرده‌ای" : "این درس را تمام کردی؟"}</strong>
                        <p>{completed ? "پیشرفتت در حساب ثبت شد." : "با ثبت این درس، پیشرفتت در حساب به‌روز می‌شود."}</p>
                      </div>
                      <button className="ds-btn ds-btn-primary" type="button" onClick={markComplete} disabled={completed || completing}>
                        {completing ? "در حال ثبت…" : completed ? "ثبت شد ✓" : "این درس را تمام کردم"}
                      </button>
                      {message && <p className="ls-error" role="alert">{message}</p>}
                    </>
                  ) : (
                    <>
                      <div>
                        <strong>{expired ? "برای ثبت پیشرفت دوباره وارد شو" : "می‌خواهی پیشرفتت ذخیره شود؟"}</strong>
                        <p>بعد از ورود به همین درس برمی‌گردی و می‌توانی آن را تکمیل‌شده علامت بزنی.</p>
                      </div>
                      <Link className="ds-btn ds-btn-secondary" href={loginHref}>ورود به حساب</Link>
                    </>
                  )}
                </section>

                <nav className="ls-nav" aria-label="درس قبلی و بعدی">
                  {previous ? (
                    <Link href={`/lessons/${previous.id}`} className="ls-step">
                      <small>{samplesOnly ? "نمونهٔ قبلی" : "درس قبلی"}</small>
                      <span>{previous.title}</span>
                    </Link>
                  ) : <span />}
                  {next ? (
                    <Link href={`/lessons/${next.id}`} className="ls-step ls-step-next">
                      <small>{samplesOnly ? "نمونهٔ بعدی" : "درس بعدی"}</small>
                      <span>{next.title}</span>
                    </Link>
                  ) : course?.slug ? (
                    <Link href={`/courses/${course.slug}`} className="ls-step ls-step-next">
                      <small>{index < 0 ? "دوره" : samplesOnly ? "پایان نمونه‌های رایگان" : "پایان درس‌های منتشرشده"}</small>
                      <span>بازگشت به سرفصل دوره</span>
                    </Link>
                  ) : <span />}
                </nav>
              </>
            )}
          </DataState>
        )}
      </div>
    </main>
  );
}
