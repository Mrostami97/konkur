"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { toPersianDigits } from "../../lib/format";

type DegreeLevel = "bs" | "ms";

interface TermCourseRow {
  id: string;
  name: string;
  credits: number;
  grade: number;
  dropped: boolean;
}

interface SavedTermGpaState {
  degree: DegreeLevel;
  prevGpa: number;
  prevCredits: number;
  targetCumGpa: number;
  futureCredits: number;
  rows: TermCourseRow[];
}

const STORAGE_KEY = "kc_term_gpa_v1";

const DEFAULT_ROWS: TermCourseRow[] = [
  { id: "r1", name: "ساختمان داده‌ها", credits: 3, grade: 17.5, dropped: false },
  { id: "r2", name: "مدارهای منطقی", credits: 3, grade: 16, dropped: false },
  { id: "r3", name: "جبر خطی کاربردی", credits: 3, grade: 15, dropped: false },
  { id: "r4", name: "ریاضی عمومی ۲", credits: 3, grade: 13.5, dropped: false },
  { id: "r5", name: "آزمایشگاه مدار منطقی", credits: 1, grade: 19, dropped: false },
  { id: "r6", name: "زبان تخصصی کامپیوتر", credits: 2, grade: 18, dropped: false },
  { id: "r7", name: "درس عمومی (معارف / ادبیات)", credits: 2, grade: 17, dropped: false },
];

const fa2 = (n: number) => toPersianDigits(n.toFixed(2));
const fa0 = (n: number) => toPersianDigits(String(Math.round(n)));

