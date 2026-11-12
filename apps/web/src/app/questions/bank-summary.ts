import type { SyllabusChapter } from "../../lib/syllabus";

/** GET /questions/chapter-stats, as much of it as a summary needs. */
interface TopicCounts {
  years: number[];
  topics: Record<string, { n: number; solved: number }>;
}

export interface BankSummary {
  total: number;
  solved: number;
  firstYear: number;
  lastYear: number;
  /** The 1406 chapters that hold questions, the fullest first, with their share of the subject. */
  chapters: { code: string; title: string; total: number; share: number }[];
}

/**
 * The bank of one subject in numbers, counted the way the chapter-by-chapter
 * page counts them (a chapter is the sum of its topics), so the page title, the
 * structured data and the page itself never disagree. Null while the subject
 * has no questions filed under its chapters.
 */
export function bankSummary(stats: TopicCounts | null, chapters: SyllabusChapter[]): BankSummary | null {
  if (!stats || !stats.years.length) return null;
  const rows = chapters.map((chapter) => ({
    code: chapter.code,
    title: chapter.title,
    total: chapter.topics.reduce((sum, topic) => sum + (stats.topics[topic.code]?.n ?? 0), 0),
    solved: chapter.topics.reduce((sum, topic) => sum + (stats.topics[topic.code]?.solved ?? 0), 0),
  }));
  const total = rows.reduce((sum, row) => sum + row.total, 0);
  if (!total) return null;
  return {
    total,
    solved: rows.reduce((sum, row) => sum + row.solved, 0),
    firstYear: Math.min(...stats.years),
    lastYear: Math.max(...stats.years),
    chapters: rows
      .filter((row) => row.total > 0)
      .sort((a, b) => b.total - a.total)
      .map((row) => ({ code: row.code, title: row.title, total: row.total, share: Math.round((row.total / total) * 100) })),
  };
}
