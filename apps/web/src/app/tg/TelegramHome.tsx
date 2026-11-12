"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { Icon3D, type Icon3DName } from "../../components/Icon3D";
import { Glyph, SUBJECT_TONE, SubjectGlyph } from "../../components/SubjectIcon";
import { loadWebApp } from "../../components/TelegramBridge";
import { apiFetch } from "../../lib/api";
import { EXAM_DATES, daysUntil } from "../../lib/exam-dates";
import { toPersianDigits } from "../../lib/format";
import type { MyAttempt } from "../account/data";
import { STREAK_EVENT, storedStreak } from "./DailyQuiz";

export interface FeaturedItem {
  href: string;
  title: string;
  note: string;
}

export interface FreshItem {
  href: string;
  title: string;
  summary: string;
}

/** One subject of the bank, with how many of its questions are on the site. */
export interface BankSubject {
  code: string;
  title: string;
  questions: number;
}

/** The bank in numbers, counted by the API. */
export interface BankTotals {
  questions: number;
  solved: number;
  addedThisWeek: number;
}

const TILES: { href: string; title: string; icon: Icon3DName }[] = [
  { href: "/questions/subjects", title: "بانک سؤال", icon: "list" },
  { href: "/exams", title: "آزمون‌ها", icon: "target" },
  { href: "/rank-calculator/master-computer-engineering", title: "تخمین رتبه", icon: "compass" },
  { href: "/courses", title: "دوره‌ها", icon: "play" },
  { href: "/lesson-notes", title: "درس‌نامه‌ها", icon: "book" },
  { href: "/report-cards", title: "کارنامه‌ها", icon: "trophy" },
  { href: "/choices", title: "انتخاب رشته", icon: "bookmark" },
  { href: "/free-videos", title: "ویدیوی رایگان", icon: "gift" },
];

const MORE: { href: string; title: string }[] = [
  { href: "/budget", title: "بودجه‌بندی" },
  { href: "/guides", title: "راهنماها" },
  { href: "/articles", title: "مقاله‌ها" },
  { href: "/consultations", title: "مشاوره" },
  { href: "/", title: "صفحهٔ اصلی سایت" },
];

const CHANNEL = "https://t.me/kunkurcomputer";
const SHARE = `https://t.me/share/url?url=${encodeURIComponent("https://t.me/kunkurcomputerbot?startapp=daily")}&text=${encodeURIComponent("ربات کنکور کامپیوتر: هر روز چند تست واقعی کنکور ارشد با پاسخ تشریحی، بانک سؤال و تخمین رتبه.")}`;

type Exam = "master" | "phd";
type Progress = Record<string, { seen: number; right: number }>;
type Session = { signedIn: false } | { signedIn: true; latest: MyAttempt | null; seen: number; right: number };

const fa = (n: number) => toPersianDigits(n);
const grouped = (n: number) => toPersianDigits(n.toLocaleString("en-US")).replace(/,/g, "٬");

function greeting() {
  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Tehran" }).format(new Date()));
  if (hour < 5) return "شب بخیر";
  if (hour < 12) return "صبح بخیر";
  if (hour < 17) return "روز بخیر";
  return "عصر بخیر";
}

/**
 * The mini app's home. On top, who you are and how long is left; then the
 * day's quiz (rendered by the page and passed in as `quiz`); then where you
 * stopped, the sections of the site as an app launcher, the bank by subject,
 * and what is new. Everything shown is read from the site's own data.
 */
