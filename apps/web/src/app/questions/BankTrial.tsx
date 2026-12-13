"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Glyph } from "../../components/SubjectIcon";
import { subjectName } from "../../content/subject-names";
import { apiFetch } from "../../lib/api";
import { toPersianDigits } from "../../lib/format";
import { OUTSIDE_1406_SUBJECTS, SYLLABUS } from "../../lib/syllabus";
import "./bank-trial.css";

/**
 * GET /questions/trial: the free trial of the whole bank (apps/api access/bank-trial.ts),
 * plus `paidSubjects` for signed-in students so owned single-subject banks show as active
 * rather than displaying a misleading free-trial upsell banner.
 */
export type BankTrial =
  | { enabled: false; signedIn?: true; paidSubjects?: string[] }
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
      paidSubjects?: string[];
    };

const TRIAL_CACHE_TTL_MS = 5_000;
let pending: Promise<BankTrial | null> | null = null;
let cachedAt = 0;

/** Canonical paid subject codes currently active on this signed-in account. */
export function paidSubjectsOf(trial: BankTrial | null): string[] {
  if (!trial || !("paidSubjects" in trial) || !Array.isArray(trial.paidSubjects)) return [];
  return trial.paidSubjects;
}

const bankTitle = (code: string) => OUTSIDE_1406_SUBJECTS[code] ?? subjectName(code);
const bankHref = (code: string) => (SYLLABUS[code] ? `/questions/subjects/${encodeURIComponent(code)}` : `/questions?subject=${encodeURIComponent(code)}`);

/** The trial and paid-bank state as the API sees this visitor; refreshes across navigations and tab focus. */
export function useBankTrial(): BankTrial | null {
  const [trial, setTrial] = useState<BankTrial | null>(null);
  useEffect(() => {
    let live = true;
    const load = (force = false) => {
      const now = Date.now();
      if (force || !pending || now - cachedAt > TRIAL_CACHE_TTL_MS) {
        cachedAt = now;
        pending = apiFetch<BankTrial>("/questions/trial").catch(() => null);
      }
      void pending.then((value) => {
        if (live) setTrial(value);
      });
    };
    load();
    const again = () => load(true);
    const onFocus = () => load(true);
    window.addEventListener("kk-signed-in", again);
    window.addEventListener("focus", onFocus);
    return () => {
      live = false;
      window.removeEventListener("kk-signed-in", again);
      window.removeEventListener("focus", onFocus);
    };
  }, []);
  return trial;
}

const fa = (n: number) => toPersianDigits(n);
const endDate = (iso: string) =>
  new Intl.DateTimeFormat("fa-IR-u-ca-persian", { timeZone: "Asia/Tehran", day: "numeric", month: "long" }).format(new Date(iso));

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
 * A strip that says where the visitor stands with paid subject banks and the free trial:
 * - If `subjectCode` is passed and the user owns that subject's bank, confirms full paid access.
 * - On the bank index (no `subjectCode`), lists the user's owned subject banks as one-click chips.
 * - Otherwise shows the free-trial invitation or remaining trial days.
 */
export function BankTrialNote({
  trial,
  next = "/questions/subjects",
  compact = false,
  subjectCode,
  subjectTitle,
  totalSubjects,
}: {
  trial: BankTrial | null;
  next?: string;
  compact?: boolean;
  subjectCode?: string;
  subjectTitle?: string;
  totalSubjects?: number;
}) {
  if (!trial) return null;
  const paid = paidSubjectsOf(trial);

  if (subjectCode && paid.includes(subjectCode)) {
    return (
      <div className="bt-note" data-paid data-compact={compact || undefined}>
        <span className="bt-badge">
          <Glyph name="checkCircle" />
          فعال در حساب تو
        </span>
        <p>
          <strong>بانک سؤال {subjectTitle ?? bankTitle(subjectCode)} برایت فعال است.</strong>{" "}
          همهٔ تست‌ها، کلیدها، پاسخ‌های تشریحی و آزمون‌ساز این درس بدون محدودیت در دسترس توست.
        </p>
      </div>
    );
  }

  if (!subjectCode && paid.length > 0) {
    const ownsAll = Boolean(totalSubjects && paid.length >= totalSubjects);
    if (ownsAll) {
      return (
        <div className="bt-note" data-paid data-compact={compact || undefined}>
          <span className="bt-badge">
            <Glyph name="checkCircle" />
            بانک کامل فعال
          </span>
          <p>
            <strong>دسترسی کامل به کل بانک سؤال در حساب تو فعال است.</strong>{" "}
            همهٔ درس‌ها، پاسخ‌های تشریحی و آزمون‌ساز بدون محدودیت باز است.
          </p>
        </div>
      );
    }
    return (
      <div className="bt-note" data-paid data-compact={compact || undefined}>
        <span className="bt-badge">
          <Glyph name="checkCircle" />
          {fa(paid.length)} درس فعال
        </span>
        <p>
          <strong>بانک سؤال فعال در حساب تو:</strong>{" "}
          در این {paid.length === 1 ? "درس" : "درس‌ها"} همهٔ تست‌ها و پاسخ‌های تشریحی برایت باز است.
        </p>
        <div className="bt-chips">
          {paid.map((code) => (
            <Link key={code} href={bankHref(code)} className="bt-chip">
              {bankTitle(code)} ←
            </Link>
          ))}
        </div>
      </div>
    );
  }

  if (!trial.enabled || trial.questionPercent === 0) return null;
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
        <Link className="ds-btn ds-btn-primary ds-btn-sm" href={`/login?next=${encodeURIComponent(next)}`} rel="nofollow">
          شروع {fa(trial.days)} روز رایگان
        </Link>
      </div>
    );
  }
  if (!trial.active) return null;
  return (
    <div className="bt-note" data-on data-compact={compact || undefined}>
      <span className="bt-badge tnum">
        <Glyph name="bolt" />
        {fa(trial.daysLeft)} روز مانده
      </span>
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
    return (
      {
        text: `با ورود به حساب، ${scope} به مدت ${fa(trial.days)} روز رایگان (${showSolutions ? "همراه با کلید و پاسخ تشریحی" : "همراه با کلید"}) برایت باز می‌شود.`,
        action: { href: "/login?next=/questions/subjects", label: `شروع ${fa(trial.days)} روز رایگان` },
      }
    );
  }
  if (trial.active) {
    return {
      text: `در دورهٔ رایگان ${fa(trial.days)} روزه به ${scope} دسترسی داری؛ برای ${showSolutions ? "همهٔ سؤال‌ها" : "همهٔ سؤال‌ها و پاسخ تشریحی"}، نسخهٔ پولی بانک را تهیه کن.`,
    };
  }
  return { text: `دورهٔ ${fa(trial.days)} روزهٔ رایگان بانک برای این حساب تمام شده است.` };
}
