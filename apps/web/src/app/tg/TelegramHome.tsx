"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { Icon3D, type Icon3DName } from "../../components/Icon3D";
import { Glyph, SUBJECT_TONE, SubjectGlyph, type GlyphName } from "../../components/SubjectIcon";
import { loadWebApp } from "../../components/TelegramBridge";
import { apiFetch } from "../../lib/api";
import { ORDER_SUPPORT_URL } from "../../lib/telegram-links";
import { EXAM_DATES, daysUntil } from "../../lib/exam-dates";
import { toPersianDigits } from "../../lib/format";
import type { MyAttempt } from "../account/data";
import { PROGRESS_EVENT, STREAK_EVENT, storedProgress, storedStreak, type DailyProgress } from "./DailyQuiz";
import { BankTrialNote, useBankTrial } from "../questions/BankTrial";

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

/** A place a choice leads to: a page of the site, or the day's quiz. */
interface Destination {
  href?: string;
  quiz?: true;
  title: string;
  note: string;
  glyph: GlyphName;
  /** An article this row opens; the row is left out until that article is published. */
  slug?: string;
}

/** What a student came to do. Each opens a sheet of the places that do it. */
interface Choice {
  id: string;
  title: string;
  note: string;
  icon: Icon3DName;
  tone: "teal" | "rose" | "violet" | "amber" | "blue";
  items: Destination[];
}

const CHOICES: Choice[] = [
  {
    id: "practice",
    title: "تست بزن",
    note: "تست‌های کنکورهای قبل با پاسخ تشریحی",
    icon: "list",
    tone: "teal",
    items: [
      { quiz: true, title: "تست امروز", note: "۵ تست واقعی کنکور، حدود ۵ دقیقه", glyph: "bolt" },
      { href: "/questions/subjects", title: "بانک فصل‌به‌فصل", note: "هر درس به ترتیب سرفصل ۱۴۰۶", glyph: "list" },
      { href: "/questions/build", title: "آزمون‌ساز", note: "آزمون دلخواه از چند فصل", glyph: "target" },
      { href: "/questions?sample=1", title: "تست‌های رایگان", note: "نمونه‌های رایگان بانک با پاسخ تشریحی", glyph: "spark" },
    ],
  },
  {
    id: "exam",
    title: "آزمون بده",
    note: "شبیه‌ساز کنکور با کارنامه و رتبه",
    icon: "target",
    tone: "rose",
    items: [
      { href: "/exams", title: "شبیه‌ساز کنکور", note: "سؤال‌های خود کنکور، زمان‌دار و با نمرهٔ منفی", glyph: "pace" },
      { href: "/articles/konkur-1405-computer-engineering-solutions", slug: "konkur-1405-computer-engineering-solutions", title: "پاسخ تشریحی کنکور ۱۴۰۵", note: "حل سؤال به سؤال", glyph: "doc" },
      { href: "/articles/master-computer-answer-keys", slug: "master-computer-answer-keys", title: "کلید کنکورها", note: "پاسخ سؤال‌های ۱۴۰۰ تا ۱۴۰۵", glyph: "checkCircle" },
      { href: "/account", title: "کارنامه‌های من", note: "آزمون‌هایی که داده‌ای", glyph: "trophy" },
    ],
  },
  {
    id: "study",
    title: "درس بخوان",
    note: "دوره، درس‌نامه، جزوه و ویدیو",
    icon: "book",
    tone: "violet",
    items: [
      { href: "/courses", title: "دوره‌ها", note: "درس‌نامه و حل تست، فصل‌به‌فصل", glyph: "play" },
      { href: "/lesson-notes", title: "درس‌نامه‌ها", note: "مبحث‌به‌مبحث، با تست کنکور", glyph: "book" },
      { href: "/resources", title: "جزوه‌ها", note: "جزوهٔ درس و حل تست", glyph: "doc" },
      { href: "/free-videos", title: "ویدیوی رایگان", note: "جلسه‌های نمونهٔ دوره‌ها", glyph: "spark" },
    ],
  },
  {
    id: "rank",
    title: "رتبه و قبولی",
    note: "تخمین رتبه، کارنامه و انتخاب رشته",
    icon: "trophy",
    tone: "amber",
    items: [
      { href: "/rank-calculator/master-computer-engineering", title: "تخمین رتبه", note: "با درصدها و معدلت", glyph: "curve" },
      { href: "/report-cards", title: "کارنامه‌های قبولی", note: "رتبه و درصد قبولی‌های سال‌های قبل", glyph: "trophy" },
      { href: "/choices", title: "انتخاب رشته", note: "ظرفیت‌ها و رشته‌محل‌ها", glyph: "building" },
      { href: "/articles/admitted-ranks-by-university", slug: "admitted-ranks-by-university", title: "رتبهٔ قبولی هر دانشگاه", note: "از کارنامه‌های واقعی", glyph: "flag" },
    ],
  },
  {
    id: "plan",
    title: "برنامه بریز",
    note: "بودجه‌بندی، مباحث پرتکرار و تقویم",
    icon: "compass",
    tone: "blue",
    items: [
      { href: "/budget", title: "بودجه‌بندی", note: "هر درس چند تست دارد", glyph: "layers" },
      { href: "/articles/most-tested-topics-master-computer", slug: "most-tested-topics-master-computer", title: "مباحث پرتکرار هر درس", note: "شمارش تست‌های ۱۳۸۶ تا ۱۴۰۵", glyph: "star" },
      { href: "/guides/registration-calendar-1406", title: "تقویم ثبت‌نام و کنکور", note: "تاریخ‌های ۱۴۰۶", glyph: "calendar" },
      { href: "/guides", title: "راهنماها", note: "دروس، ضرایب و برنامهٔ مطالعه", glyph: "book" },
      { href: "/consultations", title: "مشاوره", note: "جلسه با محمد رستمی", glyph: "chat" },
    ],
  },
];

