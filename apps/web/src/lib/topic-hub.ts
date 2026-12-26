import { subjects, type SubjectPage as EditorialSubject } from "../content/editorial";
import { ARTICLE_TOPICS, inferArticleSubjectCodesFromMetadata, type ListedArticle } from "../content/article-topics";
import { toPersianDigits } from "./format";
import { SYLLABUS, type SyllabusChapter, type SyllabusTopic } from "./syllabus";

/**
 * Minimum number of real past Konkur questions required before a syllabus topic
 * hub (`/topics/<code>`) is indexed and listed in `sitemaps/topics.xml`.
 * Prevents thin low-volume topic pages from diluting crawl budget.
 */
export const MIN_INDEXABLE_TOPIC_QUESTIONS = 10;

const RECENT_YEARS_WINDOW = 5;
const fa = (n: number) => toPersianDigits(n);

export interface TopicYearStat {
  n: number;
  solved: number;
  byYear: Record<string, number>;
}

export interface SubjectChapterStats {
  years: number[];
  latestYear?: number | null;
  topics: Record<string, TopicYearStat>;
}

export interface SyllabusTopicLocation {
  subjectCode: string;
  subject: EditorialSubject;
  chapter: SyllabusChapter;
  chapterIndex: number;
  topic: SyllabusTopic;
  topicIndex: number;
  siblings: SyllabusTopic[];
  chapters: SyllabusChapter[];
}

export interface TopicStatsSummary {
  total: number;
  solved: number;
  solvedShare: number;
  byYear: { year: number; count: number }[];
  firstYear: number | null;
  lastYear: number | null;
  recentYears: number[];
  recentTotal: number;
  chapterTotal: number;
  chapterShare: number;
  subjectTotal: number;
  subjectShare: number;
  rankInSubject: number | null;
  activeTopicsInSubject: number;
  siblingCounts: Record<string, { n: number; solved: number; recent: number }>;
}

export interface TopicFaqItem {
  question: string;
  answer: string;
}

export interface TopicSummaryArticle extends ListedArticle {
  summary?: string | null;
  quickAnswer?: string | null;
  publishedAt?: string | null;
  reviewedAt?: string | null;
}

const subjectBySlug = new Map(subjects.map((item) => [item.slug, item]));

/** Looks up any 1406 syllabus topic code across all 13 subjects in `syllabus-tree.json`. */
export function findSyllabusTopic(code: string): SyllabusTopicLocation | null {
  for (const [subjectCode, chapters] of Object.entries(SYLLABUS)) {
    const subject = subjectBySlug.get(subjectCode);
    if (!subject) continue;
    for (let chapterIndex = 0; chapterIndex < chapters.length; chapterIndex++) {
      const chapter = chapters[chapterIndex];
      const topicIndex = chapter.topics.findIndex((item) => item.code === code);
      if (topicIndex >= 0) {
        return {
          subjectCode,
          subject,
          chapter,
          chapterIndex,
          topic: chapter.topics[topicIndex],
          topicIndex,
          siblings: chapter.topics.filter((item) => item.code !== code),
          chapters,
        };
      }
    }
  }
  return null;
}

/** True when a syllabus topic carries enough real Konkur questions to be indexed. */
export function isIndexableSyllabusTopic(chapter: SyllabusChapter, count: number): boolean {
  return !chapter.offSyllabus && count >= MIN_INDEXABLE_TOPIC_QUESTIONS;
}

/** Returns all indexable syllabus topics for a subject using live chapter-stats. */
export function indexableSubjectTopics(
  subjectCode: string,
  stats: SubjectChapterStats | null,
): { code: string; slug: string; title: string; chapterTitle: string; count: number; solved: number; recent: number }[] {
  const chapters = SYLLABUS[subjectCode];
  if (!chapters || !stats) return [];
  const latest = stats.latestYear ?? (stats.years.length ? Math.max(...stats.years) : 0);
  const recentYears = latest ? Array.from({ length: RECENT_YEARS_WINDOW }, (_, i) => latest - RECENT_YEARS_WINDOW + 1 + i) : [];
  const out: { code: string; slug: string; title: string; chapterTitle: string; count: number; solved: number; recent: number }[] = [];
  for (const chapter of chapters) {
    if (chapter.offSyllabus) continue;
    for (const topic of chapter.topics) {
      const hit = stats.topics[topic.code];
      const count = hit?.n ?? 0;
      if (!isIndexableSyllabusTopic(chapter, count)) continue;
      const recent = recentYears.reduce((sum, y) => sum + (hit?.byYear?.[String(y)] ?? 0), 0);
      out.push({
        code: topic.code,
        slug: topic.code,
        title: topic.title,
        chapterTitle: chapter.title,
        count,
        solved: hit?.solved ?? 0,
        recent,
      });
    }
  }
  return out;
}

