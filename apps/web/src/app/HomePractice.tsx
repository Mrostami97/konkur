"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { Glyph } from "../components/SubjectIcon";
import { toPersianDigits as fa } from "../lib/format";
import type { PracticeCard } from "./home-practice";

const sets: Record<string, string> = { "1277": "کامپیوتر", "1276": "فناوری اطلاعات", "1209": "علوم کامپیوتر" };

/** A small, ungraded practice set. Daily progress is reserved for /daily. */
export function HomePractice({ cards }: { cards: PracticeCard[] }) {
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<Record<number, number>>({});
  const question = useRef<HTMLParagraphElement>(null);
  const card = cards[index];
  if (!card) return null;
  const choice = picked[index];
  const answered = Boolean(choice);
  const correct = choice === card.answer;
  const last = index === cards.length - 1;

  function change(target: number) {
    setIndex(target);
    requestAnimationFrame(() => question.current?.focus({ preventScroll: true }));
  }

  return (
    <section className="hp" aria-label="تمرین کوتاه هوش مصنوعی">
      <div className="hp-sheet">
        <header className="hp-head">
          <div className="hp-subject">
            <span className="hp-mark"><Glyph name="neural" /></span>
            <div>
              <h2>هوش مصنوعی</h2>
              <span>ارشد {sets[card.examCode]} {fa(card.year)} · سؤال {fa(card.number)}</span>
            </div>
          </div>
          <div className="hp-position">
            <span>تست {fa(index + 1)} از {fa(cards.length)}</span>
            <div aria-hidden="true">{cards.map((item, i) => (
              <i key={i} data-step={picked[i] ? (picked[i] === item.answer ? "correct" : "incorrect") : i === index ? "active" : undefined} />
            ))}</div>
          </div>
        </header>
        <div className="hp-question" key={index}>
          <p ref={question} id="hp-stem" tabIndex={-1}>{card.stem}</p>
          <div role="group" aria-labelledby="hp-stem" className="hp-options">
            {card.options.map((text, i) => {
              const n = i + 1;
              const state = answered ? n === card.answer ? "correct" : n === choice ? "incorrect" : "idle" : undefined;
              return (
                <button type="button" key={n} data-state={state} aria-pressed={choice === n} aria-disabled={answered}
                  onClick={() => { if (!answered) setPicked({ ...picked, [index]: n }); }}>
                  <span>{fa(n)}</span>
                  <b>{text}</b>
                  {state === "correct" ? <Glyph name="checkCircle" /> : state === "incorrect" ? <Glyph name="closeCircle" /> : null}
                </button>
              );
            })}
          </div>
          <div className="hp-foot">
            <div role="status" data-correct={answered ? correct : undefined}>
              {answered
                ? <><Glyph name={correct ? "checkCircle" : "hint"} />{correct ? "درست زدی!" : `پاسخ درست، گزینهٔ ${fa(card.answer)}`}</>
                : <><Glyph name="hint" />یک گزینه را انتخاب کن</>}
            </div>
            {last ? (
              <Link href="/daily" prefetch={false}>تست امروز <Glyph name="arrowLeft" /></Link>
            ) : (
              <button type="button" onClick={() => change(index + 1)}>تست بعدی <Glyph name="arrowLeft" /></button>
            )}
          </div>
          {answered && (
            <details className="hp-solution">
              <summary>راه‌حل تشریحی</summary>
              <p>{card.solution}</p>
              <Link href="/questions?subject=artificial-intelligence&sample=1">تمرین بیشتر هوش مصنوعی ←</Link>
            </details>
          )}
          {index > 0 && <button className="hp-back" type="button" onClick={() => change(index - 1)}>بازگشت به تست قبلی</button>}
        </div>
      </div>
    </section>
  );
}
