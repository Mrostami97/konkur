// Topic budget (docs/roadmap/TOPIC_BUDGET_PLAN.md): how many past questions of a
// subject the bank files under each chapter and topic of the 1406 syllabus tree.
// Numbers come from analysis/topic_stats.json (analysis/topic_stats.mjs over a
// published bank build) and, for how many questions the booklets held in all,
// from analysis/bank_stats.json. Counts only: no question text is used here.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const read = (rel) => JSON.parse(readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8"));
const TOPICS = read("../analysis/topic_stats.json");
const BANK = read("../analysis/bank_stats.json");
const TREE = read("../../../apps/web/src/content/syllabus-tree.json");

const FA = "۰۱۲۳۴۵۶۷۸۹";
export const fa = (v) => String(v).replace(/\d/g, (d) => FA[d]).replace(/\./g, "٫");
const text = (t) => ({ type: "text", text: t });
const h2 = (t) => ({ type: "heading", level: 2, text: t });
const andList = (items) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join("، ")} و ${items[items.length - 1]}`);
const percent = (part, whole) => (whole ? Math.round((100 * part) / whole) : 0);

/** The two master's sets whose booklets bank_stats.json counts, and the years it has. */
const SETS = { ce: Object.keys(BANK.ce).map(Number), it: Object.keys(BANK.it).map(Number) };
export const PERIODS = [
  { label: "۱۳۸۶ تا ۱۳۹۵", from: 1386, to: 1395 },
  { label: "۱۳۹۶ تا ۱۴۰۰", from: 1396, to: 1400 },
  { label: "۱۴۰۱ تا ۱۴۰۵", from: 1401, to: 1405 },
];
const RECENT = PERIODS[2];

/** Subjects whose questions of 1277 and 1276 are filed by topic well enough to count (see `coverage`). */
export const TOPIC_SUBJECTS = {
  "data-structures-algorithms": "داده‌ساختارها و الگوریتم‌ها",
  automata: "نظریه زبان‌ها و ماشین‌ها",
  "discrete-math": "ریاضیات گسسته",
  "computer-architecture": "معماری کامپیوتر",
  "digital-logic": "مدار منطقی",
  "operating-systems": "سیستم‌های عامل",
  "artificial-intelligence": "هوش مصنوعی",
};

/** Sum of a {set: {year: n}} table over the given sets and a year range. */
function sum(bySet, sets, from = 0, to = 9999) {
  let n = 0;
  for (const set of sets) {
    for (const [year, count] of Object.entries(bySet?.[set] ?? {})) {
      if (SETS[set].includes(+year) && +year >= from && +year <= to) n += count;
    }
  }
  return n;
}

/**
 * One subject's chapters and topics with their counts in 1277 + 1276.
 * `booklet` is how many questions of the subject the booklets held; `filed` is how
 * many of them carry a topic. A subject is only written about when most are filed.
 */
export function topicBudget(code) {
  const name = TOPIC_SUBJECTS[code];
  const stats = TOPICS.subjects[code];
  if (!name || !stats) throw new Error(`no topic budget for ${code}`);
  const inSet = (set) => SETS[set].reduce((b, y) => b + (BANK[set][y].subjects[name] ?? 0), 0);
  // A subject one set never had (automata and digital logic in IT) is counted in the other only.
  const sets = Object.keys(SETS).filter((set) => inSet(set) > 0);
  const booklet = sets.reduce((a, set) => a + inSet(set), 0);
  const firstYear = Math.min(...sets.map((set) => SETS[set][0]));
  const periods = PERIODS.map((p, i) => (i === 0 ? { ...p, from: firstYear, label: `${fa(firstYear)} تا ۱۳۹۵` } : p));
  const booklets = sets.map((set) => `${set === "ce" ? "۱۲۷۷" : "۱۲۷۶"} (${fa(SETS[set][0])} تا ${fa(SETS[set].at(-1))})`).join(" و ");
  const filed = sum(stats.tagged, sets);
  const filedRecent = sum(stats.tagged, sets, RECENT.from, RECENT.to);
  const chapters = TREE[code].map((chapter) => {
    const bySet = stats.chapters?.[chapter.code];
    return {
      code: chapter.code,
      title: chapter.title,
      total: sum(bySet, sets),
      periods: periods.map((p) => sum(bySet, sets, p.from, p.to)),
      recent: sum(bySet, sets, RECENT.from, RECENT.to),
      topics: chapter.topics.map((topic) => {
        const t = stats.topics[topic.code];
        return { code: topic.code, title: topic.title, chapter: chapter.title, chapterCode: chapter.code, total: sum(t?.sets, sets), recent: sum(t?.sets, sets, RECENT.from, RECENT.to) };
      }),
    };
  });
  const topics = chapters.flatMap((c) => c.topics);
  return { code, name, sets, booklets, periods, booklet, filed, filedRecent, chapters, topics };
}

/** «۵۴ تست (۲۵٪)». */
const withShare = (n, whole) => `${fa(n)} تست (${fa(percent(n, whole))}٪)`;

/** The most-tested topics, by all years and by the last five. */
export function topTopics(budget, n = 5, key = "total") {
  return [...budget.topics].filter((t) => t[key] > 0).sort((a, b) => b[key] - a[key] || b.total - a.total).slice(0, n);
}

/** One sentence naming the top topics, for quick answers and FAQs. */
export function topTopicsLine(budget, n = 3) {
  return andList(topTopics(budget, n).map((t) => `«${t.title}» با ${fa(t.total)} تست`));
}

/**
 * The smallest set of topics (greedy, by the last five years) that holds at least
 * `share` of the subject's recent questions. A question on two topics is counted
 * in both, so the share is of topic entries, which the article says.
 */
export function shortlist(budget, share = 0.6) {
  const sorted = [...budget.topics].filter((t) => t.recent > 0).sort((a, b) => b.recent - a.recent || b.total - a.total);
  const all = sorted.reduce((a, t) => a + t.recent, 0);
  const picked = [];
  let got = 0;
  for (const t of sorted) {
    if (got >= share * all) break;
    picked.push(t);
    got += t.recent;
  }
  return { picked, got, all, topicsWithQuestions: sorted.length, topicsInSyllabus: budget.topics.length };
}

/** The section each `*-questions-per-year` article carries: chapter table, topic table, what moved. */
export function topicSectionBlocks(code) {
  const b = topicBudget(code);
  const blocks = [];
  blocks.push(h2(`بودجه‌بندی مبحث‌به‌مبحث ${b.name}`));
  blocks.push(text(`جدول بالا تعداد کلی تست‌های این درس را نشان می‌دهد، اما در این بخش می‌بینی این تست‌ها دقیقاً از کدام فصل‌ها و مبحث‌ها طرح شده‌اند. از میان ${fa(b.booklet)} تست ${b.name} در ${b.sets.length > 1 ? "دفترچه‌های" : "دفترچه‌های مجموعهٔ"} ${b.booklets}، تعداد ${fa(b.filed)} تست را پس از مقابله با تصویر دفترچه زیر مبحث‌های سرفصل ۱۴۰۶ دسته‌بندی کرده‌ایم و کل آمار این بخش بر پایهٔ همین شمارش واقعی است.`));
  blocks.push(text("چون یک سال به‌تنهایی ممکن است از هر مبحث تنها صفر تا دو تست داشته باشد و روند روشنی نشان ندهد، سال‌ها را در سه دورهٔ چندساله کنار هم آورده‌ایم. تست‌هایی که هم‌زمان دو فصل را می‌سنجند در هر دو فصل شمرده شده‌اند."));
  blocks.push({
    type: "table",
    headers: ["فصل (سرفصل ۱۴۰۶)", ...b.periods.map((p) => p.label), "جمع", "سهم از درس"],
    rows: b.chapters.map((c) => [c.title, ...c.periods.map(fa), fa(c.total), `${fa(percent(c.total, b.filed))}٪`]),
  });

  // What moved: a chapter's share of the last five years against its share before them.
  const before = b.filed - b.filedRecent;
  const moved = b.chapters
    .map((c) => ({ ...c, was: percent(c.total - c.recent, before), now: percent(c.recent, b.filedRecent) }))
    .filter((c) => Math.abs(c.now - c.was) >= 6)
    .sort((x, y) => (y.now - y.was) - (x.now - x.was));
  const up = moved.filter((c) => c.now > c.was);
  const down = moved.filter((c) => c.now < c.was);
  const moves = [
    ...up.map((c) => `سهم فصل «${c.title}» از ${fa(c.was)}٪ در سال‌های پیش از ۱۴۰۱ به ${fa(c.now)}٪ در ۱۴۰۱ تا ۱۴۰۵ افزایش یافته است`),
    ...down.map((c) => `سهم فصل «${c.title}» از ${fa(c.was)}٪ به ${fa(c.now)}٪ کاهش پیدا کرده است`),
  ];
  const leader = [...b.chapters].sort((x, y) => y.recent - x.recent)[0];
  blocks.push(text(`در پنج سال اخیر (${fa(b.filedRecent)} تست مبحث‌بندی‌شده)، فصل «${leader.title}» با ${withShare(leader.recent, b.filedRecent)} بیشترین سهم را داشته است. ${moves.length ? `${moves.join(" و ")}.` : "در مجموع، سهم فصل‌ها در این پنج سال تفاوت چشمگیری با سال‌های قبل نداشته است."}`));

  blocks.push(h2(`پرتکرارترین مبحث‌های ${b.name}`));
  blocks.push(text("هر سطر جدول زیر یکی از مبحث‌های سرفصل ۱۴۰۶ است که به ترتیب فراوانی در کل سال‌ها مرتب شده‌اند. هنگام اولویت‌بندی، به ستون پنج سال اخیر توجه بیشتری کن، چون سلیقهٔ طراحان اخیر به آن نزدیک‌تر است."));
  const listed = [...b.topics].filter((t) => t.total > 0).sort((x, y) => y.total - x.total || y.recent - x.recent);
  blocks.push({
    type: "table",
    headers: ["مبحث", "فصل", "همهٔ سال‌ها", "۱۴۰۱ تا ۱۴۰۵"],
    rows: listed.map((t) => [t.title, t.chapter, fa(t.total), fa(t.recent)]),
  });
  const quiet = b.topics.filter((t) => t.total === 0).map((t) => `«${t.title}»`);
  const cold = listed.filter((t) => t.recent === 0 && t.total >= 3).slice(0, 5).map((t) => `«${t.title}» (${fa(t.total)} تست، همه پیش از ۱۴۰۱)`);
  const notes = [];
  if (cold.length) notes.push(`این مبحث‌ها در پنج سال اخیر تستی نداشته‌اند: ${andList(cold)}.`);
  if (quiet.length) notes.push(`${andList(quiet)} در سرفصل رسمی ۱۴۰۶ ${quiet.length > 1 ? "حضور دارند" : "حضور دارد"} اما در تست‌های مبحث‌بندی‌شدهٔ ${b.sets.length > 1 ? "این دو مجموعه" : "این مجموعه"} نمونه‌ای ${quiet.length > 1 ? "نداشته‌اند" : "نداشته است"}.`);
  notes.push("یادت باشد این آمار سابقهٔ آزمون‌هاست، نه پیش‌بینی قطعی برای ۱۴۰۶. این جدول کمک می‌کند مطالعه و مرور را هوشمندانه اولویت‌بندی کنی، اما هیچ مبحثی از سرفصل رسمی را نباید کاملاً حذف کنی.");
  blocks.push(text(notes.join(" ")));
  return { blocks, budget: b };
}

/** Links to each chapter of the subject's chapter-by-chapter bank. */
export function chapterBankLinks(budget, slug) {
  return budget.chapters.filter((c) => c.total > 0).map((c) => ({ label: `تست‌های فصل «${c.title}» در بانک`, href: `/questions/subjects/${slug}#${c.code}` }));
}
