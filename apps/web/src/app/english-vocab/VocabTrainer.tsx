"use client";

import { useEffect, useMemo, useState } from "react";
import {
  KONKUR_ENGLISH_VOCAB,
  VOCAB_CATEGORIES,
  type VocabCategory,
  type VocabItem,
} from "../../content/english-vocab";
import { toPersianDigits } from "../../lib/format";

interface SrsRecord {
  dueAt: number;
  intervalDays: number;
  reps: number;
  lapses: number;
}

type SrsStore = Record<string, SrsRecord>;
type Mode = "flashcards" | "quiz";

const STORAGE_KEY = "kc_english_vocab_srs_v1";
const DAY_MS = 86_400_000;

function readStore(): SrsStore {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object" ? (parsed as SrsStore) : {};
  } catch {
    return {};
  }
}

function saveStore(store: SrsStore) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota or private-mode failures cleanly.
  }
}

function buildQuizSet(pool: readonly VocabItem[], count = 10) {
  const usable = pool.length >= 4 ? pool : KONKUR_ENGLISH_VOCAB;
  const shuffled = [...usable].sort(() => Math.random() - 0.5).slice(0, Math.min(count, usable.length));
  return shuffled.map((item) => {
    const distractors = KONKUR_ENGLISH_VOCAB.filter((candidate) => candidate.id !== item.id)
      .sort(() => Math.random() - 0.5)
      .slice(0, 3);
    const options = [item, ...distractors].sort(() => Math.random() - 0.5);
    return { item, options };
  });
}

