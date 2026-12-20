"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  getSubjectCheatSheet,
  type QuickReviewTag,
} from "../content/subject-cheatsheets";
import { toPersianDigits } from "../lib/format";
import "./SubjectQuickReview.css";

const STORAGE_KEY = "kc_subject_review_v1";

type FilterKind = "all" | "pending" | QuickReviewTag;
type ReviewStore = Record<string, string[]>;

function readStore(): ReviewStore {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === "object" ? (parsed as ReviewStore) : {};
  } catch {
    return {};
  }
}

function writeStore(store: ReviewStore) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore private-mode or quota errors cleanly.
  }
}

const TAG_TONE: Record<QuickReviewTag, string> = {
  "فرمول کلیدی": "sqr-tag-formula",
  "قضیه و قاعده": "sqr-tag-rule",
  "اشتباه رایج": "sqr-tag-trap",
};

export function SubjectQuickReview({
  subjectSlug,
  subjectTitle,
  hasBank = false,
}: {
  subjectSlug: string;
  subjectTitle: string;
  hasBank?: boolean;
}) {
  const sheet = getSubjectCheatSheet(subjectSlug);
  const [masteredIds, setMasteredIds] = useState<string[]>([]);
  const [filter, setFilter] = useState<FilterKind>("all");

  useEffect(() => {
    const store = readStore();
    const saved = store[subjectSlug];
    if (Array.isArray(saved)) {
      setMasteredIds(saved.filter((item): item is string => typeof item === "string"));
    }
  }, [subjectSlug]);

  const cards = useMemo(() => sheet?.cards ?? [], [sheet]);
  const masteredSet = useMemo(() => new Set(masteredIds), [masteredIds]);

  const visibleCards = useMemo(() => {
    if (filter === "all") return cards;
    if (filter === "pending") return cards.filter((card) => !masteredSet.has(card.id));
    return cards.filter((card) => card.tag === filter);
  }, [cards, filter, masteredSet]);

  if (!sheet || cards.length === 0) return null;

  const masteredCount = cards.filter((card) => masteredSet.has(card.id)).length;
  const pct = Math.round((masteredCount / cards.length) * 100);

  function toggleCard(cardId: string) {
    setMasteredIds((prev) => {
      const next = prev.includes(cardId) ? prev.filter((id) => id !== cardId) : [...prev, cardId];
      const store = readStore();
      store[subjectSlug] = next;
      writeStore(store);
      return next;
    });
  }

  function resetSubject() {
    setMasteredIds([]);
    const store = readStore();
    delete store[subjectSlug];
    writeStore(store);
    setFilter("all");
  }

  const filterButtons: { id: FilterKind; label: string }[] = [
    { id: "all", label: `همه (${toPersianDigits(cards.length)})` },
    { id: "pending", label: `نیازمند مرور (${toPersianDigits(cards.length - masteredCount)})` },
    { id: "فرمول کلیدی", label: "فرمول‌ها" },
    { id: "قضیه و قاعده", label: "قضایا" },
    { id: "اشتباه رایج", label: "اشتباهات رایج" },
  ];

  return (
    <section id="quick-review" className="rd-block sqr-section" aria-labelledby="quick-review-title">
      <div className="rd-block-head sqr-head">
        <div>
          <span className="eyebrow">مرور سریع و جمع‌بندی ۱۴۰۶</span>
          <h2 id="quick-review-title">فرمول‌ها، قضایا و اشتباهات رایج {subjectTitle}</h2>
          <p className="sqr-summary">{sheet.summary}</p>
        </div>
        <div className="sqr-progress" aria-live="polite">
          <div className="sqr-progress-top">
            <strong>
              {toPersianDigits(masteredCount)} از {toPersianDigits(cards.length)} نکته تثبیت‌شده
            </strong>
            <span>{toPersianDigits(pct)}٪</span>
          </div>
          <div className="sqr-bar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: `${pct}%` }} />
          </div>
          <small>ذخیرهٔ خودکار روی همین مرورگر، رایگان و بدون نیاز به ثبت‌نام</small>
        </div>
      </div>

      {subjectSlug === "english" && (
        <div className="sqr-english-banner">
          <div>
            <strong>بانک رایگان ۱۲۰ واژهٔ پرتکرار زبان + فلش‌کارت مرور فاصله‌دار</strong>
            <p>واژگان آکادمیک، اصطلاحات تخصصی علوم کامپیوتر و ربط‌دهنده‌های کلوزتست را با فلش‌کارت دوطرفه و آزمون ۴گزینه‌ای تمرین کن.</p>
          </div>
          <Link className="sqr-banner-btn" href="/english-vocab">
            شروع فلش‌کارت زبان ←
          </Link>
        </div>
      )}

      <div className="sqr-toolbar">
        <div className="sqr-filters" role="group" aria-label="فیلتر کارت‌های مرور سریع">
          {filterButtons.map((btn) => (
            <button
              key={btn.id}
              type="button"
              className={`sqr-chip${filter === btn.id ? " sqr-chip-active" : ""}`}
              aria-pressed={filter === btn.id}
              onClick={() => setFilter(btn.id)}
            >
              {btn.label}
            </button>
          ))}
        </div>
        {masteredCount > 0 && (
          <button type="button" className="sqr-reset" onClick={resetSubject}>
            شروع دوبارهٔ مرور
          </button>
        )}
      </div>

      {visibleCards.length === 0 ? (
        <div className="sqr-empty">
          <p>در این فیلتر کارتی باقی نمانده است؛ همهٔ نکته‌های این بخش را تثبیت کرده‌ای!</p>
          <button type="button" className="sqr-chip" onClick={() => setFilter("all")}>
            نمایش همهٔ نکته‌ها
          </button>
        </div>
      ) : (
        <div className="sqr-grid">
          {visibleCards.map((card, index) => {
            const done = masteredSet.has(card.id);
            return (
              <article key={card.id} className={`sqr-card${done ? " sqr-card-done" : ""}`}>
                <header className="sqr-card-head">
                  <div className="sqr-meta">
                    <span className="sqr-num">{toPersianDigits(index + 1)}</span>
                    <span className="sqr-chapter">{card.chapter}</span>
                  </div>
                  <span className={`sqr-tag ${TAG_TONE[card.tag]}`}>{card.tag}</span>
                </header>

                <h3>{card.title}</h3>

                <div className="sqr-rule">
                  <strong>فرمول / قاعدهٔ کنکوری:</strong>
                  <p>{card.formulaOrRule}</p>
                </div>

                <div className="sqr-trap">
                  <strong>اشتباه رایج در تست:</strong>
                  <p>{card.examTrap}</p>
                </div>

                <footer className="sqr-card-foot">
                  <button
                    type="button"
                    className={`sqr-toggle${done ? " sqr-toggle-done" : ""}`}
                    aria-pressed={done}
                    onClick={() => toggleCard(card.id)}
                  >
                    {done ? "✓ تسلط دارم (ثبت شد)" : "علامت زدن: تسلط دارم"}
                  </button>
                </footer>
              </article>
            );
          })}
        </div>
      )}

      {hasBank && (
        <div className="sqr-footer-cta">
          <span>بلافاصله بعد از مرور این نکته‌ها، تست‌های کنکور واقعی این درس را بزن:</span>
          <Link href={`/questions/subjects/${subjectSlug}`}>
            رفتن به بانک تست {subjectTitle} ←
          </Link>
        </div>
      )}
    </section>
  );
}