/** Computes exact live question counts, shares, rank and year distribution for one syllabus topic. */
export function summarizeTopicStats(
  stats: SubjectChapterStats | null,
  chapters: SyllabusChapter[],
  chapterCode: string,
  topicCode: string,
): TopicStatsSummary | null {
  if (!stats) return null;
  const hit = stats.topics[topicCode];
  const total = hit?.n ?? 0;
  const solved = hit?.solved ?? 0;
  const solvedShare = total ? Math.round((solved / total) * 100) : 0;

  const byYear = Object.entries(hit?.byYear ?? {})
    .map(([year, count]) => ({ year: Number(year), count }))
    .filter((row) => Number.isFinite(row.year) && row.count > 0)
    .sort((a, b) => b.year - a.year);

  const yearsPresent = byYear.map((row) => row.year);
  const firstYear = yearsPresent.length ? Math.min(...yearsPresent) : null;
  const lastYear = yearsPresent.length ? Math.max(...yearsPresent) : null;

  const latest = stats.latestYear ?? (stats.years.length ? Math.max(...stats.years) : 0);
  const window = latest ? Array.from({ length: RECENT_YEARS_WINDOW }, (_, i) => latest - RECENT_YEARS_WINDOW + 1 + i) : [];
  const hasRecent = window.some((year) => Object.values(stats.topics).some((item) => (item.byYear?.[String(year)] ?? 0) > 0));
  const recentYears = hasRecent ? window : [];
  const recentTotal = recentYears.reduce((sum, year) => sum + (hit?.byYear?.[String(year)] ?? 0), 0);

  const chapter = chapters.find((item) => item.code === chapterCode);
  const chapterTotal = (chapter?.topics ?? []).reduce((sum, t) => sum + (stats.topics[t.code]?.n ?? 0), 0);
  const chapterShare = chapterTotal ? Math.round((total / chapterTotal) * 100) : 0;

  const allTopicTotals = chapters.flatMap((c) => c.topics.map((t) => ({ code: t.code, n: stats.topics[t.code]?.n ?? 0 })));
  const subjectTotal = allTopicTotals.reduce((sum, item) => sum + item.n, 0);
  const subjectShare = subjectTotal ? Math.round((total / subjectTotal) * 1000) / 10 : 0;

  const ranked = allTopicTotals.filter((item) => item.n > 0).sort((a, b) => b.n - a.n);
  const rankIdx = ranked.findIndex((item) => item.code === topicCode);
  const rankInSubject = rankIdx >= 0 ? rankIdx + 1 : null;

  const siblingCounts: Record<string, { n: number; solved: number; recent: number }> = {};
  for (const t of chapter?.topics ?? []) {
    if (t.code === topicCode) continue;
    const s = stats.topics[t.code];
    siblingCounts[t.code] = {
      n: s?.n ?? 0,
      solved: s?.solved ?? 0,
      recent: recentYears.reduce((sum, year) => sum + (s?.byYear?.[String(year)] ?? 0), 0),
    };
  }

  return {
    total,
    solved,
    solvedShare,
    byYear,
    firstYear,
    lastYear,
    recentYears,
    recentTotal,
    chapterTotal,
    chapterShare,
    subjectTotal,
    subjectShare,
    rankInSubject,
    activeTopicsInSubject: ranked.length,
    siblingCounts,
  };
}

function stripParens(text: string): string {
  return text.replace(/\s*\([^)]*\)\s*/g, " ").replace(/\s+/g, " ").trim();
}

