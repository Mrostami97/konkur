"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { FigureZoomBox } from "../../components/FigureZoomBox";
import { loadWebApp } from "../../components/TelegramBridge";
import { ANSWERS_KEY, STREAK_KEY, currentStreak, finishToday, type Streak } from "../../lib/daily-quiz";
import { toPersianDigits } from "../../lib/format";

/** One question of the day, already rendered on the server (formulas included). */
export interface DailyQuestion {
  id: string;
  subject: string;
  subjectCode: string;
  source: string;
  stem: ReactNode;
  options: { number: number; content: ReactNode }[];
  /** Every option the final key accepts. */
  accepted: number[];
  solution: ReactNode;
}

const SHARE_LINK = "https://t.me/kunkurcomputerbot?startapp=daily";
export const STREAK_EVENT = "kk-daily-streak";
export const PROGRESS_EVENT = "kk-daily-progress";

/** How far the day's quiz has got on this device. */
export interface DailyProgress {
  done: number;
  right: number;
}

const fa = (n: number) => toPersianDigits(n);

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private mode or storage off: the quiz still works for this visit.
  }
}

/** Today's answers kept on this device, counted against the day's questions. */
export function storedProgress(day: string, questions: { id: string; accepted: number[] }[]): DailyProgress {
  const saved = read<{ day: string; answers: Record<string, number> }>(ANSWERS_KEY);
  if (saved?.day !== day || !saved.answers) return { done: 0, right: 0 };
  const answered = questions.filter((q) => saved.answers[q.id] !== undefined);
  return { done: answered.length, right: answered.filter((q) => q.accepted.includes(saved.answers[q.id])).length };
}

/** The run of days kept on this device, as it stands on `day`. */
export function storedStreak(day: string): number {
  return currentStreak(read<Streak>(STREAK_KEY), day);
}

function verdict(right: number, total: number) {
  if (right === total) return "همه را درست زدی. فردا هم بیا.";
  if (right >= total - 1) return "خیلی خوب بود؛ راه‌حل همان یکی را هم بخوان.";
  if (right >= Math.ceil(total / 2)) return "بد نبود. راه‌حل غلط‌ها را بخوان، همان‌ها فردا نمره می‌شوند.";
  return "امروز سخت بود. راه‌حل‌ها را بخوان و همین مبحث‌ها را در بانک تمرین کن.";
}

/**
 * «تست امروز»: a handful of real konkur questions, the same for everyone that
 * day. Pick an option, see the answer and the worked solution, go on; at the
 * end a score and the run of days. Answers and the run are kept on the device,
 * so coming back the same day shows where you stopped.
 */