export function VocabTrainer() {
  const [mode, setMode] = useState<Mode>("flashcards");
  const [category, setCategory] = useState<VocabCategory | "all">("all");
  const [reverse, setReverse] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [store, setStore] = useState<SrsStore>({});
  const [now, setNow] = useState<number>(() => Date.now());
  const [cursorId, setCursorId] = useState<string | null>(null);

  // Quick 4-option quiz state
  const [quizQuestions, setQuizQuestions] = useState<ReturnType<typeof buildQuizSet>>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);

  useEffect(() => {
    setStore(readStore());
    setNow(Date.now());
  }, []);

  const filtered = useMemo(
    () => (category === "all" ? KONKUR_ENGLISH_VOCAB : KONKUR_ENGLISH_VOCAB.filter((item) => item.category === category)),
    [category],
  );

  const stats = useMemo(() => {
    let mastered = 0;
    let due = 0;
    let seen = 0;
    for (const item of filtered) {
      const rec = store[item.id];
      if (!rec) {
        due += 1;
      } else {
        seen += 1;
        if (rec.intervalDays >= 4) mastered += 1;
        if (rec.dueAt <= now) due += 1;
      }
    }
    return { total: filtered.length, mastered, due, seen };
  }, [filtered, store, now]);

  const queue = useMemo(() => {
    const dueItems = filtered.filter((item) => {
      const rec = store[item.id];
      return !rec || rec.dueAt <= now;
    });
    return dueItems.length > 0 ? dueItems : filtered;
  }, [filtered, store, now]);

  const currentCard = useMemo(() => {
    if (cursorId) {
      const found = queue.find((item) => item.id === cursorId);
      if (found) return found;
    }
    return queue[0] ?? KONKUR_ENGLISH_VOCAB[0];
  }, [queue, cursorId]);

  function rateCard(quality: "again" | "hard" | "good" | "easy") {
    const prev = store[currentCard.id] ?? { dueAt: 0, intervalDays: 0, reps: 0, lapses: 0 };
    const ts = Date.now();
    let intervalDays = 1;
    let reps = prev.reps + 1;
    let lapses = prev.lapses;
    let dueAt = ts;

    if (quality === "again") {
      intervalDays = 0;
      reps = 0;
      lapses += 1;
      dueAt = ts + 60_000; // Re-show shortly during session
    } else if (quality === "hard") {
      intervalDays = 1;
      dueAt = ts + DAY_MS;
    } else if (quality === "good") {
      intervalDays = prev.intervalDays >= 4 ? Math.min(21, Math.round(prev.intervalDays * 2)) : 4;
      dueAt = ts + intervalDays * DAY_MS;
    } else {
      intervalDays = prev.intervalDays >= 10 ? Math.min(30, Math.round(prev.intervalDays * 2.2)) : 10;
      dueAt = ts + intervalDays * DAY_MS;
    }

    const nextStore: SrsStore = {
      ...store,
      [currentCard.id]: { dueAt, intervalDays, reps, lapses },
    };
    setStore(nextStore);
    saveStore(nextStore);
    setNow(ts);
    setFlipped(false);

    const remaining = filtered.filter((item) => {
      if (item.id === currentCard.id) return false;
      const rec = nextStore[item.id];
      return !rec || rec.dueAt <= ts;
    });
    const next = remaining[0] ?? filtered[(filtered.findIndex((i) => i.id === currentCard.id) + 1) % filtered.length];
    setCursorId(next?.id ?? null);
  }

  function startQuiz() {
    setQuizQuestions(buildQuizSet(filtered, 10));
    setQuizIndex(0);
    setSelectedId(null);
    setCorrectCount(0);
    setMode("quiz");
  }

  function chooseOption(optionId: string) {
    if (selectedId) return;
    setSelectedId(optionId);
    const active = quizQuestions[quizIndex];
    if (active && optionId === active.item.id) {
      setCorrectCount((c) => c + 1);
    }
  }

  function nextQuizStep() {
    setSelectedId(null);
    setQuizIndex((idx) => idx + 1);
  }

  function resetProgress() {
    setStore({});
    saveStore({});
    setNow(Date.now());
    setFlipped(false);
    setCursorId(null);
  }

  const activeQuiz = quizQuestions[quizIndex];
  const quizFinished = mode === "quiz" && quizQuestions.length > 0 && quizIndex >= quizQuestions.length;

  return (
    <section className="vc-trainer" aria-labelledby="vc-trainer-title">
      <div className="vc-bar">
        <div>
          <h2 id="vc-trainer-title">تمرین رایگان و مرور فاصله‌دار (بدون نیاز به ثبت‌نام)</h2>
          <p className="vc-sub">
            پیشرفتت روی همین مرورگر ذخیره می‌شود؛ با هر پاسخ، الگوریتم زمان بازگشت لغت را تا روز کنکور تنظیم می‌کند.
          </p>
        </div>
        <div className="vc-modes" role="tablist" aria-label="حالت تمرین">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "flashcards"}
            className={`vc-tab ${mode === "flashcards" ? "vc-tab-active" : ""}`}
            onClick={() => setMode("flashcards")}
          >
            فلش‌کارت مرور فاصله‌دار
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "quiz"}
            className={`vc-tab ${mode === "quiz" ? "vc-tab-active" : ""}`}
            onClick={startQuiz}
          >
            آزمون سریع ۱۰تستی
          </button>
        </div>
      </div>

      <div className="vc-filters" role="group" aria-label="فیلتر دستهٔ واژگان">
        <button
          type="button"
          className={`vc-chip ${category === "all" ? "vc-chip-active" : ""}`}
          onClick={() => {
            setCategory("all");
            setFlipped(false);
            setCursorId(null);
          }}
        >
          همه ({toPersianDigits(KONKUR_ENGLISH_VOCAB.length)})
        </button>
        {(Object.keys(VOCAB_CATEGORIES) as VocabCategory[]).map((key) => {
          const count = KONKUR_ENGLISH_VOCAB.filter((i) => i.category === key).length;
          return (
            <button
              type="button"
              key={key}
              className={`vc-chip ${category === key ? "vc-chip-active" : ""}`}
              onClick={() => {
                setCategory(key);
                setFlipped(false);
                setCursorId(null);
              }}
            >
              {VOCAB_CATEGORIES[key].label} ({toPersianDigits(count)})
            </button>
          );
        })}
      </div>

      <div className="vc-stats">
        <span><b>{toPersianDigits(stats.due)}</b> لغت آمادهٔ مرور امروز</span>
        <span><b>{toPersianDigits(stats.mastered)}</b> از {toPersianDigits(stats.total)} تثبیت‌شده</span>
        <label className="vc-toggle">
          <input
            type="checkbox"
            checked={reverse}
            onChange={(e) => {
              setReverse(e.target.checked);
              setFlipped(false);
            }}
          />
          <span>حالت برعکس (فارسی به انگلیسی)</span>
        </label>
        {stats.seen > 0 && (
          <button type="button" className="vc-reset" onClick={resetProgress}>
            بازنشانی مرور
          </button>
        )}
      </div>

      {mode === "flashcards" && currentCard && (
        <div className="vc-card-stage">
          <div
            className={`vc-card ${flipped ? "vc-card-flipped" : ""}`}
            onClick={() => setFlipped((f) => !f)}
            onKeyDown={(e) => {
              if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                setFlipped((f) => !f);
              }
            }}
            role="button"
            tabIndex={0}
            aria-label="برگرداندن فلش‌کارت"
          >
            <div className="vc-card-meta">
              <span className="vc-badge">{currentCard.tier}</span>
              <span className="vc-cat">{VOCAB_CATEGORIES[currentCard.category].label}</span>
              <span className="vc-pos" dir="ltr">{currentCard.pos}</span>
            </div>
            {!flipped ? (
              <div className="vc-face">
                {reverse ? (
                  <>
                    <p className="vc-word-fa">{currentCard.persian}</p>
                    <small className="vc-hint">برای دیدن واژهٔ انگلیسی و مثال بزن روی کارت</small>
                  </>
                ) : (
                  <>
                    <p className="vc-word-en" dir="ltr">{currentCard.word}</p>
                    <small className="vc-hint">برای دیدن معنی فارسی، مترادف و مثال بزن روی کارت</small>
                  </>
                )}
              </div>
            ) : (
              <div className="vc-face vc-back">
                <p className="vc-word-en" dir="ltr">{currentCard.word}</p>
                <p className="vc-word-fa">{currentCard.persian}</p>
                <p className="vc-syn">
                  <strong>مترادف کنکوری:</strong> <span dir="ltr">{currentCard.synonym}</span>
                </p>
                <p className="vc-example" dir="ltr">{currentCard.example}</p>
              </div>
            )}
          </div>

          {flipped ? (
            <div className="vc-actions" aria-label="ثبت میزان یادآوری">
              <button type="button" className="vc-rate vc-rate-again" onClick={() => rateCard("again")}>
                یادم نبود <small>تکرار امروز</small>
              </button>
              <button type="button" className="vc-rate vc-rate-hard" onClick={() => rateCard("hard")}>
                سخت بود <small>۱ روز بعد</small>
              </button>
              <button type="button" className="vc-rate vc-rate-good" onClick={() => rateCard("good")}>
                یادم بود <small>۴ روز بعد</small>
              </button>
              <button type="button" className="vc-rate vc-rate-easy" onClick={() => rateCard("easy")}>
                کاملاً بلدم <small>۱۰ روز بعد</small>
              </button>
            </div>
          ) : (
            <div className="vc-actions">
              <button type="button" className="button button-primary" onClick={() => setFlipped(true)}>
                نمایش پاسخ و مثال
              </button>
            </div>
          )}
        </div>
      )}

      {mode === "quiz" && (
        <div className="vc-quiz">
          {quizFinished ? (
            <div className="vc-quiz-done">
              <h3>نتیجهٔ آزمون سریع واژگان</h3>
              <p>
                از <b>{toPersianDigits(quizQuestions.length)}</b> سؤال، به{" "}
                <b>{toPersianDigits(correctCount)}</b> سؤال درست پاسخ دادی (
                {toPersianDigits(Math.round((correctCount / quizQuestions.length) * 100))}٪).
              </p>
              <button type="button" className="button button-primary" onClick={startQuiz}>
                آزمون ۱۰تستی جدید
              </button>
            </div>
          ) : activeQuiz ? (
            <>
              <div className="vc-quiz-head">
                <span>سؤال {toPersianDigits(quizIndex + 1)} از {toPersianDigits(quizQuestions.length)}</span>
                <span>درست تا الان: {toPersianDigits(correctCount)}</span>
              </div>
              <p className="vc-quiz-prompt">
                معنی دقیق واژهٔ <strong dir="ltr">{activeQuiz.item.word}</strong> ({activeQuiz.item.pos}) در متون کنکور کامپیوتر کدام است؟
              </p>
              <p className="vc-example" dir="ltr">{activeQuiz.item.example}</p>
              <div className="vc-options">
                {activeQuiz.options.map((opt) => {
                  const isCorrect = opt.id === activeQuiz.item.id;
                  const isSelected = opt.id === selectedId;
                  const stateClass = selectedId
                    ? isCorrect
                      ? "vc-opt-correct"
                      : isSelected
                        ? "vc-opt-wrong"
                        : ""
                    : "";
                  return (
                    <button
                      type="button"
                      key={opt.id}
                      disabled={Boolean(selectedId)}
                      className={`vc-opt ${stateClass}`}
                      onClick={() => chooseOption(opt.id)}
                    >
                      {opt.persian}
                    </button>
                  );
                })}
              </div>
              {selectedId && (
                <div className="vc-quiz-foot">
                  <p>
                    <strong>مترادف:</strong> <span dir="ltr">{activeQuiz.item.synonym}</span>
                  </p>
                  <button type="button" className="button button-primary" onClick={nextQuizStep}>
                    {quizIndex + 1 < quizQuestions.length ? "سؤال بعدی ←" : "مشاهدهٔ نتیجه ←"}
                  </button>
                </div>
              )}
            </>
          ) : null}
        </div>
      )}
    </section>
  );
}