/** «چقدر وقت داری؟»: what fits in the time a student has right now. */
const TIMES: { id: string; label: string; items: Destination[] }[] = [
  {
    id: "10",
    label: "۱۰ دقیقه",
    items: [
      { quiz: true, title: "تست امروز را بزن", note: "۵ تست واقعی کنکور با راه‌حل", glyph: "bolt" },
      { href: "/rank-calculator/master-computer-engineering", title: "رتبه‌ات را تخمین بزن", note: "درصدهایت را بده، بازهٔ رتبه بگیر", glyph: "curve" },
      { href: "/lesson-notes", title: "یک درس‌نامه مرور کن", note: "یک مبحث، با تست کنکورش", glyph: "book" },
    ],
  },
  {
    id: "30",
    label: "نیم ساعت",
    items: [
      { href: "/questions/subjects", title: "یک فصل را تمرین کن", note: "تست‌های همان فصل، با جواب بعد از هر تست", glyph: "list" },
      { href: "/articles/konkur-1405-computer-engineering-solutions", slug: "konkur-1405-computer-engineering-solutions", title: "تست‌های ۱۴۰۵ یک درس را حل کن", note: "بعد راه‌حلش را بخوان", glyph: "doc" },
      { href: "/free-videos", title: "یک ویدیوی رایگان ببین", note: "جلسهٔ نمونهٔ دوره‌ها", glyph: "play" },
    ],
  },
  {
    id: "120",
    label: "دو ساعت",
    items: [
      { href: "/exams", title: "یک کنکور را شبیه‌سازی کن", note: "زمان‌دار، با کارنامه و رتبه", glyph: "pace" },
      { href: "/questions/build", title: "از چند فصل آزمون بساز", note: "همان‌هایی که این هفته خوانده‌ای", glyph: "target" },
      { href: "/courses", title: "یک جلسه از دوره را بخوان", note: "درس‌نامه، بعد حل تست", glyph: "play" },
    ],
  },
];

const MORE: { href: string; title: string }[] = [
  { href: "/articles", title: "مقاله‌ها" },
  { href: "/search", title: "جست‌وجو" },
  { href: "/account", title: "پنل من" },
  { href: "/", title: "صفحهٔ اصلی سایت" },
];

