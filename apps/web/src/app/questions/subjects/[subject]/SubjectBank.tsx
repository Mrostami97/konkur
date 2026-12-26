"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiFetch } from "../../../../lib/api";
import { toPersianDigits } from "../../../../lib/format";
import type { SyllabusChapter } from "../../../../lib/syllabus";
import { startPractice } from "../../start-practice";
import type { ReadingLink } from "../../../../content/article-topics";
import { Glyph, SUBJECT_TONE, SubjectGlyph } from "../../../../components/SubjectIcon";
import { BankTrialNote, useBankTrial } from "../../BankTrial";

/** GET /questions/chapter-stats: per syllabus topic, questions, worked solutions and questions per exam year. */
export interface ChapterStats {
  years: number[];
  /** The latest konkur in the whole bank, so "recent" means the same years on every subject. */
  latestYear?: number | null;
  topics: Record<string, { n: number; solved: number; byYear: Record<string, number> }>;
}
type Progress = Record<string, { seen: number; right: number }>;

/** How many questions a chapter practice or exam draws. */
const PRACTICE_COUNT = 10;
const EXAM_COUNT = 20;
/** Minimum questions before a syllabus topic has an indexed /topics/<code> hub page. */
const MIN_TOPIC_HUB_QUESTIONS = 10;
/** "Recent" means the latest exam years in the bank. */
const RECENT_YEARS = 5;

const fa = (n: number) => toPersianDigits(n);
const percent = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0);

/**
 * One subject's bank, chapter by chapter in the 1406 syllabus order: each
 * chapter with its number of past tests, its share of the subject, how often it
 * came in the latest exams, how many tests have a worked solution, the
 * signed-in student's progress, its topics, and three ways in: read its tests,
 * practise with the key after each, or sit a timed exam of its own. Chapters
 * dropped from the 1406 syllabus come last, marked as such.
 */
