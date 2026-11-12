/**
 * The free trial of the question bank (owner, 2026-11-12): every account has the
 * whole bank -- every subject, practice, chapter exams and personal exams -- for
 * the first BANK_TRIAL_DAYS days after it signs up. Accounts that existed before
 * the trial began get their days from the launch instead, so nobody's trial was
 * over before it started. After that the bank is open again only through a
 * product that grants it.
 *
 * Nothing is stored: the window is computed from the account's creation time,
 * so it cannot drift from what the student was promised and needs no backfill.
 */
export interface BankTrialPolicy {
  /** Length of the trial in days; 0 turns the trial off. */
  days: number;
  /** When the trial began; accounts older than this count their days from here. */
  launchAt: Date;
}

export interface BankTrialWindow {
  days: number;
  startsAt: Date;
  endsAt: Date;
  active: boolean;
  /** Whole days left, counting today; 0 once it has ended. */
  daysLeft: number;
}

/** 21 Aban 1405, 00:00 in Tehran: the day the trial went live. */
export const BANK_TRIAL_LAUNCH_AT = "2026-11-11T20:30:00.000Z";
export const BANK_TRIAL_DAYS = 14;
const DAY = 86_400_000;

/** The policy in force, from BANK_TRIAL_DAYS and BANK_TRIAL_LAUNCH_AT when they are set. */
export function bankTrialPolicy(env: NodeJS.ProcessEnv = process.env): BankTrialPolicy {
  const days = env.BANK_TRIAL_DAYS === undefined || env.BANK_TRIAL_DAYS === "" ? BANK_TRIAL_DAYS : Number(env.BANK_TRIAL_DAYS);
  const launchAt = new Date(env.BANK_TRIAL_LAUNCH_AT || BANK_TRIAL_LAUNCH_AT);
  return {
    days: Number.isFinite(days) && days > 0 ? Math.floor(days) : 0,
    launchAt: Number.isNaN(launchAt.getTime()) ? new Date(BANK_TRIAL_LAUNCH_AT) : launchAt,
  };
}

/** An account's trial window, or null when the trial is turned off. */
export function bankTrialWindow(createdAt: Date, policy: BankTrialPolicy, now: Date = new Date()): BankTrialWindow | null {
  if (policy.days <= 0) return null;
  const startsAt = createdAt.getTime() < policy.launchAt.getTime() ? policy.launchAt : createdAt;
  const endsAt = new Date(startsAt.getTime() + policy.days * DAY);
  const active = now.getTime() >= startsAt.getTime() && now.getTime() < endsAt.getTime();
  const daysLeft = active ? Math.max(1, Math.ceil((endsAt.getTime() - now.getTime()) / DAY)) : 0;
  return { days: policy.days, startsAt, endsAt, active, daysLeft };
}