const CHANNEL = "https://t.me/kunkurcomputer";
const SHARE = `https://t.me/share/url?url=${encodeURIComponent("https://t.me/kunkurcomputerbot?startapp=daily")}&text=${encodeURIComponent("ربات کنکور کامپیوتر: بانک تست با پاسخ تشریحی، شبیه‌ساز کنکور، تخمین رتبه و هر روز چند تست واقعی.")}`;

type Exam = "master" | "phd";
type Progress = Record<string, { seen: number; right: number }>;
type Session = { signedIn: false } | { signedIn: true; latest: MyAttempt | null; seen: number; right: number };
type Open = { kind: "choice"; id: string } | { kind: "quiz" } | null;

const fa = (n: number) => toPersianDigits(n);
const grouped = (n: number) => toPersianDigits(n.toLocaleString("en-US")).replace(/,/g, "٬");

function tehranHour() {
  return Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hour12: false, timeZone: "Asia/Tehran" }).format(new Date()));
}

function greeting(hour: number) {
  if (hour < 5) return "شب بخیر";
  if (hour < 12) return "صبح بخیر";
  if (hour < 17) return "روز بخیر";
  return "عصر بخیر";
}

function question(hour: number) {
  if (hour < 5 || hour >= 22) return "قبل از خواب چه کار کنیم؟";
  if (hour < 12) return "امروز را با چه شروع کنیم؟";
  if (hour < 18) return "امروز چه کار کنیم؟";
  return "امشب چه کار کنیم؟";
}

/**
 * The mini app's home: a place to choose from, not a page to read. On top, who
 * you are and how long is left; then «what shall we do?» as five large choices,
 * each opening a sheet of the exact places that do it; then the day's quiz as
 * one card, and a helper that suggests by the time you have. Counts and lists
 * are the site's own data.
 */