export function SubjectBank({
  code,
  title,
  chapters,
  initialStats,
  reading = {},
  solutions = [],
  faq = [],
  budget,
}: {
  code: string;
  title: string;
  chapters: SyllabusChapter[];
  initialStats: ChapterStats | null;
  /** Per chapter code, the articles that teach its topics. */
  reading?: Record<string, ReadingLink[]>;
  /** The subject's year-by-year solution articles. */
  solutions?: ReadingLink[];
  /** Questions about this bank, answered on the server from the same counts (also sent as FAQPage data). */
  faq?: { question: string; answer: string }[];
  /** The question-budget article of the subject, when it has one. */
  budget?: { href: string; title: string };
}) {
  const router = useRouter();
  const [stats, setStats] = useState<ChapterStats | null>(initialStats);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState<{ chapter: string; text: string } | null>(null);
  const trial = useBankTrial();

  useEffect(() => {
    if (!initialStats) apiFetch<ChapterStats>(`/questions/chapter-stats?subjectCode=${encodeURIComponent(code)}`).then(setStats).catch(() => setStats(null));
    apiFetch<Progress>(`/questions/progress?subjectCode=${encodeURIComponent(code)}`).then(setProgress).catch(() => setProgress(null));
  }, [code, initialStats]);

  // The latest five konkurs (e.g. 1401–1405). A subject whose reviewed questions stop earlier has no
  // recent window, and its frequencies are counted over every year in the bank, labelled so.
  const latest = stats ? stats.latestYear ?? Math.max(0, ...stats.years) : 0;
  const window = latest ? Array.from({ length: RECENT_YEARS }, (_, i) => latest - RECENT_YEARS + 1 + i) : [];
  const hasRecent = Boolean(stats && window.some((y) => Object.values(stats.topics).some((t) => t.byYear[y])));
  const recentYears = hasRecent ? window : [];
  const topic = (topicCode: string) => stats?.topics[topicCode];
  const sumOf = (codes: string[], pick: (t: ChapterStats["topics"][string]) => number) =>
    codes.reduce((sum, c) => sum + (topic(c) ? pick(topic(c)!) : 0), 0);
  const recentOf = (t: ChapterStats["topics"][string]) => recentYears.reduce((sum, y) => sum + (t.byYear[y] ?? 0), 0);
  /** How often a topic comes: in the latest konkurs, or over all years when the subject has none of those. */
  const freqOf = (t: ChapterStats["topics"][string]) => (hasRecent ? recentOf(t) : t.n);
  const freqLabel = hasRecent ? `${fa(RECENT_YEARS)} کنکور اخیر` : "همهٔ سال‌های بانک";

  const ordered = [...chapters.filter((c) => !c.offSyllabus), ...chapters.filter((c) => c.offSyllabus)];
  const rows = ordered.map((chapter) => {
    const codes = chapter.topics.map((t) => t.code);
    return {
      chapter,
      codes,
      total: sumOf(codes, (t) => t.n),
      solved: sumOf(codes, (t) => t.solved),
      recent: sumOf(codes, recentOf),
      freq: sumOf(codes, freqOf),
      perYear: recentYears.map((y) => sumOf(codes, (t) => t.byYear[y] ?? 0)),
      seen: progress ? codes.reduce((s, c) => s + (progress[c]?.seen ?? 0), 0) : 0,
      right: progress ? codes.reduce((s, c) => s + (progress[c]?.right ?? 0), 0) : 0,
    };
  });
  const subjectTotal = rows.reduce((s, r) => s + r.total, 0);
  const subjectSolved = rows.reduce((s, r) => s + r.solved, 0);
  const subjectRecent = rows.reduce((s, r) => s + r.recent, 0);
  const maxPerYear = Math.max(1, ...rows.flatMap((r) => r.perYear));
  // The chapters that carried the most tests in the latest exams (1406 syllabus only).
  const frequent = rows
    .filter((r) => !r.chapter.offSyllabus && r.freq > 0)
    .sort((a, b) => b.freq - a.freq)
    .slice(0, 3);
  const frequentCodes = new Set(frequent.map((r) => r.chapter.code));
  const hotTopics = ordered
    .filter((c) => !c.offSyllabus)
    .flatMap((c) =>
      c.topics.map((t) => {
        const hit = topic(t.code);
        return { ...t, chapter: c.title, total: hit?.n ?? 0, recent: hit ? freqOf(hit) : 0 };
      }),
    )
    .filter((t) => t.recent > 0)
    .sort((a, b) => b.recent - a.recent)
    .slice(0, 6);
  const suggestion = suggest(rows, progress);
  const here = `/questions/subjects/${code}`;

  async function start(chapter: SyllabusChapter, mode: "feedback" | "exam", topicCodes: string[], total: number) {
    setBusy(`${chapter.code}:${mode}`);
    setMessage(null);
    const count = Math.min(mode === "exam" ? EXAM_COUNT : PRACTICE_COUNT, Math.max(1, total));
    const result = await startPractice({ subjectCode: code, topicCodes, count }, mode, `آزمون فصل ${chapter.title}`, here);
    setBusy(null);
    if ("href" in result) router.push(result.href);
    else setMessage({ chapter: chapter.code, text: result.message });
  }

  return (
    <main className="qb">
      <header className="qb-top" data-tone={SUBJECT_TONE[code] ?? "teal"}>
        <div className="qb-wrap qb-top-grid">
          <div className="qb-top-copy">
            <p className="qb-kicker">
              <Link href="/">خانه</Link> › <Link href="/questions/subjects">بانک سؤال فصل‌به‌فصل</Link>
            </p>
            <div className="qb-top-title">
              <span className="qb-top-icon" aria-hidden="true"><SubjectGlyph slug={code} /></span>
              <h1>بانک سؤال {title}</h1>
            </div>
            <p>
              تست‌های کنکور ارشد و دکتری {title} به ترتیب فصل‌های سرفصل ۱۴۰۶. هر فصل را که خواندی، تست‌هایش را تمرین کن یا از همان فصل آزمون بده.
            </p>
            {stats && subjectTotal > 0 && (
              <div className="qb-top-actions">
                <Link className="ds-btn ds-btn-primary" href={`/questions?subject=${encodeURIComponent(code)}`}><Glyph name="list" />همهٔ تست‌های این درس</Link>
                <Link className="ds-btn ds-btn-secondary" href={`/questions/build?subject=${encodeURIComponent(code)}`}><Glyph name="target" />آزمون از چند فصل</Link>
              </div>
            )}
          </div>
          {stats && subjectTotal > 0 && (
            <dl className="qb-board" aria-label="خلاصهٔ بانک این درس">
              <div>
                <dt>تست کنکور</dt>
                <dd className="tnum">{fa(subjectTotal)}</dd>
              </div>
              <div>
                <dt>با پاسخ تشریحی</dt>
                <dd className="tnum">
                  {fa(subjectSolved)}
                  <span className="qb-ring" style={{ ["--p" as string]: percent(subjectSolved, subjectTotal) }} aria-hidden="true">
                    <b>{fa(percent(subjectSolved, subjectTotal))}٪</b>
                  </span>
                </dd>
              </div>
              {recentYears.length > 0 ? (
                <div>
                  <dt>تست در {fa(recentYears.length)} سال اخیر ({fa(recentYears[0])}–{fa(recentYears[recentYears.length - 1])})</dt>
                  <dd className="tnum">{fa(subjectRecent)}</dd>
                </div>
              ) : stats.years.length > 0 ? (
                <div>
                  <dt>سال کنکور، از {fa(stats.years[0])}</dt>
                  <dd className="tnum">{fa(stats.years.length)}</dd>
                </div>
              ) : null}
            </dl>
          )}
        </div>
      </header>

      <div className="qb-wrap sb-layout">
        <div className="sb-chapters">
        <BankTrialNote trial={trial} subjectCode={code} subjectTitle={title} next={`/questions/subjects/${code}`} />
        {suggestion && (
          <p className="sb-suggest">
            <span>پیشنهاد برای ادامه:</span> <a href={`#${suggestion.row.chapter.code}`}>{suggestion.row.chapter.title}</a>؛ {suggestion.why}
          </p>
        )}

        {stats && subjectTotal === 0 && (
          <p className="sb-note">
            تست‌های این درس هنوز به فصل‌ها و مبحث‌های سرفصل ۱۴۰۶ نسبت داده نشده‌اند؛ تا آن زمان می‌توانی{" "}
            <Link href={`/questions?subject=${encodeURIComponent(code)}`}>همهٔ تست‌های این درس را در بانک ببینی</Link>.
          </p>
        )}

        {rows.map((row, index) => {
          const { chapter, codes, total, solved, recent, perYear, seen, right } = row;
          const expanded = open === chapter.code;
          return (
            <section
              className="sb-chapter"
              id={chapter.code}
              key={chapter.code}
              data-off={chapter.offSyllabus || undefined}
              data-empty={stats !== null && total === 0 ? true : undefined}
            >
              <div className="sb-chapter-head">
                <span className="sb-n tnum" aria-hidden="true">{chapter.offSyllabus ? "–" : fa(index + 1)}</span>
                <div className="sb-chapter-title">
                  <h2>{chapter.title}</h2>
                  <p className="tnum">
                    {stats ? (total ? `${fa(total)} تست · ${fa(percent(total, subjectTotal))}٪ از تست‌های درس` : "هنوز تستی در این فصل نیامده") : " "}
                    {frequentCodes.has(chapter.code) && <span className="qv-tag">پرتکرار</span>}
                    {chapter.offSyllabus && <span className="qv-tag qv-tag-muted">خارج از سرفصل ۱۴۰۶</span>}
                  </p>
                </div>
                <button type="button" className="sb-toggle" aria-expanded={expanded} onClick={() => setOpen(expanded ? null : chapter.code)}>
                  {expanded ? "بستن مبحث‌ها" : `${fa(chapter.topics.length)} مبحث`}
                </button>
              </div>

              {total > 0 && (
                <div className="sb-facts">
                  {recentYears.length > 0 && (
                    <div className="sb-years" aria-label={`تعداد تست این فصل در ${recentYears.length} سال اخیر`}>
                      {recentYears.map((year, i) => (
                        <span key={year} className="sb-year" title={`${fa(year)}: ${fa(perYear[i])} تست`}>
                          <span className="sb-year-bar" style={{ height: `${Math.max(perYear[i] ? 12 : 0, (perYear[i] / maxPerYear) * 100)}%` }} />
                          <small className="tnum">{toPersianDigits(String(year).slice(-2))}</small>
                        </span>
                      ))}
                    </div>
                  )}
                  <ul className="sb-fact-list">
                    {recentYears.length > 0 && <li className="tnum">{recent ? `${fa(recent)} تست در ${fa(recentYears.length)} سال اخیر` : `در ${fa(recentYears.length)} سال اخیر تستی نداشته`}</li>}
                    <li className="tnum">{solved ? `${fa(solved)} تست با پاسخ تشریحی` : "پاسخ تشریحی در راه است"}</li>
                  </ul>
                </div>
              )}

              {reading[chapter.code] && (
                <div className="sb-reading">
                  <span>پیش از تست‌ها بخوان:</span>
                  {reading[chapter.code].map((link) => (
                    <Link key={link.slug} href={`/articles/${link.slug}`} data-kind={link.kind}>
                      {link.title}
                    </Link>
                  ))}
                </div>
              )}

              {progress && total > 0 && (
                <div className="sb-progress" aria-label={`پیشرفت تو در این فصل: ${seen} از ${total} تست دیده، ${right} درست`}>
                  <div className="sb-bar">
                    <span style={{ width: `${Math.min(100, (right / total) * 100)}%` }} data-kind="right" />
                    <span style={{ width: `${Math.min(100, ((seen - right) / total) * 100)}%` }} data-kind="seen" />
                  </div>
                  <small className="tnum">
                    {seen ? `${fa(seen)} از ${fa(total)} دیده‌ای، ${fa(right)} تا را بار آخر درست زدی` : "هنوز از این فصل تستی نزده‌ای"}
                  </small>
                </div>
              )}

              {expanded && (
                <ul className="sb-topics">
                  {chapter.topics.map((t) => {
                    const s = topic(t.code);
                    const recentTopic = s ? recentOf(s) : 0;
                    const hasHub = !chapter.offSyllabus && (s?.n ?? 0) >= MIN_TOPIC_HUB_QUESTIONS;
                    const practiceUrl = `/questions?subject=${encodeURIComponent(code)}&topic=${encodeURIComponent(t.code)}`;
                    return (
                      <li key={t.code}>
                        <Link href={hasHub ? `/topics/${encodeURIComponent(t.code)}` : practiceUrl}>{t.title}</Link>
                        <small className="tnum">
                          {fa(s?.n ?? 0)} تست
                          {recentTopic ? ` · ${fa(recentTopic)} اخیر` : ""}
                          {progress?.[t.code]?.seen ? ` · ${fa(progress[t.code].seen)} دیده` : ""}
                          {hasHub && (
                            <>
                              {" · "}
                              <Link href={practiceUrl}>تمرین</Link>
                            </>
                          )}
                        </small>
                      </li>
                    );
                  })}
                </ul>
              )}

              {total > 0 && (
                <div className="sb-actions">
                  <Link className="ds-btn ds-btn-secondary ds-btn-sm" href={`/questions?subject=${encodeURIComponent(code)}&chapter=${encodeURIComponent(chapter.code)}`}>
                    تست‌های این فصل
                  </Link>
                  <button type="button" className="ds-btn ds-btn-primary ds-btn-sm" disabled={busy !== null} onClick={() => void start(chapter, "feedback", codes, total)}>
                    {busy === `${chapter.code}:feedback` ? "در حال آماده‌سازی…" : "تمرین تست‌به‌تست"}
                  </button>
                  <button type="button" className="ds-btn ds-btn-ghost ds-btn-sm" disabled={busy !== null} onClick={() => void start(chapter, "exam", codes, total)}>
                    {busy === `${chapter.code}:exam` ? "در حال ساختن…" : "آزمون زمان‌دار"}
                  </button>
                </div>
              )}
              {message?.chapter === chapter.code && <p className="xb-message" role="alert">{message.text}</p>}
            </section>
          );
        })}

        {faq.length > 0 && (
          <section className="sb-faq" aria-labelledby="sb-faq-title">
            <h2 id="sb-faq-title">پرسش‌های پرتکرار</h2>
            {faq.map((item) => (
              <details key={item.question}>
                <summary><h3>{item.question}</h3></summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </section>
        )}

        </div>

        <aside className="sb-side" aria-label="راهنمای این درس">
        {frequent.length > 0 && (
          <section className="sb-hot" aria-labelledby="sb-hot-title">
            <h2 id="sb-hot-title">پرتکرارترین‌ها در {freqLabel}</h2>
            <div className="sb-hot-row">
              {frequent.map((row) => (
                <a key={row.chapter.code} href={`#${row.chapter.code}`} className="sb-chip">
                  {row.chapter.title}
                  <small className="tnum">{fa(row.freq)} تست</small>
                </a>
              ))}
            </div>
            {hotTopics.length > 0 && (
              <ul className="sb-hot-topics">
                {hotTopics.map((t) => {
                  const href =
                    t.total >= MIN_TOPIC_HUB_QUESTIONS
                      ? `/topics/${encodeURIComponent(t.code)}`
                      : `/questions?subject=${encodeURIComponent(code)}&topic=${encodeURIComponent(t.code)}`;
                  return (
                    <li key={t.code}>
                      <Link href={href}>{t.title}</Link>
                      <small className="tnum">{fa(t.recent)} تست{hasRecent ? " اخیر" : ""} · {t.chapter}</small>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        )}
        <nav className="sb-more" aria-label="ادامهٔ مطالعهٔ این درس">
          <Link href="/">مرجع جامع کنکور ارشد کامپیوتر ۱۴۰۶ (دروس ۱-۲-۴ و ابزارها) ←</Link>
          <Link href="/topics">نقشهٔ یک‌صفحه‌ای ۱۳۷ مبحث پرتکرار کنکور ۱۴۰۶ ←</Link>
          <Link href="/guides/master-computer-engineering-subjects-1406">دروس و ضرایب کنکور ارشد کامپیوتر ۱۴۰۶ (کد ۱۲۷۷) ←</Link>
          <Link href="/articles/master-computer-references-1406">بهترین منابع کنکور ارشد کامپیوتر ۱۴۰۶ (کتاب و جزوه) ←</Link>
          <Link href={`/subjects/${code}`}>درس‌نامه، منابع و تست‌های نمونهٔ رایگان {title} ←</Link>
          {budget && <Link href={budget.href}>{budget.title} ←</Link>}
          {code === "english" && (
            <>
              <Link href="/english-vocab">بانک ۱۲۰ واژهٔ پرتکرار زبان + فلش‌کارت رایگان ←</Link>
              <Link href="/guides/master-computer-english-reading-and-cloze-strategy-1406">روش زدن درک مطلب و کلوزتست زبان ۱۴۰۶ ←</Link>
              <Link href="/articles/konkur-1405-english-solutions">پاسخ تشریحی سؤالات زبان کنکور ارشد ۱۴۰۵ ←</Link>
            </>
          )}
          {code === "data-structures-algorithms" && (
            <>
              <Link href="/guides/trees-heaps-hashing-and-recurrences-konkur-guide">جمع‌بندی درخت، هیپ، هش و روابط بازگشتی ←</Link>
              <Link href="/guides/dynamic-programming-and-dijkstra-konkur-guide">جمع‌بندی برنامه‌ریزی پویا (DP) و الگوریتم دایکسترا ←</Link>
              <Link href="/articles/data-structures-practice-linked-lists-hashing">تمرین حل‌شدهٔ لیست پیوندی و درهم‌سازی (هش) ←</Link>
              <Link href="/articles/algorithm-practice-sorting-and-order-statistics">تمرین‌های تشریحی مرتب‌سازی و آماره‌های ترتیبی ←</Link>
              <Link href="/guides/clrs-algorithms-and-data-structures-konkur-roadmap">راهنمای فصل‌به‌فصل کتاب CLRS برای کنکور ۱۴۰۶ ←</Link>
            </>
          )}
          {code === "artificial-intelligence" && (
            <>
              <Link href="/guides/ai-search-csp-games-bayesian-ml-konkur-guide-1406">جمع‌بندی هوش مصنوعی (A*، آلفابتا، CSP، بیز و ML) ←</Link>
              <Link href="/articles/informed-search-konkur-tests">تست جست‌وجوی آگاهانه و A* با پاسخ تشریحی ←</Link>
              <Link href="/guides/russell-norvig-ai-and-linz-automata-konkur-roadmap">راهنمای فصل‌به‌فصل کتاب راسل-نورویگ ۱۴۰۶ ←</Link>
            </>
          )}
          {code === "operating-systems" && (
            <>
              <Link href="/guides/cpu-scheduling-deadlock-synchronization-konkur-guide">جمع‌بندی زمان‌بندی CPU، همگام‌سازی و بن‌بست ←</Link>
              <Link href="/guides/virtual-memory-paging-and-cache-konkur-guide">جمع‌بندی حافظهٔ مجازی و صفحه‌بندی ←</Link>
              <Link href="/guides/silberschatz-operating-systems-konkur-roadmap">راهنمای فصل‌به‌فصل کتاب سیلبرشاتس ۱۴۰۶ ←</Link>
            </>
          )}
          {code === "computer-architecture" && (
            <>
              <Link href="/guides/boolean-algebra-karnaugh-flipflops-pipeline-konkur-guide">جمع‌بندی پایپ‌لاین، مخاطرات و حافظهٔ کش ←</Link>
              <Link href="/guides/mano-and-patterson-architecture-konkur-roadmap">راهنمای فصل‌به‌فصل پترسون-هنسی و مانو ←</Link>
            </>
          )}
          {code === "digital-logic" && (
            <>
              <Link href="/articles/konkur-1404-digital-logic-solutions">پاسخ تشریحی مدار منطقی کنکور ۱۴۰۴ ←</Link>
              <Link href="/guides/boolean-algebra-karnaugh-flipflops-pipeline-konkur-guide">جمع‌بندی کارنو، فلیپ‌فلاپ و خط لوله ←</Link>
            </>
          )}
          {code === "automata" && (
            <>
              <Link href="/articles/context-free-grammars-pda">آموزش و تست گرامرهای مستقل از متن و PDA ←</Link>
              <Link href="/guides/automata-cfg-pda-turing-decidability-konkur-guide">جدول بستار و تصمیم‌پذیری نظریهٔ زبان‌ها ←</Link>
            </>
          )}
          {(code === "discrete-math" || code === "statistics") && (
            <>
              <Link href="/guides/discrete-math-and-probability-formulas-konkur-guide-1406">جمع‌بندی فرمول‌های گسسته، گراف و احتمال ۱۴۰۶ ←</Link>
              <Link href="/guides/rosen-discrete-math-and-ross-probability-roadmap-1406">نقشهٔ فصل‌به‌فصل روزن و شلدون راس ←</Link>
            </>
          )}
          {code === "linear-algebra" && (
            <>
              <Link href="/guides/linear-algebra-eigenvalues-matrices-konkur-guide-1406">جمع‌بندی جبر خطی ۱۴۰۶ (ماتریس، رتبه و مقادیر ویژه) ←</Link>
              <Link href="/guides/linear-algebra-and-c-programming-textbooks-1406">بهترین منابع ۲ درس جدید ۱۴۰۶ (جبر خطی و مبانی) ←</Link>
              <Link href="/guides/master-computer-engineering-1406">راهنمای مجموعهٔ ۱۲۷۷ (ضرایب ۱-۲-۴ و دروس ۱۴۰۶) ←</Link>
            </>
          )}
          {code === "programming-fundamentals" && (
            <>
              <Link href="/guides/c-cpp-pointers-recursion-programming-konkur-guide-1406">جمع‌بندی مبانی برنامه‌سازی ۱۴۰۶ (اشاره‌گر و بازگشت C/C++) ←</Link>
              <Link href="/guides/linear-algebra-and-c-programming-textbooks-1406">بهترین منابع ۲ درس جدید ۱۴۰۶ (جبر خطی و مبانی) ←</Link>
              <Link href="/guides/master-computer-engineering-1406">راهنمای مجموعهٔ ۱۲۷۷ (ضرایب ۱-۲-۴ و دروس ۱۴۰۶) ←</Link>
            </>
          )}
          {solutions.map((link) => (
            <Link key={link.slug} href={`/articles/${link.slug}`}>{link.title} ←</Link>
          ))}
          <Link href="/study-planner">برنامه‌ریز هوشمند مطالعه و روزشمار ۱۴۰۶ ←</Link>
          <Link href="/gpa-calculator">محاسبه‌گر اثر ۲۰٪ معدل و تراز تقریبی ۱-۲-۴ ←</Link>
          <Link href="/percent-calculator">ماشین‌حساب درصد نمرهٔ منفی و زمان‌بندی جلسه ←</Link>
          <Link href="/rank-calculator/master-computer-engineering">تخمین رتبهٔ ارشد کامپیوتر ۱۴۰۶ ←</Link>
          <Link href="/poster-1406">پوستر یک‌صفحه‌ای A4 نقشهٔ ۱۴۰۶ (چاپی PDF) ←</Link>
          <Link href="/universities">مقایسهٔ دانشگاه‌ها و رتبهٔ قبولی ارشد کامپیوتر ←</Link>
          <Link href="/report-cards">بانک ۱٬۹۸۲ کارنامهٔ واقعی ۱۴۰۴ و ۱۴۰۵ ←</Link>
          <Link href={`/questions/build?subject=${encodeURIComponent(code)}`}>آزمون‌ساز: آزمون دلخواه از چند فصل ←</Link>
          <Link href="/questions/subjects">بانک فصل‌به‌فصل درس‌های دیگر ←</Link>
          <Link href="/products">اول رایگان امتحان کن، بعد با حداقل هزینه بخر ←</Link>
          <Link href="/">مرجع کنکور ارشد کامپیوتر ۱۴۰۶ (جدول ۱-۲-۴ و ابزارها) ←</Link>
        </nav>
        </aside>
      </div>
    </main>
  );
}

type Row = { chapter: SyllabusChapter; total: number; freq: number; seen: number; right: number };

/**
 * Where a signed-in student should go next: the weakest chapter they have
 * worked on (enough answers to judge), else the most frequent 1406 chapter
 * they have not started. Nothing for a visitor without progress.
 */
function suggest(rows: Row[], progress: Progress | null): { row: Row; why: string } | null {
  if (!progress) return null;
  const inSyllabus = rows.filter((r) => !r.chapter.offSyllabus && r.total > 0);
  const tried = inSyllabus.filter((r) => r.seen >= 5);
  if (tried.length) {
    const weakest = [...tried].sort((a, b) => a.right / a.seen - b.right / b.seen)[0];
    const rate = Math.round((weakest.right / weakest.seen) * 100);
    if (rate < 70) return { row: weakest, why: `فقط ${fa(rate)}٪ تست‌هایی که از این فصل زدی درست بوده؛ دوباره مرورش کن.` };
  }
  const untouched = inSyllabus.filter((r) => r.seen === 0).sort((a, b) => b.freq - a.freq)[0];
  if (untouched) return { row: untouched, why: untouched.freq ? `از فصل‌های پرتکرار است و هنوز از آن تستی نزده‌ای.` : "هنوز از این فصل تستی نزده‌ای." };
  return null;
}
