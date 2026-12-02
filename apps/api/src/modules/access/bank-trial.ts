import { createHash } from "node:crypto";

/**
 * The free trial of the question bank: every account gets a configurable share
 * (and optional per-subject count cap) of the bank's non-sample questions for
 * the first `days` days after sign-up. Accounts older than `launchAt` count
 * their days from `launchAt`. Worked solutions stay paid-only unless
 * `showSolutions` is enabled in admin settings.
 */
export interface BankTrialPolicy {
  /** Length of the trial in days; 0 turns the trial off. */
  days: number;
  /** When the trial began; accounts older than this count their days from here. */
  launchAt: Date;
  /** Percentage of non-sample questions opened during the trial (0..100). */
  questionPercent: number;
  /** Optional hard cap on non-sample trial questions per subject (null = no numeric cap). */
  maxQuestionsPerSubject: number | null;
  /** Whether worked solutions (blocks, hint, shortcut) are shown during the trial. */
  showSolutions: boolean;
}

export interface BankTrialWindow {
  days: number;
  startsAt: Date;
  endsAt: Date;
  active: boolean;
  /** Whole days left, counting today; 0 once it has ended. */
  daysLeft: number;
  questionPercent: number;
  maxQuestionsPerSubject: number | null;
  showSolutions: boolean;
}

/** 21 Aban 1405, 00:00 in Tehran: the day the trial went live. */
export const BANK_TRIAL_LAUNCH_AT = "2026-11-11T20:30:00.000Z";
export const BANK_TRIAL_DAYS = 7;
export const BANK_TRIAL_QUESTION_PERCENT = 50;
const DAY = 86_400_000;

/**
 * Deterministic 0..99 bucket for a question ID using the first 16 bits of
 * MD5(questionId), matching PostgreSQL:
 * `(get_byte(decode(md5(id), 'hex'), 0) * 256 + get_byte(decode(md5(id), 'hex'), 1)) % 100`.
 */
export function trialQuestionBucket(questionId: string): number {
  const hex4 = createHash("md5").update(questionId).digest("hex").slice(0, 4);
  return parseInt(hex4, 16) % 100;
}

/**
 * Deterministic percentage selection for the free trial:
 * - percent <= 0: always false
 * - percent >= 100: always true
 * - otherwise: `trialQuestionBucket(questionId) < percent` (default 50 -> exact 50%).
 */
export function isTrialQuestion(questionId: string, questionPercent: number = BANK_TRIAL_QUESTION_PERCENT): boolean {
  if (questionPercent <= 0) return false;
  if (questionPercent >= 100) return true;
  return trialQuestionBucket(questionId) < questionPercent;
}

/** The fallback policy from environment variables when no DB settings row exists yet. */
export function bankTrialPolicy(env: NodeJS.ProcessEnv = process.env): BankTrialPolicy {
  const days = env.BANK_TRIAL_DAYS === undefined || env.BANK_TRIAL_DAYS === "" ? BANK_TRIAL_DAYS : Number(env.BANK_TRIAL_DAYS);
  const launchAt = new Date(env.BANK_TRIAL_LAUNCH_AT || BANK_TRIAL_LAUNCH_AT);
  const pctRaw = env.BANK_TRIAL_QUESTION_PERCENT === undefined || env.BANK_TRIAL_QUESTION_PERCENT === ""
    ? BANK_TRIAL_QUESTION_PERCENT
    : Number(env.BANK_TRIAL_QUESTION_PERCENT);
  const questionPercent = Number.isFinite(pctRaw) ? Math.max(0, Math.min(100, Math.floor(pctRaw))) : BANK_TRIAL_QUESTION_PERCENT;
  return {
    days: Number.isFinite(days) && days > 0 ? Math.floor(days) : 0,
    launchAt: Number.isNaN(launchAt.getTime()) ? new Date(BANK_TRIAL_LAUNCH_AT) : launchAt,
    questionPercent,
    maxQuestionsPerSubject: null,
    showSolutions: false,
  };
}

/** An account's trial window, or null when the trial is turned off. */
export function bankTrialWindow(createdAt: Date, policy: BankTrialPolicy, now: Date = new Date()): BankTrialWindow | null {
  if (policy.days <= 0) return null;
  const startsAt = createdAt.getTime() < policy.launchAt.getTime() ? policy.launchAt : createdAt;
  const endsAt = new Date(startsAt.getTime() + policy.days * DAY);
  const active = now.getTime() >= startsAt.getTime() && now.getTime() < endsAt.getTime();
  const daysLeft = active ? Math.max(1, Math.ceil((endsAt.getTime() - now.getTime()) / DAY)) : 0;
  return {
    days: policy.days,
    startsAt,
    endsAt,
    active,
    daysLeft,
    questionPercent: policy.questionPercent,
    maxQuestionsPerSubject: policy.maxQuestionsPerSubject,
    showSolutions: policy.showSolutions,
  };
}