/** Compact SERP title guaranteed <= 60 characters for every topic in syllabus-tree.json. */
export function topicSeoTitle(topicTitle: string, subjectTitle: string): string {
  const clean = topicTitle.trim();
  const short = stripParens(clean);
  const candidates = [
    `${clean}؛ تست کنکور ${subjectTitle}`,
    `تست‌های کنکور ${clean}`,
    `${clean}؛ تست کنکور`,
    `${short}؛ تست کنکور ${subjectTitle}`,
    `تست‌های کنکور ${short}`,
    `${short}؛ تست کنکور`,
  ];
  for (const candidate of candidates) {
    if (candidate.length <= 60) return candidate;
  }
  return candidates[candidates.length - 1].slice(0, 60).trim();
}

/** Real-data meta description guaranteed <= 158 characters. */
export function topicSeoDescription(
  topicTitle: string,
  subjectTitle: string,
  chapterTitle: string,
  summary: TopicStatsSummary | null,
): string {
  const shortTopic = topicTitle.length > 36 ? stripParens(topicTitle) : topicTitle.trim();
  if (summary && summary.total > 0) {
    const recentPart = summary.recentTotal > 0 ? ` و ${fa(summary.recentTotal)} تست در ۵ سال اخیر` : "";
    const full = `${fa(summary.total)} تست کنکور ارشد و دکتری مبحث «${shortTopic}» از ${subjectTitle} (${fa(summary.solved)} حل تشریحی${recentPart})؛ بودجه‌بندی سال‌به‌سال و تمرین مستقیم.`;
    if (full.length >= 120 && full.length <= 158) return full;
    if (full.length < 120) {
      const padded = `${full.slice(0, -1)} و رایگان در کنکور کامپیوتر.`;
      if (padded.length <= 158) return padded;
    }
    if (full.length <= 158) return full;
    const compact = `${fa(summary.total)} تست کنکور مبحث «${shortTopic}» (${subjectTitle}) با ${fa(summary.solved)} پاسخ تشریحی، روند سال‌به‌سال و لینک تمرین مستقیم.`;
    if (compact.length <= 158) return compact;
    return `${compact.slice(0, 155).trim()}…`;
  }
  const fallback = `تست‌های کنکور، بودجه‌بندی سال‌به‌سال و منابع مبحث «${shortTopic}» از فصل «${chapterTitle}» درس ${subjectTitle} در کنکور ارشد و دکتری کامپیوتر.`;
  return fallback.length <= 158 ? fallback : `${fallback.slice(0, 155).trim()}…`;
}

/** Formats Persian decimal like 6.4 -> ۶٫۴ (dropping .0). */
export function formatPersianShare(value: number): string {
  const text = Number.isInteger(value) ? String(value) : value.toFixed(1).replace(/\.0$/, "");
  return toPersianDigits(text).replace(/\./g, "٫");
}

