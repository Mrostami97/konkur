/**
 * «تست امروز» on the site and in the Telegram mini app: which sample questions make up a
 * day's short quiz, and how a run of days is counted. The questions are the
 * public samples of the bank (GET /questions/samples), so nothing here opens
 * a locked question.
 *
 * Kept import-free so the web tests can load it directly.
 */

type Block = { type: string; text?: unknown; [key: string]: unknown };

/** As much of a sample question as choosing needs. */
export interface DailyCandidate {
  id: string;
  passage: unknown | null;
  stemBlocks: Block[];
  options: { number: number; blocks: Block[] }[];
  assets: unknown[];
  solutionBlocks: Block[];
}

/** The longest stem and option that still read comfortably on a phone, in characters. */
export const DAILY_STEM_MAX = 340;
export const DAILY_OPTION_MAX = 95;
export const DAILY_COUNT = 5;
export const ANSWERS_KEY = "kk-daily-answers";
export const STREAK_KEY = "kk-daily-streak";

const textLength = (blocks: Block[]) => blocks.reduce((sum, block) => sum + (typeof block.text === "string" ? block.text.length : 0), 0);
const plain = (blocks: Block[]) => blocks.every((block) => block.type === "text" || block.type === "latex");

/**
 * A question fits the home card when it is words and formulas only (no figure,
 * table or reading passage), short enough to answer without scrolling far, and
 * has four options and a worked solution.
 */
export function fitsDailyCard(question: DailyCandidate): boolean {
  if (question.passage || question.assets.length > 0) return false;
  if (question.options.length !== 4 || question.solutionBlocks.length === 0) return false;
  if (!plain(question.stemBlocks) || !plain(question.solutionBlocks) || !question.options.every((option) => plain(option.blocks))) return false;
  if (textLength(question.stemBlocks) > DAILY_STEM_MAX) return false;
  return question.options.every((option) => textLength(option.blocks) <= DAILY_OPTION_MAX);
}

/** The calendar day in Tehran, as `YYYY-MM-DD`. */
export function tehranDay(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tehran", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const part = (type: string) => parts.find((item) => item.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

/** Whole days since 1970-01-01 for a `YYYY-MM-DD` day; NaN when it is not one. */
export function dayNumber(day: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return Number.NaN;
  return Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000);
}

/**
 * The day's questions: the subjects take turns (a different one leads each
 * day) and each gives one of its questions, a different one each time its turn
 * comes round. The same day always gives the same quiz, so everyone who opens
 * the app that day sees the same questions.
 */
export function pickDaily<T>(pools: { subject: string; items: T[] }[], day: number, count: number = DAILY_COUNT): { subject: string; item: T }[] {
  const filled = pools.filter((pool) => pool.items.length > 0);
  if (filled.length === 0 || !Number.isFinite(day)) return [];
  const picked: { subject: string; item: T }[] = [];
  const size = Math.min(count, filled.reduce((sum, pool) => sum + pool.items.length, 0));
  for (let turn = 0; picked.length < size && turn < size * filled.length; turn += 1) {
    const position = day * count + turn;
    const pool = filled[((position % filled.length) + filled.length) % filled.length];
    // How many times this subject has had a turn before, counted across days.
    const round = Math.floor(position / filled.length);
    const item = pool.items[((round % pool.items.length) + pool.items.length) % pool.items.length];
    if (!picked.some((entry) => entry.item === item)) picked.push({ subject: pool.subject, item });
  }
  return picked;
}

/** A run of consecutive days on which the quiz was finished. */
export interface Streak {
  last: string;
  count: number;
}

/** The run as it stands today: unbroken if the last finished day is today or yesterday. */
export function currentStreak(streak: Streak | null, today: string): number {
  if (!streak) return 0;
  const gap = dayNumber(today) - dayNumber(streak.last);
  return gap === 0 || gap === 1 ? Math.max(0, streak.count) : 0;
}

/** The run after finishing today's quiz. Finishing twice in a day counts once. */
export function finishToday(streak: Streak | null, today: string): Streak {
  if (streak && streak.last === today) return streak;
  return { last: today, count: currentStreak(streak, today) + 1 };
}
