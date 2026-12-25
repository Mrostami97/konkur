"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Glyph, SUBJECT_TONE, SubjectGlyph } from "../../../components/SubjectIcon";
import { apiFetch } from "../../../lib/api";
import { toPersianDigits } from "../../../lib/format";
import { BankTrialNote, paidSubjectsOf, useBankTrial } from "../BankTrial";

interface Subject { code: string; title: string; chapters: number }
export interface BankCounts { subjects: Record<string, number>; solved?: Record<string, number> }
type Summary = Record<string, { seen: number; right: number }>;

const fa = (n: number) => toPersianDigits(n);
const share = (part: number, whole: number) => (whole ? Math.min(100, Math.round((part / whole) * 100)) : 0);

/**
 * The bank by subject: what the whole bank holds, then one tile per subject
 * with its chapters, questions and worked solutions, and -- for a signed-in
 * student -- how far they have got in it. A subject with no questions yet is
 * a quiet line at the end, not an empty tile among the full ones.
 */
export function SubjectsIndex({
  catalog,
  initialCounts,
  children,
}: {
  catalog: Subject[];
  initialCounts: BankCounts | null;
  children?: React.ReactNode;
}) {
  const [counts, setCounts] = useState<BankCounts | null>(initialCounts);
  const [summary, setSummary] = useState<Summary | null>(null);
  const trial = useBankTrial();

  useEffect(() => {
    if (!initialCounts) apiFetch<BankCounts>("/questions/counts").then(setCounts).catch(() => setCounts(null));
    apiFetch<Summary>("/questions/progress-summary").then(setSummary).catch(() => setSummary(null));
  }, [initialCounts]);

  const totals = counts?.subjects ?? null;
  const withQuestions = totals ? catalog.filter((subject) => totals[subject.code]) : catalog;
  const waiting = totals ? catalog.filter((subject) => !totals[subject.code]) : [];
  const allQuestions = totals ? catalog.reduce((sum, s) => sum + (totals[s.code] ?? 0), 0) : 0;
  const allSolved = counts?.solved ? catalog.reduce((sum, s) => sum + (counts.solved![s.code] ?? 0), 0) : 0;
  const mySeen = summary ? catalog.reduce((sum, s) => sum + (summary[s.code]?.seen ?? 0), 0) : 0;
  const myRight = summary ? catalog.reduce((sum, s) => sum + (summary[s.code]?.right ?? 0), 0) : 0;
  const paidSet = new Set(paidSubjectsOf(trial));

  return (
    <main className="qb">
      <header className="qb-top">
        <div className="qb-wrap qb-top-grid">
          <div className="qb-top-copy">
            <p className="qb-kicker"><Link href="/">خانه</Link> › بانک سؤال فصل‌به‌فصل</p>
            <h1>بانک تست و سوالات کنکور ارشد و دکتری کامپیوتر ۱۴۰۶</h1>
            <p>
              تست‌های کنکور ارشد و دکتری کامپیوتر، به ترتیب فصل‌های سرفصل ۱۴۰۶. هر درس را باز کن تا ببینی هر فصل چند تست دارد و در
              کنکورهای اخیر چقدر آمده؛ بعد همان فصل را تمرین کن یا از آن آزمون بده.
            </p>
            <div className="qb-top-actions">
              <Link className="ds-btn ds-btn-primary" href="/questions?sample=1"><Glyph name="bolt" />شروع با تست‌های رایگان</Link>
              <Link className="ds-btn ds-btn-secondary" href="/questions/authored"><Glyph name="book" />تست‌های تألیفی نزدیک به کنکور</Link>
              <Link className="ds-btn ds-btn-secondary" href="/questions/build"><Glyph name="target" />ساختن آزمون شخصی</Link>
            </div>
          </div>
          {allQuestions > 0 && (
            <dl className="qb-board" aria-label="بانک در یک نگاه">
              <div>
                <dt>تست کنکور ارشد و دکتری</dt>
                <dd className="tnum">{fa(allQuestions)}</dd>
              </div>
              {allSolved > 0 && (
                <div>
                  <dt>با پاسخ تشریحی</dt>
                  <dd className="tnum">
                    {fa(allSolved)}
                    <span className="qb-ring" style={{ ["--p" as string]: share(allSolved, allQuestions) }} aria-hidden="true">
                      <b>{fa(share(allSolved, allQuestions))}٪</b>
                    </span>
                  </dd>
                </div>
              )}
              <div>
                <dt>{mySeen > 0 ? "تستی که تا حالا زده‌ای" : "درس، با فصل‌بندی ۱۴۰۶"}</dt>
                <dd className="tnum">
                  {mySeen > 0 ? fa(mySeen) : fa(withQuestions.length)}
                  {mySeen > 0 && <small>{fa(myRight)} درست</small>}
                </dd>
              </div>
            </dl>
          )}
        </div>
      </header>

      <div className="qb-wrap sb-index">
        <BankTrialNote trial={trial} totalSubjects={withQuestions.length} />
        <div className="sb-grid">
          {withQuestions.map((subject) => {
            const count = totals?.[subject.code] ?? 0;
            const solved = counts?.solved?.[subject.code] ?? 0;
            const mine = summary?.[subject.code];
            const isPaid = paidSet.has(subject.code);
            return (
              <Link key={subject.code} href={`/questions/subjects/${subject.code}`} className="sb-tile" data-tone={SUBJECT_TONE[subject.code] ?? "teal"}>
                <span className="sb-tile-top">
                  <span className="sb-tile-icon" aria-hidden="true"><SubjectGlyph slug={subject.code} /></span>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "0.45rem", flexWrap: "wrap", justifyContent: "flex-end" }}>
                    {isPaid && (
                      <span className="sb-paid-pill">
                        <Glyph name="checkCircle" />
                        بانک فعال
                      </span>
                    )}
                    {count > 0 && <span className="sb-tile-count tnum"><b>{fa(count)}</b> تست</span>}
                  </span>
                </span>
                <strong>{subject.title}</strong>
                <span className="sb-tile-meta tnum">
                  {fa(subject.chapters)} فصل
                  {count > 0 && solved > 0 && <> · {fa(solved)} با پاسخ تشریحی</>}
                </span>
                {mine && count > 0 ? (
                  <span className="sb-tile-progress" aria-label={`پیشرفت تو: ${mine.seen} از ${count} تست، ${mine.right} درست`}>
                    <span className="sb-bar">
                      <span style={{ width: `${Math.min(100, (mine.right / count) * 100)}%` }} data-kind="right" />
                      <span style={{ width: `${Math.min(100, ((mine.seen - mine.right) / count) * 100)}%` }} data-kind="seen" />
                    </span>
                    <small className="tnum">{fa(mine.seen)} دیده · {fa(mine.right)} درست</small>
                  </span>
                ) : (
                  count > 0 && solved > 0 && (
                    <span className="sb-tile-meter" aria-hidden="true"><span style={{ width: `${share(solved, count)}%` }} /></span>
                  )
                )}
                <span className="sb-tile-go">فصل‌ها و تست‌ها ←</span>
              </Link>
            );
          })}
        </div>

        {waiting.length > 0 && (
          <p className="sb-waiting">
            <span>تست‌های این درس‌ها در راه است:</span>
            {waiting.map((subject) => (
              <Link key={subject.code} href={`/questions/subjects/${subject.code}`}>{subject.title}</Link>
            ))}
          </p>
        )}

        <section className="sb-ways" aria-label="سه راه تمرین">
          <Link href="/questions" className="sb-way">
            <span className="sb-way-icon"><Glyph name="list" /></span>
            <strong>تست‌به‌تست</strong>
            <small>بانک را با فیلتر درس، سال و مبحث ورق بزن و جواب هر تست را همان‌جا ببین.</small>
          </Link>
          <Link href="/questions/build" className="sb-way">
            <span className="sb-way-icon"><Glyph name="target" /></span>
            <strong>آزمون شخصی</strong>
            <small>از هر درس و فصلی که خوانده‌ای یک آزمون زمان‌دار بساز.</small>
          </Link>
          <Link href="/exams" className="sb-way">
            <span className="sb-way-icon"><Glyph name="trophy" /></span>
            <strong>شبیه‌ساز کنکور</strong>
            <small>دفترچهٔ کامل یک سال، با زمان استاندارد و کارنامهٔ کنکوری.</small>
          </Link>
        </section>
        {children}
      </div>
    </main>
  );
}
