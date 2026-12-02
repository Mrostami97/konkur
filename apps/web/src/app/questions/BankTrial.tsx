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
  | {
      enabled: true;
      signedIn: false;
      days: number;
      questionPercent?: number;
      maxQuestionsPerSubject?: number | null;
      showSolutions?: boolean;
    }
  | {
      enabled: true;
      signedIn: true;
      days: number;
      active: boolean;
      daysLeft: number;
      startsAt: string;
      endsAt: string;
      questionPercent?: number;
      maxQuestionsPerSubject?: number | null;
      showSolutions?: boolean;
    };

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

function trialShare(trial: Extract<BankTrial, { enabled: true }>) {
  const pct = trial.questionPercent ?? 50;
  const cap = trial.maxQuestionsPerSubject ?? null;
  const showSolutions = Boolean(trial.showSolutions);

  const scope =
    pct >= 100 && !cap
      ? "همهٔ سؤال‌های هر درس"
      : pct === 50 && !cap
        ? "نیمی از سؤال‌های هر درس"
        : pct >= 100 && cap
          ? `تا ${fa(cap)} سؤال از هر درس`
          : cap
            ? `${fa(pct)}٪ سؤال‌های هر درس (تا سقف ${fa(cap)} سؤال)`
            : `${fa(pct)}٪ سؤال‌های هر درس`;

  const headline =
    pct >= 100 && !cap
      ? `کل بانک تست، ${fa(trial.days)} روز رایگان.`
      : pct === 50 && !cap
        ? `نیمی از بانک تست، ${fa(trial.days)} روز رایگان.`
        : pct >= 100 && cap
          ? `تا ${fa(cap)} تست رایگان در هر درس، به مدت ${fa(trial.days)} روز.`
          : `${fa(pct)}٪ بانک تست، ${fa(trial.days)} روز رایگان.`;

  const isFullBank = pct >= 100 && !cap;
  return { pct, cap, showSolutions, scope, headline, isFullBank };
}

/**
 * A strip that says where the visitor stands with the free trial: an invitation
 * for a visitor, the days left for an account in it, nothing once it is over
 * (the locked questions then offer the bank for sale). `next` is where signing
 * in returns to.
 */
export function BankTrialNote({ trial, next = "/questions/subjects", compact = false }: { trial: BankTrial | null; next?: string; compact?: boolean }) {
  if (!trial || !trial.enabled || trial.questionPercent === 0) return null;
  const { scope, headline, showSolutions, isFullBank } = trialShare(trial);
  if (!trial.signedIn) {
    return (
      <div className="bt-note" data-compact={compact || undefined}>
        <span className="bt-badge tnum">{fa(trial.days)} روز رایگان</span>
        <p>
          <strong>{headline}</strong>{" "}
          {showSolutions
            ? `با شمارهٔ موبایلت وارد شو؛ ${scope} همراه با کلید، پاسخ تشریحی و آزمون تا ${fa(trial.days)} روز برایت باز می‌شود.`
            : `با شمارهٔ موبایلت وارد شو؛ ${scope} همراه با کلید و آزمون تا ${fa(trial.days)} روز برایت باز می‌شود. پاسخ تشریحی در نسخهٔ پولی نمایش داده می‌شود.`}
        </p>
        <Link className="ds-btn ds-btn-primary ds-btn-sm" href={`/login?next=${encodeURIComponent(next)}`}>شروع {fa(trial.days)} روز رایگان</Link>
      </div>
    );
  }
  if (!trial.active) return null;
  return (
    <div className="bt-note" data-on data-compact={compact || undefined}>
      <span className="bt-badge tnum"><Glyph name="bolt" />{fa(trial.daysLeft)} روز مانده</span>
      <p>
        <strong>دورهٔ رایگان فعال است.</strong>{" "}
        {showSolutions
          ? isFullBank
            ? `تا ${endDate(trial.endsAt)} به همهٔ سؤال‌های هر درس همراه با کلید و پاسخ تشریحی دسترسی داری.`
            : `تا ${endDate(trial.endsAt)} به ${scope} همراه با کلید و پاسخ تشریحی دسترسی داری؛ برای باز شدن همهٔ سؤال‌ها، نسخهٔ پولی بانک تست را تهیه کن.`
          : `تا ${endDate(trial.endsAt)} به ${scope} همراه با کلید دسترسی داری؛ برای باز شدن همهٔ سؤال‌ها و پاسخ تشریحی، نسخهٔ پولی بانک تست را تهیه کن.`}
      </p>
    </div>
  );
}

/** One line for a locked question: what signing in or the trial would open. */
export function trialLockedLine(trial: BankTrial | null): { text: string; action?: { href: string; label: string } } | null {
  if (!trial || !trial.enabled || trial.questionPercent === 0) return null;
  const { scope, showSolutions } = trialShare(trial);
  if (!trial.signedIn) {
    return {
      text: `با ورود به حساب، ${scope} به مدت ${fa(trial.days)} روز رایگان (${showSolutions ? "همراه با کلید و پاسخ تشریحی" : "همراه با کلید"}) برایت باز می‌شود.`,
      action: { href: "/login?next=/questions/subjects", label: `شروع ${fa(trial.days)} روز رایگان` },
    };
  }
  if (trial.active) {
    return {
      text: `در دورهٔ رایگان ${fa(trial.days)} روزه به ${scope} دسترسی داری؛ برای ${showSolutions ? "همهٔ سؤال‌ها" : "همهٔ سؤال‌ها و پاسخ تشریحی"}، نسخهٔ پولی بانک را تهیه کن.`,
    };
  }
  return { text: `دورهٔ ${fa(trial.days)} روزهٔ رایگان بانک برای این حساب تمام شده است.` };
}