/** Builds 4 factual, live-data-backed FAQs for a syllabus topic page (rendered + FAQPage schema). */
export function buildTopicFaq({
  topicTitle,
  chapterTitle,
  subjectTitle,
  summary,
  directReadingTitles,
}: {
  topicTitle: string;
  chapterTitle: string;
  subjectTitle: string;
  summary: TopicStatsSummary | null;
  directReadingTitles: string[];
}): TopicFaqItem[] {
  if (!summary || summary.total === 0) return [];
  const faqs: TopicFaqItem[] = [
    {
      question: `از مبحث «${topicTitle}» چند تست کنکور در بانک سؤال موجود است؟`,
      answer:
        summary.firstYear && summary.lastYear
          ? `در بانک سؤال کنکور کامپیوتر، مجموعاً ${fa(summary.total)} تست واقعی کنکور ارشد و دکتری از سال ${fa(summary.firstYear)} تا ${fa(summary.lastYear)} زیر مبحث «${topicTitle}» ثبت شده است${summary.recentTotal > 0 ? ` که ${fa(summary.recentTotal)} تست آن مربوط به ۵ کنکور اخیر (${fa(summary.recentYears[0])} تا ${fa(summary.recentYears[summary.recentYears.length - 1])}) بوده است` : ""}.`
          : `در بانک سؤال کنکور کامپیوتر، مجموعاً ${fa(summary.total)} تست واقعی کنکور ارشد و دکتری زیر مبحث «${topicTitle}» ثبت شده است.`,
    },
    {
      question: `سهم «${topicTitle}» از فصل «${chapterTitle}» و کل درس ${subjectTitle} چقدر است؟`,
      answer: `این مبحث حدود ${fa(summary.chapterShare)}٪ از ${fa(summary.chapterTotal)} تست فصل «${chapterTitle}» و ${formatPersianShare(summary.subjectShare)}٪ از کل ${fa(summary.subjectTotal)} تست ثبت‌شدهٔ درس ${subjectTitle} را تشکیل می‌دهد${summary.rankInSubject ? ` و از نظر تعداد تست در رتبهٔ ${fa(summary.rankInSubject)} میان ${fa(summary.activeTopicsInSubject)} مبحث فعال این درس قرار دارد` : ""}.`,
    },
    {
      question: `آیا تست‌های مبحث «${topicTitle}» پاسخ تشریحی دارند؟`,
      answer:
        summary.solved === summary.total
          ? `بله، هر ${fa(summary.total)} تست ثبت‌شدهٔ این مبحث دارای پاسخ تشریحی گام‌به‌گام هستند.`
          : `از ${fa(summary.total)} تست ثبت‌شدهٔ این مبحث، ${fa(summary.solved)} تست (${fa(summary.solvedShare)}٪) دارای پاسخ تشریحی گام‌به‌گام هستند و باقی سؤال‌ها همراه با کلید رسمی در بانک قرار دارند.`,
    },
    {
      question: `چطور مبحث «${topicTitle}» را برای کنکور ۱۴۰۶ تمرین و مرور کنم؟`,
      answer:
        directReadingTitles.length > 0
          ? `ابتدا مفاهیم و مثال‌های پایه را از درس‌نامهٔ مرتبط (${directReadingTitles.slice(0, 2).join(" و ")}) مرور کن و سپس با دکمهٔ «تمرین تست‌های این مبحث» تست‌های نمونه را رایگان امتحان کن و در صورت رضایت با حداقل هزینه بانک کامل را از /products تهیه کن.`
          : `ابتدا مفاهیم پایهٔ فصل «${chapterTitle}» را روی چند مثال کوچک تثبیت کن و سپس از طریق لینک مستقیم بانک سؤال همین صفحه، تست‌های «${topicTitle}» را رایگان امتحان کن و در صورت رضایت با حداقل هزینه بانک کامل را از /products تهیه کن.`,
    },
  ];
  return faqs;
}

/** Matches lesson notes, solved-test articles, budget article, and subject guides for one topic. */
export function articlesForTopic<T extends TopicSummaryArticle>(
  allArticles: readonly T[],
  topicCode: string,
  subjectCode: string,
): { direct: T[]; budget: T | undefined; subjectRelated: T[] } {
  const direct = allArticles
    .filter((article) => {
      const codes = [...(article.topicCodes ?? []), ...(ARTICLE_TOPICS[article.slug] ?? [])];
      return codes.includes(topicCode);
    })
    .sort((a, b) => Number(!(a.taxonomyTags ?? []).includes("درس‌نامه")) - Number(!(b.taxonomyTags ?? []).includes("درس‌نامه")));

  const directSlugs = new Set(direct.map((item) => item.slug));
  const budget = allArticles.find((article) => article.slug === `${subjectCode}-questions-per-year`);
  if (budget) directSlugs.add(budget.slug);

  const subjectRelated = allArticles
    .filter((article) => !directSlugs.has(article.slug) && effectiveArticleSubjectCodes(article).includes(subjectCode))
    .slice(0, 4);

  return { direct, budget, subjectRelated };
}

/** Deduplicated 1406 syllabus topic codes explicitly assigned or mapped for an article. */
export function effectiveArticleTopicCodes(article: {
  slug: string;
  topicCodes?: readonly string[];
}): string[] {
  return [...new Set([...(article.topicCodes ?? []), ...(ARTICLE_TOPICS[article.slug] ?? [])])];
}

/**
 * Resolves an article's canonical subject codes, inferring parent syllabus subjects
 * from `topicCodes`, `ARTICLE_TOPICS`, slug prefixes, and Persian `taxonomyTags`
 * when `subjectCodes` was left empty at import.
 */