export function TelegramHome({
  day,
  fresh,
  live = [],
  bank = [],
  totals = null,
  quiz = null,
  quizKeys = [],
}: {
  /** The Tehran day the page was rendered for, `YYYY-MM-DD`. */
  day: string;
  fresh: FreshItem[];
  /** Slugs of the published articles, so no row opens a page that is not there. */
  live?: string[];
  bank?: BankSubject[];
  totals?: BankTotals | null;
  /** The day's quiz, rendered by the page. */
  quiz?: ReactNode;
  /** The quiz's questions and their keys, to read today's progress from the device. */
  quizKeys?: { id: string; accepted: number[] }[];
}) {
  const [user, setUser] = useState<{ name: string | null; photo: string | null }>({ name: null, photo: null });
  const [hour, setHour] = useState<number | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [days, setDays] = useState<Record<Exam, number> | null>(null);
  const [exam, setExam] = useState<Exam>("master");
  const [streak, setStreak] = useState(0);
  const [progress, setProgress] = useState<DailyProgress>({ done: 0, right: 0 });
  const [time, setTime] = useState("10");
  const [open, setOpen] = useState<Open>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const trial = useBankTrial();

  const published = (item: Destination) => !item.slug || live.includes(item.slug);
  const hasQuiz = quiz !== null && quizKeys.length > 0;
  const usable = (item: Destination) => (item.quiz ? hasQuiz : published(item));

  const loadSession = useCallback(async () => {
    try {
      await apiFetch("/auth/me");
    } catch {
      setSession({ signedIn: false });
      return;
    }
    const [attempts, done] = await Promise.all([
      apiFetch<MyAttempt[]>("/me/attempts").catch(() => [] as MyAttempt[]),
      apiFetch<Progress>("/questions/progress-summary").catch(() => ({}) as Progress),
    ]);
    const latest = [...attempts].sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt))[0] ?? null;
    const rows = Object.values(done);
    setSession({ signedIn: true, latest, seen: rows.reduce((sum, row) => sum + (row.seen ?? 0), 0), right: rows.reduce((sum, row) => sum + (row.right ?? 0), 0) });
  }, []);

  useEffect(() => {
    setDays({ master: daysUntil(EXAM_DATES.master1406.iso), phd: daysUntil(EXAM_DATES.phd1406.iso) });
    setHour(tehranHour());
    setStreak(storedStreak(day));
    setProgress(storedProgress(day, quizKeys));
    try {
      if (localStorage.getItem("kk-tg-exam") === "phd") setExam("phd");
      const savedTime = localStorage.getItem("kk-tg-time");
      if (savedTime && TIMES.some((entry) => entry.id === savedTime)) setTime(savedTime);
    } catch {
      // No storage: the defaults stay.
    }
    void loadWebApp().then((webApp) => {
      const who = webApp?.initDataUnsafe?.user;
      setUser({ name: who?.first_name ?? null, photo: who?.photo_url ?? null });
    });
    void loadSession();
    const again = () => void loadSession();
    const run = (event: Event) => setStreak((event as CustomEvent<number>).detail ?? 0);
    const step = (event: Event) => setProgress((event as CustomEvent<DailyProgress>).detail);
    window.addEventListener("kk-signed-in", again);
    window.addEventListener(STREAK_EVENT, run);
    window.addEventListener(PROGRESS_EVENT, step);
    return () => {
      window.removeEventListener("kk-signed-in", again);
      window.removeEventListener(STREAK_EVENT, run);
      window.removeEventListener(PROGRESS_EVENT, step);
    };
    // The quiz's keys come from the server once per page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [day, loadSession]);

  const remember = (key: string, value: string) => {
    try {
      localStorage.setItem(key, value);
    } catch {
      // Not remembered, that is all.
    }
  };

  const tap = () =>
    void loadWebApp().then((webApp) => {
      try {
        webApp?.HapticFeedback?.impactOccurred("light");
      } catch {
        // An older Telegram without haptics.
      }
    });

  const show = (next: Open) => {
    tap();
    setOpen(next);
  };
  const close = useCallback(() => setOpen(null), []);

  // An open sheet owns the screen: the page behind does not scroll, Escape and Telegram's
  // back button close it.
  useEffect(() => {
    if (!open) return;
    const before = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    sheet.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    let backButton: { hide(): void; offClick(handler: () => void): void } | null = null;
    void loadWebApp().then((webApp) => {
      if (!webApp) return;
      webApp.BackButton.show();
      webApp.BackButton.onClick(close);
      backButton = webApp.BackButton;
    });
    return () => {
      document.body.style.overflow = before;
      window.removeEventListener("keydown", onKey);
      backButton?.offClick(close);
      backButton?.hide();
    };
  }, [open, close]);

  const openTelegram = (url: string) => (event: MouseEvent) => {
    const app = window.Telegram?.WebApp;
    if (!app?.openTelegramLink) return;
    try {
      app.openTelegramLink(url);
      event.preventDefault();
    } catch { /* Let the browser follow the anchor on older clients. */ }
  };

  const left = days ? days[exam] : null;
  const date = exam === "master" ? EXAM_DATES.master1406 : EXAM_DATES.phd1406;
  const latest = session?.signedIn ? session.latest : null;
  const choice = open?.kind === "choice" ? CHOICES.find((entry) => entry.id === open.id) ?? null : null;
  const total = quizKeys.length;
  const finished = total > 0 && progress.done >= total;
  const bankNote = totals && totals.questions > 0 ? `${grouped(totals.questions)} تست کنکور، ${grouped(totals.solved)} با پاسخ تشریحی` : CHOICES[0].note;

  /** A row of a sheet or of the time helper: a link, or the button that opens the quiz. */
  const row = (item: Destination) => {
    const body = (
      <>
        <span className="tg-row-icon"><Glyph name={item.glyph} /></span>
        <span className="tg-row-text">
          <strong>{item.title}</strong>
          <small>{item.note}</small>
        </span>
        <span className="tg-go" aria-hidden="true"><Glyph name="arrowLeft" /></span>
      </>
    );
    return item.quiz ? (
      <button type="button" className="tg-row" onClick={() => show({ kind: "quiz" })}>{body}</button>
    ) : (
      <Link href={item.href ?? "/"} className="tg-row" onClick={tap}>{body}</Link>
    );
  };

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
            <span>{hour === null ? "سلام" : greeting(hour)}</span>
            <strong>{user.name ?? "خوش آمدی"}</strong>
          </p>
          <div className="tg-switch" role="tablist" aria-label="کدام کنکور">
            <button type="button" role="tab" aria-selected={exam === "master"} onClick={() => { setExam("master"); remember("kk-tg-exam", "master"); }}>ارشد</button>
            <button type="button" role="tab" aria-selected={exam === "phd"} onClick={() => { setExam("phd"); remember("kk-tg-exam", "phd"); }}>دکتری</button>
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
            <span className="tg-streak" title="روزهایی که پشت‌سرهم تست امروز را زده‌ای">
              <Glyph name="bolt" />
              <b className="tnum">{fa(streak)}</b> روز پیاپی
            </span>
          )}
        </div>
      </section>

      <section className="tg-ask" aria-labelledby="tg-ask-title">
        <h1 id="tg-ask-title">{question(hour ?? 14)}</h1>
        <div className="tg-bento">
          {CHOICES.map((entry, index) => (
            <button
              key={entry.id}
              type="button"
              className="tg-choice"
              data-tone={entry.tone}
              data-wide={index === 0 || undefined}
              aria-haspopup="dialog"
              onClick={() => show({ kind: "choice", id: entry.id })}
            >
              <span className="tg-choice-icon"><Icon3D name={entry.icon} size={index === 0 ? 76 : 58} /></span>
              <strong>{entry.title}</strong>
              <small>{index === 0 ? bankNote : entry.note}</small>
              <span className="tg-choice-go" aria-hidden="true"><Glyph name="arrowLeft" /></span>
            </button>
          ))}
        </div>
      </section>

      <BankTrialNote trial={trial} next="/tg" compact />

      {hasQuiz && (
        <button type="button" className="tg-daily" data-done={finished || undefined} aria-haspopup="dialog" onClick={() => show({ kind: "quiz" })}>
          <span className="tg-daily-ring tnum" style={{ ["--p" as string]: total ? Math.round((progress.done / total) * 100) : 0 }} aria-hidden="true">
            <b>{finished ? fa(progress.right) : fa(progress.done)}</b>
            <small>از {fa(total)}</small>
          </span>
          <span className="tg-daily-text">
            <strong>تست امروز</strong>
            <small>
              {finished
                ? `امروز ${fa(progress.right)} از ${fa(total)} را درست زدی؛ راه‌حل‌ها را مرور کن.`
                : progress.done > 0
                  ? `${fa(total - progress.done)} تست دیگر مانده است.`
                  : `${fa(total)} تست واقعی کنکور، برای همه یکسان. حدود ۵ دقیقه.`}
            </small>
          </span>
          <span className="tg-pill">{finished ? "مرور" : progress.done > 0 ? "ادامه" : "شروع"}</span>
        </button>
      )}

      {session?.signedIn && (
        <section className="tg-me" aria-label="ادامه از جایی که بودی">
          {latest ? (
            latest.status === "IN_PROGRESS" ? (
              <Link href={`/attempts/${latest.id}`} className="tg-card">
                <span className="tg-card-icon"><Glyph name="pace" /></span>
                <div>
                  <small>آزمون نیمه‌تمام</small>
                  <strong>{latest.exam.title}</strong>
                </div>
                <span className="tg-pill">ادامه</span>
              </Link>
            ) : (
              <Link href={`/attempts/${latest.id}/report`} className="tg-card">
                <span className="tg-card-icon"><Glyph name="trophy" /></span>
                <div>
                  <small>آخرین آزمونت</small>
                  <strong>{latest.exam.title}</strong>
                </div>
                {latest.standing ? <span className="tg-score tnum">{fa(Math.round(latest.standing.konkurPercent))}٪</span> : <span className="tg-pill">کارنامه</span>}
              </Link>
            )
          ) : null}
          {session.seen > 0 && (
            <div className="tg-me-row">
              <Link href="/questions/subjects" className="tg-stat">
                <b className="tnum">{fa(session.seen)}</b>
                <span>تستی که در بانک زده‌ای</span>
              </Link>
              <Link href="/questions/subjects" className="tg-stat">
                <b className="tnum">{fa(Math.round((session.right / session.seen) * 100))}٪</b>
                <span>پاسخ درست</span>
              </Link>
            </div>
          )}
        </section>
      )}

      <section className="tg-time" aria-labelledby="tg-time-title">
        <div className="tg-time-head">
          <h2 id="tg-time-title">چقدر وقت داری؟</h2>
          <div className="tg-chips" role="tablist" aria-label="زمانی که داری">
            {TIMES.map((entry) => (
              <button key={entry.id} type="button" role="tab" aria-selected={time === entry.id} onClick={() => { tap(); setTime(entry.id); remember("kk-tg-time", entry.id); }}>
                {entry.label}
              </button>
            ))}
          </div>
        </div>
        <ul className="tg-rows" key={time}>
          {(TIMES.find((entry) => entry.id === time) ?? TIMES[0]).items.filter(usable).map((item) => (
            <li key={item.title}>{row(item)}</li>
          ))}
        </ul>
      </section>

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

      <section className="tg-block" aria-labelledby="tg-orders-title">
        <div className="tg-section-head">
          <h2 id="tg-orders-title">خرید و پشتیبانی</h2>
        </div>
        <div className="tg-foot-actions">
          <Link className="tg-foot-btn" href="/account/orders" prefetch={false}>
            <Glyph name="list" />
            سفارش‌های من
          </Link>
          <a className="tg-foot-btn" href={ORDER_SUPPORT_URL} rel="noopener noreferrer" target="_blank" onClick={openTelegram(ORDER_SUPPORT_URL)}>
            <Glyph name="chat" />
            پیام به محمد رستمی
          </a>
        </div>
      </section>

      {fresh.length > 0 && (
        <section className="tg-block" aria-labelledby="tg-fresh-title">
          <div className="tg-section-head">
            <h2 id="tg-fresh-title">تازه‌های سایت</h2>
            <Link href="/articles">همه</Link>
          </div>
          <ul className="tg-list">
            {fresh.map((item) => (
              <li key={item.href}>
                <Link href={item.href}>
                  <strong>{item.title}</strong>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="tg-foot">
        <div className="tg-foot-actions">
          <a href={CHANNEL} className="tg-foot-btn" target="_blank" rel="noopener noreferrer" onClick={openTelegram(CHANNEL)}>
            <Glyph name="chat" />
            کانال کنکور کامپیوتر
          </a>
          <a href={SHARE} className="tg-foot-btn" target="_blank" rel="noopener noreferrer" onClick={openTelegram(SHARE)}>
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

      {open && (
        <div className="tg-sheet-wrap" onClick={close}>
          <div
            className="tg-sheet"
            data-kind={open.kind}
            role="dialog"
            aria-modal="true"
            aria-label={choice ? choice.title : "تست امروز"}
            tabIndex={-1}
            ref={sheet}
            onClick={(event) => event.stopPropagation()}
          >
            <span className="tg-sheet-grip" aria-hidden="true" />
            {choice ? (
              <>
                <header className="tg-sheet-head" data-tone={choice.tone}>
                  <span className="tg-sheet-icon"><Icon3D name={choice.icon} size={44} /></span>
                  <div>
                    <h2>{choice.title}</h2>
                    <p>{choice.id === "practice" ? bankNote : choice.note}</p>
                  </div>
                  <button type="button" className="tg-sheet-close" aria-label="بستن" onClick={close}><Glyph name="closeCircle" /></button>
                </header>
                <ul className="tg-rows">
                  {choice.items.filter(usable).map((item) => (
                    <li key={item.title}>{row(item)}</li>
                  ))}
                </ul>
                {choice.id === "practice" && bank.length > 0 && (
                  <>
                    <h3 className="tg-sheet-sub">یا یک درس را انتخاب کن</h3>
                    <div className="tg-subjects">
                      {bank.map((subject) => (
                        <Link key={subject.code} href={`/questions/subjects/${subject.code}`} className="tg-subject" data-tone={SUBJECT_TONE[subject.code] ?? "teal"} onClick={tap}>
                          <span className="tg-subject-icon" aria-hidden="true"><SubjectGlyph slug={subject.code} /></span>
                          <strong>{subject.title}</strong>
                          <small className="tnum">{grouped(subject.questions)} تست</small>
                        </Link>
                      ))}
                    </div>
                  </>
                )}
              </>
            ) : (
              <>
                <button type="button" className="tg-sheet-close tg-sheet-close-float" aria-label="بستن" onClick={close}><Glyph name="closeCircle" /></button>
                {quiz}
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}