export function DailyQuiz({ day, dateLabel, questions, web = false }: { day: string; dateLabel: string; questions: DailyQuestion[]; web?: boolean }) {
  const total = questions.length;
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [index, setIndex] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [streak, setStreak] = useState(0);
  const [openSolution, setOpenSolution] = useState(false);
  const card = useRef<HTMLDivElement>(null);

  // What was answered earlier today on this device.
  useEffect(() => {
    const saved = read<{ day: string; answers: Record<string, number> }>(ANSWERS_KEY);
    const known = saved?.day === day && saved.answers
      ? Object.fromEntries(Object.entries(saved.answers).filter(([id, n]) => questions.some((q) => q.id === id && q.options.some((o) => o.number === n))))
      : {};
    setAnswers(known);
    setStreak(storedStreak(day));
    const firstOpen = questions.findIndex((q) => known[q.id] === undefined);
    setShowResult(firstOpen === -1 && total > 0);
    setIndex(Math.max(0, firstOpen));
    setOpenSolution(false);
  }, [day, questions, total]);

  if (total === 0) return null;

  const question = questions[Math.min(index, total - 1)];
  const picked = answers[question.id];
  const answered = picked !== undefined;
  const isRight = (q: DailyQuestion) => answers[q.id] !== undefined && q.accepted.includes(answers[q.id]);
  const rightCount = questions.filter(isRight).length;
  const doneCount = questions.filter((q) => answers[q.id] !== undefined).length;
  const finished = doneCount === total;

  const haptic = (kind: "success" | "error" | "light") => {
    if (web) return;
    void loadWebApp().then((webApp) => {
      try {
        if (kind === "light") webApp?.HapticFeedback?.impactOccurred("light");
        else webApp?.HapticFeedback?.notificationOccurred?.(kind);
      } catch {
        // An older Telegram without haptics.
      }
    });
  };

  const choose = (option: number) => {
    if (answered) return;
    const next = { ...answers, [question.id]: option };
    setAnswers(next);
    write(ANSWERS_KEY, { day, answers: next });
    const right = question.accepted.includes(option);
    const progress: DailyProgress = {
      done: questions.filter((q) => next[q.id] !== undefined).length,
      right: questions.filter((q) => next[q.id] !== undefined && q.accepted.includes(next[q.id])).length,
    };
    window.dispatchEvent(new CustomEvent(PROGRESS_EVENT, { detail: progress }));
    setOpenSolution(!right);
    haptic(right ? "success" : "error");
    if (Object.keys(next).length >= total) {
      const run = finishToday(read<Streak>(STREAK_KEY), day);
      write(STREAK_KEY, run);
      setStreak(run.count);
      window.dispatchEvent(new CustomEvent(STREAK_EVENT, { detail: run.count }));
    }
  };

  const focusQuestion = () => {
    requestAnimationFrame(() => {
      if (web) card.current?.focus({ preventScroll: true });
      card.current?.scrollIntoView({ block: web ? "start" : "nearest" });
    });
  };

  const go = (target: number) => {
    setShowResult(false);
    setOpenSolution(false);
    setIndex(target);
    haptic("light");
    focusQuestion();
  };

  const next = () => {
    const following = questions.findIndex((q, i) => i > index && answers[q.id] === undefined);
    const anyOpen = questions.findIndex((q) => answers[q.id] === undefined);
    if (following !== -1) go(following);
    else if (anyOpen !== -1) go(anyOpen);
    else {
      setShowResult(true);
      focusQuestion();
      haptic("light");
    }
  };

  const share = () => {
    const text = `امروز ${fa(rightCount)} از ${fa(total)} تست کنکور ارشد کامپیوتر را درست زدم. تو هم امتحان کن:`;
    const url = `https://t.me/share/url?url=${encodeURIComponent(SHARE_LINK)}&text=${encodeURIComponent(text)}`;
    void loadWebApp().then((webApp) => {
      if (webApp?.openTelegramLink) webApp.openTelegramLink(url);
      else window.open(url, "_blank", "noopener");
    });
  };

  return (
    <section className="tgq" aria-labelledby="tgq-title" ref={card} tabIndex={web ? -1 : undefined}>
      <header className="tgq-head">
        <div>
          <h2 id="tgq-title">{web ? (showResult && finished ? "نتیجهٔ امروز" : `سؤال ${fa(index + 1)} از ${fa(total)}`) : "تست امروز"}</h2>
          <p>{dateLabel} · {fa(total)} تست واقعی کنکور</p>
        </div>
        <span className="tgq-progress tnum" aria-label={`${fa(doneCount)} تست از ${fa(total)} زده شده`}>
          {fa(doneCount)}<small>/{fa(total)}</small>
        </span>
      </header>

      <ol className="tgq-dots" aria-label="تست‌های امروز">
        {questions.map((q, i) => {
          const state = answers[q.id] === undefined ? undefined : isRight(q) ? "right" : "wrong";
          return (
            <li key={q.id}>
              <button
                type="button"
                data-state={state}
                aria-current={!showResult && i === index ? "step" : undefined}
                aria-label={`تست ${fa(i + 1)}${state === "right" ? "، درست" : state === "wrong" ? "، غلط" : ""}`}
                onClick={() => go(i)}
              >
                {fa(i + 1)}
              </button>
            </li>
          );
        })}
      </ol>

      {showResult && finished ? (
        <div className="tgq-result" role="status">
          <p className="tgq-score">
            <b className="tnum">{fa(rightCount)}</b>
            <span>از {fa(total)} درست</span>
          </p>
          <p className="tgq-verdict">{verdict(rightCount, total)}</p>
          {streak > 1 && <p className="tgq-run">{fa(streak)} روز پشت‌سرهم تست امروز را زده‌ای.</p>}
          {web && (
            <ul className="dq-topics">
              {questions.map((q, i) => (
                <li key={q.id}>
                  <button type="button" onClick={() => go(i)}>
                    <span data-right={isRight(q)}>{isRight(q) ? "درست" : "نادرست"}</span>
                    مرور {q.subject}
                  </button>
                  <Link href={`/questions?subject=${q.subjectCode}&sample=1`} aria-label={`تمرین رایگان بیشتر در درس ${q.subject}`}>تمرین بیشتر ←</Link>
                </li>
              ))}
            </ul>
          )}
          <div className="tgq-actions">
            <Link className="tgq-btn tgq-btn-primary" href="/questions/subjects">ادامه در بانک سؤال</Link>
            {web ? (
              <Link className="tgq-btn" href="/questions?sample=1">تست‌های رایگان بیشتر</Link>
            ) : (
              <button type="button" className="tgq-btn" onClick={share}>برای دوستت بفرست</button>
            )}
          </div>
          <button type="button" className="tgq-review" onClick={() => go(0)}>مرور تست‌ها و راه‌حل‌ها</button>
        </div>
      ) : (
        <FigureZoomBox className="tgq-body" key={question.id}>
          <p className="tgq-source">
            <b>{question.subject}</b>
            <span>{question.source}</span>
          </p>
          <div className="tgq-stem">{question.stem}</div>
          <ol className="sq-options tgq-options" role="list">
            {question.options.map((option) => {
              const state = !answered ? undefined : question.accepted.includes(option.number) ? "right" : option.number === picked ? "wrong" : "idle";
              return (
                <li key={option.number}>
                  <button type="button" data-state={state} aria-pressed={picked === option.number} disabled={answered} onClick={() => choose(option.number)}>
                    <span className="sq-num" aria-hidden="true">{"۱۲۳۴"[option.number - 1]}</span>
                    <span className="sq-opt">{option.content}</span>
                  </button>
                </li>
              );
            })}
          </ol>
          {answered && (
            <>
              <p className="tgq-answer" data-right={isRight(question) || undefined} role="status">
                {isRight(question) ? "درست است." : `جواب گزینهٔ ${question.accepted.map((n) => "۱۲۳۴"[n - 1]).join(" یا ")} است.`}
              </p>
              <details className="sq-solution" open={openSolution} onToggle={(event) => setOpenSolution((event.target as HTMLDetailsElement).open)}>
                <summary>راه‌حل تشریحی</summary>
                {question.solution}
              </details>
              <button type="button" className="tgq-btn tgq-btn-primary tgq-next" onClick={next}>
                {doneCount === total ? "دیدن نتیجه" : "تست بعدی"}
              </button>
            </>
          )}
        </FigureZoomBox>
      )}
    </section>
  );
}
