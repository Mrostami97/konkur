"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Glyph } from "../../components/SubjectIcon";
import { apiFetch } from "../../lib/api";
import { toPersianDigits } from "../../lib/format";
import "./bank-trial.css";

/**
 * GET /questions/trial: the free trial of the whole bank (apps/api access/bank-trial.ts).
 * A visitor learns how many days signing up opens; an account sees its own window.
 */
export type BankTrial =
  | { enabled: false }
  | { enabled: true; signedIn: false; days: number }
  | { enabled: true; signedIn: true; days: number; active: boolean; daysLeft: number; startsAt: string; endsAt: string };

let pending: Promise<BankTrial | null> | null = null;

/** The trial as the API sees this visitor; null while loading or when the API cannot say. */
export function useBankTrial(): BankTrial | null {
  const [trial, setTrial] = useState<BankTrial | null>(null);
  useEffect(() => {
    let live = true;
    const load = () => {
      pending ??= apiFetch<BankTrial>("/questions/trial").catch(() => null);
      void pending.then((value) => { if (live) setTrial(value); });
    };
    load();
    // Signing in (also the Telegram auto sign-in) changes the answer.
    const again = () => { pending = null; load(); };
    window.addEventListener("kk-signed-in", again);
    return () => { live = false; window.removeEventListener("kk-signed-in", again); };
  }, []);
  return trial;
}

const fa = (n: number) => toPersianDigits(n);
const endDate = (iso: string) => new Intl.DateTimeFormat("fa-IR-u-ca-persian", { timeZone: "Asia/Tehran", day: "numeric", month: "long" }).format(new Date(iso));

/**
 * A strip that says where the visitor stands with the free trial: an invitation
 * for a visitor, the days left for an account in it, nothing once it is over
 * (the locked questions then offer the bank for sale). `next` is where signing
 * in returns to.
 */
export function BankTrialNote({ trial, next = "/questions/subjects", compact = false }: { trial: BankTrial | null; next?: string; compact?: boolean }) {
  if (!trial || !trial.enabled) return null;
  if (!trial.signedIn) {
    return (
      <div className="bt-note" data-compact={compact || undefined}>
        <span className="bt-badge tnum">{fa(trial.days)} روز رایگان</span>
        <p><strong>کل بانک تست، {fa(trial.days)} روز رایگان.</strong> با شمارهٔ موبایلت وارد شو؛ همهٔ درس‌ها، تمرین و آزمون از هر فصل برایت باز می‌شود.</p>
        <Link className="ds-btn ds-btn-primary ds-btn-sm" href={`/login?next=${encodeURIComponent(next)}`}>شروع {fa(trial.days)} روز رایگان</Link>
      </div>
    );
  }
  if (!trial.active) return null;
  return (
    <div className="bt-note" data-on data-compact={compact || undefined}>
      <span className="bt-badge tnum"><Glyph name="bolt" />{fa(trial.daysLeft)} روز مانده</span>
      <p><strong>کل بانک برایت باز است.</strong> دورهٔ رایگانت تا {endDate(trial.endsAt)} است؛ همهٔ درس‌ها، تمرین و آزمون از هر فصل.</p>
    </div>
  );
}

/** One line for a locked question: what signing in or the trial would open. */
export function trialLockedLine(trial: BankTrial | null): { text: string; action?: { href: string; label: string } } | null {
  if (!trial || !trial.enabled) return null;
  if (!trial.signedIn) return { text: `با ورود به حساب، ${fa(trial.days)} روز کل بانک برایت رایگان باز می‌شود.`, action: { href: "/login?next=/questions/subjects", label: `شروع ${fa(trial.days)} روز رایگان` } };
  if (!trial.active) return { text: `دورهٔ ${fa(trial.days)} روزهٔ رایگان بانک برای این حساب تمام شده است.` };
  return null;
}