export function effectiveArticleSubjectCodes(article: {
  slug: string;
  subjectCodes?: readonly string[];
  topicCodes?: readonly string[];
  taxonomyTags?: readonly string[];
}): string[] {
  if (article.subjectCodes && article.subjectCodes.length > 0) {
    return [...article.subjectCodes];
  }
  const inferred = new Set<string>();
  for (const topicCode of effectiveArticleTopicCodes(article)) {
    const loc = findSyllabusTopic(topicCode);
    if (loc) inferred.add(loc.subjectCode);
  }
  if (inferred.size > 0) return [...inferred];
  return inferArticleSubjectCodesFromMetadata(article);
}

/** Returns a shallow-enriched copy of an article with inferred `subjectCodes` and `topicCodes` filled in. */
export function withEffectiveArticleTaxonomy<
  T extends {
    slug: string;
    subjectCodes?: string[];
    topicCodes?: string[];
    taxonomyTags?: string[];
  },
>(article: T): T {
  const subjects = effectiveArticleSubjectCodes(article);
  const topics = effectiveArticleTopicCodes(article);
  const sameSubjects = (article.subjectCodes?.length ?? 0) === subjects.length;
  const sameTopics = (article.topicCodes?.length ?? 0) === topics.length;
  if (sameSubjects && sameTopics) return article;
  return {
    ...article,
    ...(!sameSubjects ? { subjectCodes: subjects } : {}),
    ...(!sameTopics ? { topicCodes: topics } : {}),
  };
}

/** Returns the unique 1406 syllabus subject codes relevant to an article's subjects and direct topic mappings. */
export function syllabusSubjectsForArticle(article: {
  slug: string;
  subjectCodes?: readonly string[];
  topicCodes?: readonly string[];
  taxonomyTags?: readonly string[];
}): string[] {
  const codes = new Set<string>();
  for (const subjectCode of effectiveArticleSubjectCodes(article)) {
    if (SYLLABUS[subjectCode]) codes.add(subjectCode);
  }
  return [...codes];
}

export interface TopicHubLinkItem {
  href: string;
  title: string;
  summary: string;
  label: string;
}

/**
 * Resolves indexable (`/topics/<code>`, >= 10 real Konkur questions) topic hub
 * cards for an article or guide: direct topic matches first (`topicCodes` and
 * `ARTICLE_TOPICS`), then top frequent topics of its 1406 subjects.
 * Never links to low-volume (< 10 Qs) `noindex` topic pages.
 */
export function relatedTopicItemsForArticle(
  article: {
    slug: string;
    subjectCodes?: readonly string[];
    topicCodes?: readonly string[];
    taxonomyTags?: readonly string[];
  },
  statsBySubject: ReadonlyMap<string, SubjectChapterStats | null>,
  limit = 4,
): TopicHubLinkItem[] {
  const out: TopicHubLinkItem[] = [];
  const seen = new Set<string>();

  const pushTopic = (code: string) => {
    if (out.length >= limit || seen.has(code)) return;
    const loc = findSyllabusTopic(code);
    if (!loc) return;
    const stats = statsBySubject.get(loc.subjectCode) ?? null;
    const hit = stats?.topics?.[code];
    const count = hit?.n ?? 0;
    if (!isIndexableSyllabusTopic(loc.chapter, count)) return;
    seen.add(code);
    const solved = hit?.solved ?? 0;
    out.push({
      href: `/topics/${loc.topic.code}`,
      title: loc.topic.title,
      summary: `${fa(count)} تست کنکور (${fa(solved)} پاسخ تشریحی) در فصل «${loc.chapter.title}» درس ${loc.subject.title}.`,
      label: `مبحث کنکور · ${fa(count)} تست`,
    });
  };

  for (const code of [...(article.topicCodes ?? []), ...(ARTICLE_TOPICS[article.slug] ?? [])]) {
    pushTopic(code);
  }

  if (out.length === 0) {
    const subjectCap = Math.min(limit, 3);
    const subjectList = effectiveArticleSubjectCodes(article);
    const candidates = subjectList
      .filter((subjectCode) => Boolean(SYLLABUS[subjectCode]))
      .flatMap((subjectCode) =>
        indexableSubjectTopics(subjectCode, statsBySubject.get(subjectCode) ?? null)
          .sort((a, b) => b.count - a.count)
          .slice(0, subjectList.length > 1 ? 2 : subjectCap),
      )
      .sort((a, b) => b.count - a.count);
    for (const item of candidates) {
      if (out.length >= subjectCap) break;
      pushTopic(item.code);
    }
  }

  return out;
}