export function TermGpaClient() {
  const [degree, setDegree] = useState<DegreeLevel>("bs");
  const [prevGpa, setPrevGpa] = useState<number>(15.8);
  const [prevCredits, setPrevCredits] = useState<number>(54);
  const [targetCumGpa, setTargetCumGpa] = useState<number>(17.0);
  const [futureCredits, setFutureCredits] = useState<number>(36);
  const [rows, setRows] = useState<TermCourseRow[]>(DEFAULT_ROWS);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<SavedTermGpaState>;
      if (parsed.degree === "bs" || parsed.degree === "ms") setDegree(parsed.degree);
      if (typeof parsed.prevGpa === "number" && parsed.prevGpa >= 0 && parsed.prevGpa <= 20) setPrevGpa(parsed.prevGpa);
      if (typeof parsed.prevCredits === "number" && parsed.prevCredits >= 0 && parsed.prevCredits <= 200) setPrevCredits(parsed.prevCredits);
      if (typeof parsed.targetCumGpa === "number" && parsed.targetCumGpa >= 10 && parsed.targetCumGpa <= 20) setTargetCumGpa(parsed.targetCumGpa);
      if (typeof parsed.futureCredits === "number" && parsed.futureCredits >= 1 && parsed.futureCredits <= 140) setFutureCredits(parsed.futureCredits);
      if (Array.isArray(parsed.rows) && parsed.rows.length > 0) setRows(parsed.rows);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      const payload: SavedTermGpaState = {
        degree,
        prevGpa,
        prevCredits,
        targetCumGpa,
        futureCredits,
        rows,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
  }, [degree, prevGpa, prevCredits, targetCumGpa, futureCredits, rows]);

  const updateRow = (id: string, patch: Partial<TermCourseRow>) => {
    setRows((prev) => prev.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  };

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      { id: `r-${Date.now()}`, name: `درس جدید ${toPersianDigits(String(prev.length + 1))}`, credits: 3, grade: 16, dropped: false },
    ]);
  };

  const removeRow = (id: string) => {
    setRows((prev) => (prev.length > 1 ? prev.filter((row) => row.id !== id) : prev));
  };

  const applyPreset = (kind: "bs-avg" | "bs-drop" | "ms-term") => {
    if (kind === "bs-avg") {
      setDegree("bs");
      setPrevGpa(15.8);
      setPrevCredits(54);
      setTargetCumGpa(17.0);
      setFutureCredits(36);
      setRows(DEFAULT_ROWS);
    } else if (kind === "bs-drop") {
      setDegree("bs");
      setPrevGpa(13.2);
      setPrevCredits(36);
      setTargetCumGpa(14.5);
      setFutureCredits(36);
      setRows([
        { id: "d1", name: "سیستم‌های عامل", credits: 3, grade: 14.5, dropped: false },
        { id: "d2", name: "معماری کامپیوتر", credits: 3, grade: 13.0, dropped: false },
        { id: "d3", name: "معادلات دیفرانسیل (ریسک افتادن)", credits: 3, grade: 7.5, dropped: true },
        { id: "d4", name: "طراحی پایگاه داده", credits: 3, grade: 16.5, dropped: false },
        { id: "d5", name: "آزمایشگاه معماری", credits: 1, grade: 18.0, dropped: false },
        { id: "d6", name: "درس عمومی", credits: 2, grade: 17.5, dropped: false },
      ]);
    } else {
      setDegree("ms");
      setPrevGpa(16.4);
      setPrevCredits(9);
      setTargetCumGpa(17.5);
      setFutureCredits(12);
      setRows([
        { id: "m1", name: "الگوریتم‌های پیشرفته", credits: 3, grade: 17.5, dropped: false },
        { id: "m2", name: "یادگیری ماشین پیشرفته", credits: 3, grade: 18.0, dropped: false },
        { id: "m3", name: "سیستم‌های توزیع‌شده", credits: 3, grade: 16.0, dropped: false },
      ]);
    }
  };

  const calc = useMemo(() => {
    const probationLimit = degree === "bs" ? 12 : 14;
    const passLimit = degree === "bs" ? 10 : 12;

    const active = rows.filter((r) => !r.dropped && r.credits > 0);
    const activeCredits = active.reduce((s, r) => s + r.credits, 0);
    const activePoints = active.reduce((s, r) => s + r.credits * Math.min(20, Math.max(0, r.grade)), 0);
    const termGpa = activeCredits > 0 ? activePoints / activeCredits : 0;

    // Compare against keeping all rows (no emergency drop)
    const allCredits = rows.filter((r) => r.credits > 0).reduce((s, r) => s + r.credits, 0);
    const allPoints = rows
      .filter((r) => r.credits > 0)
      .reduce((s, r) => s + r.credits * Math.min(20, Math.max(0, r.grade)), 0);
    const rawTermGpa = allCredits > 0 ? allPoints / allCredits : 0;
    const dropGain = termGpa - rawTermGpa;

    const totalCreditsAfter = prevCredits + activeCredits;
    const newCumGpa =
      totalCreditsAfter > 0
        ? (prevGpa * prevCredits + activePoints) / totalCreditsAfter
        : termGpa;

    const failedCount = active.filter((r) => r.grade < passLimit).length;
    const droppedCount = rows.filter((r) => r.dropped).length;

    let statusTone: "excellent" | "safe" | "warn" | "danger" = "safe";
    let statusTitle = "وضعیت عادی و ایمن";
    let statusDetail =
      degree === "bs"
        ? "سقف مجاز انتخاب واحد ترم آینده ۲۰ واحد است."
        : "وضعیت آموزشی ارشد پایدار است (بالای کف ۱۴).";

    if (termGpa < probationLimit) {
      statusTone = "danger";
      statusTitle = `هشدار مشروطی (زیر ${fa0(probationLimit)})`;
      statusDetail =
        degree === "bs"
          ? "معدل ترم زیر ۱۲ باعث مشروطی و محدود شدن سقف واحد ترم بعد به ۱۴ واحد می‌شود. شبیه‌سازی حذف اضطراری ضعیف‌ترین درس را امتحان کن."
          : "در کارشناسی ارشد معدل زیر ۱۴ مشروطی محسوب می‌شود و افتادن زیر ۱۲ تکرار درس می‌خواهد.";
    } else if (degree === "bs" && termGpa >= 17) {
      statusTone = "excellent";
      statusTitle = "ممتاز · مجاز به اخذ ۲۴ واحد";
      statusDetail = "با معدل ترم ۱۷ به بالا در کارشناسی می‌توانی ترم آینده تا ۲۴ واحد برداری و در مسیر استعداد درخشان بمانی.";
    } else if (degree === "ms" && termGpa >= 17.5) {
      statusTone = "excellent";
      statusTitle = "ممتاز ارشد (رقابتی برای دکتری و اپلای)";
      statusDetail = "معدل بالای ۱۷٫۵ در کارشناسی ارشد امتیاز بالایی در مصاحبهٔ دکتری و اپلای ایجاد می‌کند.";
    } else if (termGpa < probationLimit + 1.2) {
      statusTone = "warn";
      statusTitle = "نزدیک مرز مشروطی (حاشیهٔ کم)";
      statusDetail = "فاصله با مرز مشروطی کمتر از ۱٫۲ نمره است؛ روی نمرات دروس ۳ واحدی تمرکز ویژه بگذار.";
    }

    // Goal solver: needed GPA over `futureCredits` to reach `targetCumGpa`
    const denom = Math.max(1, futureCredits);
    const neededFutureGpa =
      (targetCumGpa * (totalCreditsAfter + denom) - newCumGpa * totalCreditsAfter) / denom;

    return {
      probationLimit,
      passLimit,
      activeCredits,
      termGpa,
      rawTermGpa,
      dropGain,
      totalCreditsAfter,
      newCumGpa,
      failedCount,
      droppedCount,
      statusTone,
      statusTitle,
      statusDetail,
      neededFutureGpa,
    };
  }, [degree, prevGpa, prevCredits, targetCumGpa, futureCredits, rows]);

  const copySummary = async () => {
    const lines = [
      `گزارش محاسبهٔ معدل ترم و معدل کل (${degree === "bs" ? "کارشناسی" : "کارشناسی ارشد"})`,
      `معدل ترم جاری: ${fa2(calc.termGpa)} (${fa0(calc.activeCredits)} واحد مؤثر)`,
      `معدل کل جدید: ${fa2(calc.newCumGpa)} (مجموع ${fa0(calc.totalCreditsAfter)} واحد)`,
      `وضعیت آیین‌نامه‌ای: ${calc.statusTitle}`,
      `برای رسیدن به معدل کل ${fa2(targetCumGpa)} در ${fa0(futureCredits)} واحد آینده: حداقل معدل لازم ${
        calc.neededFutureGpa > 20 ? "بالای ۲۰ (نیازمند ترمیم یا افزایش واحد)" : fa2(Math.max(0, calc.neededFutureGpa))
      }`,
      "محاسبه‌شده با ابزار رایگان کنکور کامپیوتر: https://kunkurcomputer.ir/term-gpa",
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="tgp-app">
      {/* Top controls & presets */}
      <section className="tgp-card" aria-label="تنظیمات مقطع و سوابق قبلی">
        <div className="tgp-head-row">
          <div className="tgp-degree-toggle" role="group" aria-label="انتخاب مقطع">
            <button
              type="button"
              className={`tgp-deg-btn ${degree === "bs" ? "tgp-deg-active" : ""}`}
              onClick={() => setDegree("bs")}
            >
              کارشناسی (مرز مشروطی ۱۲ · قبولی ۱۰)
            </button>
            <button
              type="button"
              className={`tgp-deg-btn ${degree === "ms" ? "tgp-deg-active" : ""}`}
              onClick={() => setDegree("ms")}
            >
              کارشناسی ارشد (مرز مشروطی ۱۴ · قبولی ۱۲)
            </button>
          </div>
          <div className="tgp-actions">
            <button type="button" className="tgp-btn-sec" onClick={copySummary}>
              {copied ? "✓ گزارش کپی شد" : "کپی نتیجه"}
            </button>
            <button type="button" className="tgp-btn-sec" onClick={() => window.print()}>
              چاپ / PDF
            </button>
          </div>
        </div>

        <div className="tgp-presets">
          <span>سناریوی آماده:</span>
          <button type="button" className="tgp-chip" onClick={() => applyPreset("bs-avg")}>
            ترم ۳ کامپیوتر (۱۷ واحد)
          </button>
          <button type="button" className="tgp-chip" onClick={() => applyPreset("bs-drop")}>
            تست حذف اضطراری یک درس
          </button>
          <button type="button" className="tgp-chip" onClick={() => applyPreset("ms-term")}>
            ترم ۲ کارشناسی ارشد (۹ واحد)
          </button>
        </div>

        <div className="tgp-prev-grid">
          <label className="tgp-field">
            <span>معدل کل ترم‌های قبل (از ۲۰)</span>
            <input
              type="number"
              min={0}
              max={20}
              step={0.01}
              value={prevGpa}
              onChange={(e) => setPrevGpa(Math.min(20, Math.max(0, Number(e.target.value) || 0)))}
            />
          </label>
          <label className="tgp-field">
            <span>تعداد واحدهای گذراندهٔ قبلی (۰ برای ترم اولی‌ها)</span>
            <input
              type="number"
              min={0}
              max={200}
              step={1}
              value={prevCredits}
              onChange={(e) => setPrevCredits(Math.min(200, Math.max(0, Number(e.target.value) || 0)))}
            />
          </label>
        </div>
      </section>

      {/* Live KPIs */}
      <section className="tgp-kpis" aria-label="نتیجه زنده معدل">
        <div className="tgp-kpi">
          <span className="tgp-kpi-label">معدل ترم جاری</span>
          <strong className="tgp-kpi-val">{fa2(calc.termGpa)}</strong>
          <span className="tgp-kpi-hint">
            از {fa0(calc.activeCredits)} واحد مؤثر
            {calc.droppedCount > 0 && ` (${fa0(calc.droppedCount)} درس حذف اضطراری)`}
          </span>
        </div>

        <div className="tgp-kpi tgp-kpi-teal">
          <span className="tgp-kpi-label">معدل کل جدید پس از این ترم</span>
          <strong className="tgp-kpi-val">{fa2(calc.newCumGpa)}</strong>
          <span className="tgp-kpi-hint">مجموع {fa0(calc.totalCreditsAfter)} واحد گذرانده</span>
        </div>

        <div className={`tgp-kpi tgp-tone-${calc.statusTone}`}>
          <span className="tgp-kpi-label">وضعیت آیین‌نامه‌ای</span>
          <strong className="tgp-kpi-status">{calc.statusTitle}</strong>
          <span className="tgp-kpi-hint">{calc.statusDetail}</span>
        </div>
      </section>

      {calc.droppedCount > 0 && (
        <div className="tgp-drop-banner" role="status">
          <strong>اثر شبیه‌سازی حذف اضطراری:</strong> بدون حذف آن {fa0(calc.droppedCount)} درس، معدل ترم تو{" "}
          <strong>{fa2(calc.rawTermGpa)}</strong> می‌شد؛ با حذف اضطراری معدل ترم{" "}
          <strong>{calc.dropGain >= 0 ? `+${fa2(calc.dropGain)}` : fa2(calc.dropGain)}</strong> نمره تغییر می‌کند.
        </div>
      )}

      {/* Course list editor */}
      <section className="tgp-card" aria-label="جدول دروس ترم جاری">
        <div className="tgp-table-head">
          <h2>دروس ترم جاری (با شبیه‌ساز حذف اضطراری تک‌درس)</h2>
          <button type="button" className="tgp-btn-primary" onClick={addRow}>
            + افزودن درس
          </button>
        </div>

        <div className="tgp-rows">
          {rows.map((row) => {
            const isFailed = !row.dropped && row.grade < calc.passLimit;
            return (
              <div
                key={row.id}
                className={`tgp-row ${row.dropped ? "tgp-row-dropped" : ""} ${isFailed ? "tgp-row-failed" : ""}`}
              >
                <input
                  type="text"
                  className="tgp-input-name"
                  value={row.name}
                  aria-label="نام درس"
                  onChange={(e) => updateRow(row.id, { name: e.target.value })}
                />
                <label className="tgp-inline-field">
                  <span>واحد</span>
                  <select
                    value={row.credits}
                    onChange={(e) => updateRow(row.id, { credits: Number(e.target.value) })}
                  >
                    {[1, 2, 3, 4].map((c) => (
                      <option key={c} value={c}>
                        {fa0(c)}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="tgp-inline-field">
                  <span>نمره</span>
                  <input
                    type="number"
                    min={0}
                    max={20}
                    step={0.25}
                    value={row.grade}
                    onChange={(e) =>
                      updateRow(row.id, { grade: Math.min(20, Math.max(0, Number(e.target.value) || 0)) })
                    }
                  />
                </label>
                <button
                  type="button"
                  className={`tgp-drop-btn ${row.dropped ? "tgp-drop-btn-on" : ""}`}
                  onClick={() => updateRow(row.id, { dropped: !row.dropped })}
                  title="شبیه‌سازی حذف اضطراری این درس"
                >
                  {row.dropped ? "بازگرداندن درس" : "حذف اضطراری"}
                </button>
                <button
                  type="button"
                  className="tgp-del-btn"
                  onClick={() => removeRow(row.id)}
                  aria-label={`حذف سطر ${row.name}`}
                  title="پاک کردن سطر"
                >
                  ✕
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Cumulative Goal Solver */}
      <section className="tgp-card tgp-goal" aria-label="شبیه‌ساز هدف معدل کل">
        <h2>شبیه‌ساز هدف معدل کل (چطور به معدل ۱۷ یا کف اپلای برسم؟)</h2>
        <div className="tgp-goal-grid">
          <label className="tgp-field">
            <span>معدل کل هدف (مثلاً ۱۷٫۰۰ برای استعداد درخشان)</span>
            <input
              type="number"
              min={10}
              max={20}
              step={0.1}
              value={targetCumGpa}
              onChange={(e) => setTargetCumGpa(Math.min(20, Math.max(10, Number(e.target.value) || 17)))}
            />
          </label>
          <label className="tgp-field">
            <span>واحدهای باقی‌مانده در ترم‌های آینده</span>
            <input
              type="number"
              min={1}
              max={140}
              step={1}
              value={futureCredits}
              onChange={(e) => setFutureCredits(Math.min(140, Math.max(1, Number(e.target.value) || 18)))}
            />
          </label>
          <div className="tgp-goal-result">
            <span>حداقل معدل لازم در {fa0(futureCredits)} واحد آینده:</span>
            {calc.neededFutureGpa > 20 ? (
              <strong className="tgp-impossible">
                بالای ۲۰ ({fa2(calc.neededFutureGpa)}) — با این تعداد واحد از نظر ریاضی ناممکن است
              </strong>
            ) : calc.neededFutureGpa <= 0 ? (
              <strong className="tgp-achievable">هم‌اکنون به این هدف رسیده‌ای!</strong>
            ) : (
              <strong className={calc.neededFutureGpa >= 18.5 ? "tgp-hard" : "tgp-achievable"}>
                حداقل {fa2(calc.neededFutureGpa)} از ۲۰
              </strong>
            )}
          </div>
        </div>

        <div className="tgp-bridges">
          <Link href="/gpa-convert" className="tgp-bridge-link">
            تبدیل معدل {fa2(calc.newCumGpa)} به GPA 4.0 و WES برای اپلای ←
          </Link>
          <Link href="/gpa-calculator" className="tgp-bridge-link">
            محاسبهٔ اثر همین معدل (۲۰٪) در کنکور ارشد ۱۴۰۶ ←
          </Link>
          <Link href="/curriculum" className="tgp-bridge-link">
            چیدمان واحدهای ترم بعد در چارت درسی ←
          </Link>
        </div>
      </section>
    </div>
  );
}