export function TelegramHome({
  day,
  fresh,
  featured = [],
  bank = [],
  totals = null,
  quiz = null,
}: {
  /** The Tehran day the page was rendered for, `YYYY-MM-DD`. */
  day: string;
  fresh: FreshItem[];
  featured?: FeaturedItem[];
  bank?: BankSubject[];
  totals?: BankTotals | null;
  quiz?: ReactNode;
}) {
  const [user, setUser] = useState<{ name: string | null; photo: string | null }>({ name: null, photo: null });
  const [hello, setHello] = useState("سلام");
  const [session, setSession] = useState<Session | null>(null);
  const [days, setDays] = useState<Record<Exam, number> | null>(null);
  const [exam, setExam] = useState<Exam>("master");
  const [streak, setStreak] = useState(0);

  const loadSession = useCallback(async () => {
    try {
      await apiFetch("/auth/me");
    } catch {
      setSession({ signedIn: false });
      return;
    }
    const [attempts, progress] = await Promise.all([
      apiFetch<MyAttempt[]>("/me/attempts").catch(() => [] as MyAttempt[]),
      apiFetch<Progress>("/questions/progress-summary").catch(() => ({}) as Progress),
    ]);
    const latest = [...attempts].sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt))[0] ?? null;
    const rows = Object.values(progress);
    setSession({ signedIn: true, latest, seen: rows.reduce((sum, row) => sum + (row.seen ?? 0), 0), right: rows.reduce((sum, row) => sum + (row.right ?? 0), 0) });
  }, []);

  useEffect(() => {
    setDays({ master: daysUntil(EXAM_DATES.master1406.iso), phd: daysUntil(EXAM_DATES.phd1406.iso) });
    setHello(greeting());
    setStreak(storedStreak(day));
    try {
      if (localStorage.getItem("kk-tg-exam") === "phd") setExam("phd");
    } catch {
      // No storage: the master's exam stays in front.
    }
    void loadWebApp().then((webApp) => {
      const who = webApp?.initDataUnsafe?.user;
      setUser({ name: who?.first_name ?? null, photo: who?.photo_url ?? null });
    });
    void loadSession();
    const again = () => void loadSession();
    const run = (event: Event) => setStreak((event as CustomEvent<number>).detail ?? 0);
    window.addEventListener("kk-signed-in", again);
    window.addEventListener(STREAK_EVENT, run);
    return () => {
      window.removeEventListener("kk-signed-in", again);
      window.removeEventListener(STREAK_EVENT, run);
    };
  }, [day, loadSession]);

  const pick = (next: Exam) => {
    setExam(next);
    try {
      localStorage.setItem("kk-tg-exam", next);
    } catch {
      // Not remembered, that is all.
    }
  };

  const openTelegram = (url: string) => (event: MouseEvent) => {
    event.preventDefault();
    void loadWebApp().then((webApp) => {
      if (webApp?.openTelegramLink) webApp.openTelegramLink(url);
      else window.open(url, "_blank", "noopener");
    });
  };

  const left = days ? days[exam] : null;
  const date = exam === "master" ? EXAM_DATES.master1406 : EXAM_DATES.phd1406;
  const latest = session?.signedIn ? session.latest : null;

  return (
    <main className="tg-home">
      <section className="tg-hero">
        <div className="tg-hero-top">
          <span className="tg-avatar" aria-hidden="true">
            {user.photo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={user.photo} alt="" width={44} height={44} referrerPolicy="no-referrer" onError={() => setUser((who) => ({ ...who, photo: null }))} />
            ) : (
              <b>{user.name ? user.name.trim().charAt(0) : "ک"}</b>
            )}
          </span>
          <p className="tg-hello">
            <span>{hello}</span>
            <strong>{user.name ?? "خوش آمدی"}</strong>
          </p>
          <div className="tg-switch" role="tablist" aria-label="کدام کنکور">
            <button type="button" role="tab" aria-selected={exam === "master"} onClick={() => pick("master")}>ارشد</button>
            <button type="button" role="tab" aria-selected={exam === "phd"} onClick={() => pick("phd")}>دکتری</button>
          </div>
        </div>

        <div className="tg-count" role="group" aria-label="روزشمار کنکور ۱۴۰۶">
          <p className="tg-count-main">
            <b className="tnum">{left === null ? " " : fa(left)}</b>
            <span>
              روز تا {date.label}
              <small>{date.dateLabel}{left ? ` · ${fa(Math.floor(left / 7))} هفته` : ""}</small>
            </span>
          </p>
          {streak > 0 && (
            <span className="tg-streak" title="روزهایی که پشت سر هم تست امروز را زده‌ای">
              <Glyph name="bolt" />
              <b className="tnum">{fa(streak)}</b> روز پیاپی
            </span>
          )}
        </div>

        {totals && totals.questions > 0 && (
          <dl className="tg-facts">
            <div>
              <dt>تست کنکور در بانک</dt>
              <dd className="tnum">{grouped(totals.questions)}</dd>
            </div>
            <div>
              <dt>با پاسخ تشریحی</dt>
              <dd className="tnum">{grouped(totals.solved)}</dd>
            </div>
            {totals.addedThisWeek > 0 && (
              <div>
                <dt>تازه در این هفته</dt>
                <dd className="tnum">{grouped(totals.addedThisWeek)}</dd>
              </div>
            )}
          </dl>
        )}
      </section>

      {quiz}

      {session && !session.signedIn && (
        <Link href="/login?next=/tg" className="tg-card tg-signin">
          <span className="tg-card-icon"><Glyph name="lock" /></span>
          <div>
            <strong>پیشرفتت را نگه دار</strong>
            <small>یک بار با شمارهٔ موبایل وارد شو تا تست‌ها، آزمون‌ها و دوره‌هایت ذخیره شود. از دفعهٔ بعد مینی‌اپ خودش تو را می‌شناسد.</small>
          </div>
          <span className="tg-go" aria-hidden="true"><Glyph name="arrowLeft" /></span>
        </Link>
      )}

      {session?.signedIn && (
        <section className="tg-me" aria-label="ادامه از جایی که بودی">
          {latest ? (
            latest.status === "IN_PROGRESS" ? (
              <Link href={`/attempts/${latest.id}`} className="tg-card tg-resume">
                <span className="tg-card-icon"><Glyph name="pace" /></span>
                <div>
                  <small>آزمون نیمه‌تمام</small>
                  <strong>{latest.exam.title}</strong>
                </div>
                <span className="tg-pill">ادامه</span>
              </Link>
            ) : (
              <Link href={`/attempts/${latest.id}/report`} className="tg-card tg-resume">
                <span className="tg-card-icon"><Glyph name="trophy" /></span>
                <div>
                  <small>آخرین آزمونت</small>
                  <strong>{latest.exam.title}</strong>
                </div>
                {latest.standing ? <span className="tg-score tnum">{fa(Math.round(latest.standing.konkurPercent))}٪</span> : <span className="tg-pill">کارنامه</span>}
              </Link>
            )
          ) : (
            <Link href="/exams" className="tg-card tg-resume">
              <span className="tg-card-icon"><Glyph name="target" /></span>
              <div>
                <small>هنوز آزمونی نداده‌ای</small>
                <strong>اولین آزمون را بزن تا جایگاهت را ببینی</strong>
              </div>
              <span className="tg-pill">شروع</span>
            </Link>
          )}
          <div className="tg-me-row">
            <Link href="/questions/subjects" className="tg-stat">
              <b className="tnum">{fa(session.seen)}</b>
              <span>تستی که در بانک زده‌ای</span>
            </Link>
            <Link href="/questions/subjects" className="tg-stat">
              <b className="tnum">{session.seen ? `${fa(Math.round((session.right / session.seen) * 100))}٪` : "–"}</b>
              <span>پاسخ درست</span>
            </Link>
            <Link href="/account" className="tg-stat tg-stat-link">
              <Glyph name="focus" />
              <span>پنل من</span>
            </Link>
          </div>
        </section>
      )}

      <nav className="tg-apps" aria-label="بخش‌های سایت">
        {TILES.map((tile) => (
          <Link key={tile.href} href={tile.href} className="tg-app">
            <span className="tg-app-icon"><Icon3D name={tile.icon} size={40} /></span>
            <span>{tile.title}</span>
          </Link>
        ))}
      </nav>

      {bank.length > 0 && (
        <section className="tg-block" aria-labelledby="tg-bank-title">
          <div className="tg-section-head">
            <h2 id="tg-bank-title">بانک سؤال، درس به درس</h2>
            <Link href="/questions/subjects">همه</Link>
          </div>
          <div className="tg-rail">
            {bank.map((subject) => (
              <Link key={subject.code} href={`/questions/subjects/${subject.code}`} className="tg-subject" data-tone={SUBJECT_TONE[subject.code] ?? "teal"}>
                <span className="tg-subject-icon" aria-hidden="true"><SubjectGlyph slug={subject.code} /></span>
                <strong>{subject.title}</strong>
                <small className="tnum">{grouped(subject.questions)} تست</small>
              </Link>
            ))}
          </div>
        </section>
      )}

      {featured.length > 0 && (
        <section className="tg-block" aria-labelledby="tg-featured-title">
          <div className="tg-section-head">
            <h2 id="tg-featured-title">برای کنکور ۱۴۰۶</h2>
          </div>
          <ul className="tg-list">
            {featured.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>
                  <div>
                    <strong>{item.title}</strong>
                    <small>{item.note}</small>
                  </div>
                  <span className="tg-go" aria-hidden="true"><Glyph name="arrowLeft" /></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {fresh.length > 0 && (
        <section className="tg-block" aria-labelledby="tg-fresh-title">
          <div className="tg-section-head">
            <h2 id="tg-fresh-title">تازه‌های سایت</h2>
            <Link href="/articles">همه</Link>
          </div>
          <ul className="tg-list tg-fresh">
            {fresh.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>
                  <div>
                    <strong>{item.title}</strong>
                    <small>{item.summary}</small>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="tg-foot">
        <div className="tg-foot-actions">
          <a href={CHANNEL} className="tg-foot-btn" onClick={openTelegram(CHANNEL)}>
            <Glyph name="chat" />
            کانال کنکور کامپیوتر
          </a>
          <a href={SHARE} className="tg-foot-btn" onClick={openTelegram(SHARE)}>
            <Glyph name="spark" />
            معرفی به دوست
          </a>
        </div>
        <nav className="tg-more" aria-label="بخش‌های دیگر">
          {MORE.map((item) => (
            <Link key={item.href} href={item.href}>{item.title}</Link>
          ))}
        </nav>
      </section>
    </main>
  );
}
