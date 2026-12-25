"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { toPersianDigits } from "../../lib/format";

type ConvertMode = "quick" | "courses";

interface ApplyCourseRow {
  id: string;
  name: string;
  credits: number;
  grade20: number;
}

interface SavedConvertState {
  mode: ConvertMode;
  gpa20: number;
  germanMinPass: 10 | 12;
  rows: ApplyCourseRow[];
}

const STORAGE_KEY = "kc_gpa_convert_v1";

const DEFAULT_APPLY_ROWS: ApplyCourseRow[] = [
  { id: "c1", name: "ساختمان داده‌ها", credits: 3, grade20: 18.5 },
  { id: "c2", name: "طراحی الگوریتم‌ها", credits: 3, grade20: 17.0 },
  { id: "c3", name: "سیستم‌های عامل", credits: 3, grade20: 16.5 },
  { id: "c4", name: "معماری کامپیوتر", credits: 3, grade20: 15.25 },
  { id: "c5", name: "هوش مصنوعی", credits: 3, grade20: 18.0 },
  { id: "c6", name: "ریاضی عمومی ۲", credits: 3, grade20: 13.5 },
  { id: "c7", name: "پایگاه داده‌ها", credits: 3, grade20: 17.25 },
  { id: "c8", name: "شبکه‌های کامپیوتری", credits: 3, grade20: 16.0 },
];

/** WES Iran course-level conversion scale (commonly applied for Iranian universities) */
function wesPointsForCourse(grade20: number): { points: number; letter: string } {
  if (grade20 >= 16) return { points: 4.0, letter: "A" };
  if (grade20 >= 14) return { points: 3.0, letter: "B" };
  if (grade20 >= 12) return { points: 2.0, letter: "C" };
  if (grade20 >= 10) return { points: 1.0, letter: "D" };
  return { points: 0.0, letter: "F" };
}

/** Fine-grained Scholaro / Plus-Minus US scale for Iranian transcripts */
function plusMinusPointsForCourse(grade20: number): { points: number; letter: string } {
  if (grade20 >= 17) return { points: 4.0, letter: "A" };
  if (grade20 >= 16) return { points: 3.7, letter: "A-" };
  if (grade20 >= 15) return { points: 3.3, letter: "B+" };
  if (grade20 >= 14) return { points: 3.0, letter: "B" };
  if (grade20 >= 13) return { points: 2.7, letter: "B-" };
  if (grade20 >= 12) return { points: 2.3, letter: "C+" };
  if (grade20 >= 11) return { points: 2.0, letter: "C" };
  if (grade20 >= 10) return { points: 1.0, letter: "D" };
  return { points: 0.0, letter: "F" };
}

/** Modified Bavarian Formula for German universities */
function germanBavarian(gpa20: number, minPass: number): number {
  if (gpa20 <= minPass) return 4.0;
  const raw = 1 + (3 * (20 - gpa20)) / (20 - minPass);
  return Math.min(4.0, Math.max(1.0, raw));
}

function germanBandLabel(g: number): string {
  if (g <= 1.5) return "Sehr Gut (بسیار عالی — رقابتی برای TU Munich / RWTH)";
  if (g <= 2.5) return "Gut (خوب — واجد شرایط اکثریت دانشگاه‌های آلمان)";
  if (g <= 3.5) return "Befriedigend (متوسط)";
  return "Ausreichend (حداقل قبولی)";
}

function ukClassLabel(gpa20: number): string {
  if (gpa20 >= 17) return "First-Class Honours (1st)";
  if (gpa20 >= 15) return "Upper Second-Class (2:1)";
  if (gpa20 >= 13) return "Lower Second-Class (2:2)";
  if (gpa20 >= 10) return "Third-Class / Pass";
  return "Fail";
}

/** Realistic quick-mode WES estimate curve from cumulative 20-scale GPA */
function quickWesEstimate(gpa20: number): number {
  if (gpa20 >= 17.5) return 4.0;
  if (gpa20 >= 16) return 3.6 + ((gpa20 - 16) / 1.5) * 0.4;
  if (gpa20 >= 14) return 3.0 + ((gpa20 - 14) / 2) * 0.6;
  if (gpa20 >= 12) return 2.2 + ((gpa20 - 12) / 2) * 0.8;
  if (gpa20 >= 10) return 1.2 + ((gpa20 - 10) / 2) * 1.0;
  return 0;
}

const fa2 = (n: number) => toPersianDigits(n.toFixed(2));
const en2 = (n: number) => n.toFixed(2);

export function GpaConvertClient() {
  const [mode, setMode] = useState<ConvertMode>("quick");
  const [gpa20, setGpa20] = useState<number>(16.5);
  const [germanMinPass, setGermanMinPass] = useState<10 | 12>(10);
  const [rows, setRows] = useState<ApplyCourseRow[]>(DEFAULT_APPLY_ROWS);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<SavedConvertState>;
      if (parsed.mode === "quick" || parsed.mode === "courses") setMode(parsed.mode);
      if (typeof parsed.gpa20 === "number" && parsed.gpa20 >= 0 && parsed.gpa20 <= 20) setGpa20(parsed.gpa20);
      if (parsed.germanMinPass === 10 || parsed.germanMinPass === 12) setGermanMinPass(parsed.germanMinPass);
      if (Array.isArray(parsed.rows) && parsed.rows.length > 0) setRows(parsed.rows);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      const payload: SavedConvertState = { mode, gpa20, germanMinPass, rows };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
  }, [mode, gpa20, germanMinPass, rows]);

  const courseCalc = useMemo(() => {
    const valid = rows.filter((r) => r.credits > 0);
    const totalCredits = valid.reduce((s, r) => s + r.credits, 0) || 1;
    const avg20 = valid.reduce((s, r) => s + r.credits * r.grade20, 0) / totalCredits;
    const wesGpa = valid.reduce((s, r) => s + r.credits * wesPointsForCourse(r.grade20).points, 0) / totalCredits;
    const pmGpa = valid.reduce((s, r) => s + r.credits * plusMinusPointsForCourse(r.grade20).points, 0) / totalCredits;
    return { totalCredits, avg20, wesGpa, pmGpa };
  }, [rows]);

  const effective20 = mode === "quick" ? gpa20 : courseCalc.avg20;
  const linear4 = Math.min(4, Math.max(0, effective20 / 5));
  const wes4 = mode === "quick" ? quickWesEstimate(gpa20) : courseCalc.wesGpa;
  const pm4 = mode === "quick" ? Math.min(4, Math.max(0, wes4 - 0.12)) : courseCalc.pmGpa;
  const german = germanBavarian(effective20, germanMinPass);
  const pct100 = (effective20 / 20) * 100;
  const ukClass = ukClassLabel(effective20);

  const updateRow = (id: string, patch: Partial<ApplyCourseRow>) => {
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const addRow = () => {
    setRows((prev) => [
      ...prev,
      { id: `c-${Date.now()}`, name: `درس جدید ${toPersianDigits(String(prev.length + 1))}`, credits: 3, grade20: 16.5 },
    ]);
  };

  const removeRow = (id: string) => {
    setRows((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  };

  const copyReport = async () => {
    const lines = [
      `گزارش تبدیل معدل ایران به GPA بین‌المللی (${mode === "quick" ? "حالت سریع" : "درس‌به‌درس WES"})`,
      `معدل ایران (از ۲۰): ${fa2(effective20)} / ۲۰ (${fa2(pct100)}٪)`,
      `تخمین GPA 4.0 به روش WES (آمریکا/کانادا): ${en2(wes4)} / 4.00`,
      `مقیاس دقیق A/A-/B+ (آمریکا): ${en2(pm4)} / 4.00`,
      `فرمول خطی ساده (÷ ۵): ${en2(linear4)} / 4.00`,
      `نمرهٔ آلمانی (Modified Bavarian, Nmin=${germanMinPass}): ${en2(german)} (${germanBandLabel(german)})`,
      `معادل انگلستان (UK): ${ukClass}`,
      "تبدیل‌شده در ابزار رایگان کنکور کامپیوتر: https://kunkurcomputer.ir/gpa-convert",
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
    <div className="gcv-app">
      <section className="gcv-card" aria-label="انتخاب روش تبدیل معدل">
        <div className="gcv-top">
          <div className="gcv-tabs" role="tablist" aria-label="روش محاسبه">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "quick"}
              className={`gcv-tab ${mode === "quick" ? "gcv-tab-active" : ""}`}
              onClick={() => setMode("quick")}
            >
              تبدیل سریع (معدل کل از ۲۰)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "courses"}
              className={`gcv-tab ${mode === "courses" ? "gcv-tab-active" : ""}`}
              onClick={() => setMode("courses")}
            >
              تبدیل دقیق درس‌به‌درس WES (توصیه‌شده)
            </button>
          </div>
          <div className="gcv-actions">
            <button type="button" className="gcv-btn-sec" onClick={copyReport}>
              {copied ? "✓ نتیجه کپی شد" : "کپی گزارش اپلای"}
            </button>
            <button type="button" className="gcv-btn-sec" onClick={() => window.print()}>
              چاپ / PDF
            </button>
          </div>
        </div>

        {mode === "quick" ? (
          <div className="gcv-quick-controls">
            <label className="gcv-field">
              <span>معدل کل ایران (از ۲۰): <strong>{fa2(gpa20)}</strong></span>
              <div className="gcv-slider-row">
                <input
                  type="range"
                  min={10}
                  max={20}
                  step={0.05}
                  value={gpa20}
                  onChange={(e) => setGpa20(Number(e.target.value))}
                />
                <input
                  type="number"
                  min={0}
                  max={20}
                  step={0.05}
                  className="gcv-num-box"
                  value={gpa20}
                  onChange={(e) => setGpa20(Math.min(20, Math.max(0, Number(e.target.value) || 0)))}
                />
              </div>
            </label>

            <div className="gcv-presets">
              <span>نمونه معدل‌ها:</span>
              {[14.5, 15.5, 16.5, 17.5, 18.5].map((val) => (
                <button key={val} type="button" className="gcv-chip" onClick={() => setGpa20(val)}>
                  {fa2(val)}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="gcv-courses-wrap">
            <div className="gcv-courses-head">
              <p>
                در ارزیابی واقعی <strong>WES</strong> هر درس به‌صورت جداگانه به حروف تبدیل می‌شود (۱۶ تا ۲۰ = A = 4.0،
                ۱۴ تا ۱۵٫۹۹ = B = 3.0، ۱۲ تا ۱۳٫۹۹ = C = 2.0، ۱۰ تا ۱۱٫۹۹ = D = 1.0)؛ به همین دلیل GPA نهایی معمولاً از
                تقسیم خطی بر ۵ بالاتر درمی‌آید!
              </p>
              <button type="button" className="gcv-btn-primary" onClick={addRow}>
                + افزودن درس
              </button>
            </div>
            <div className="gcv-rows">
              {rows.map((row) => {
                const wes = wesPointsForCourse(row.grade20);
                const pm = plusMinusPointsForCourse(row.grade20);
                return (
                  <div key={row.id} className="gcv-row">
                    <input
                      type="text"
                      className="gcv-input-name"
                      value={row.name}
                      aria-label="نام درس"
                      onChange={(e) => updateRow(row.id, { name: e.target.value })}
                    />
                    <label className="gcv-mini">
                      <span>واحد</span>
                      <select
                        value={row.credits}
                        onChange={(e) => updateRow(row.id, { credits: Number(e.target.value) })}
                      >
                        {[1, 2, 3, 4].map((c) => (
                          <option key={c} value={c}>
                            {toPersianDigits(String(c))}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="gcv-mini">
                      <span>نمره</span>
                      <input
                        type="number"
                        min={0}
                        max={20}
                        step={0.25}
                        value={row.grade20}
                        onChange={(e) =>
                          updateRow(row.id, { grade20: Math.min(20, Math.max(0, Number(e.target.value) || 0)) })
                        }
                      />
                    </label>
                    <span className="gcv-letter-pill" dir="ltr">
                      WES: {wes.letter} ({en2(wes.points)})
                    </span>
                    <span className="gcv-letter-sub" dir="ltr">
                      ±: {pm.letter} ({en2(pm.points)})
                    </span>
                    <button
                      type="button"
                      className="gcv-del"
                      onClick={() => removeRow(row.id)}
                      aria-label={`حذف ${row.name}`}
                    >
                      ✕
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="gcv-german-opt">
          <span>حداقل نمرهٔ قبولی در فرمول آلمانی (Bavarian Nmin):</span>
          <button
            type="button"
            className={`gcv-chip ${germanMinPass === 10 ? "gcv-chip-active" : ""}`}
            onClick={() => setGermanMinPass(10)}
          >
            کارشناسی (۱۰ از ۲۰)
          </button>
          <button
            type="button"
            className={`gcv-chip ${germanMinPass === 12 ? "gcv-chip-active" : ""}`}
            onClick={() => setGermanMinPass(12)}
          >
            کارشناسی ارشد (۱۲ از ۲۰)
          </button>
        </div>
      </section>

      {/* Output KPI Cards */}
      <section className="gcv-kpis" aria-label="نتایج معادل‌سازی بین‌المللی">
        <div className="gcv-kpi gcv-kpi-primary">
          <span className="gcv-kpi-label">GPA 4.0 به روش WES (آمریکا و کانادا)</span>
          <strong className="gcv-kpi-val" dir="ltr">
            {en2(wes4)} <small>/ 4.00</small>
          </strong>
          <span className="gcv-kpi-hint">
            +{en2(Math.max(0, wes4 - linear4))} امتیاز بیشتر از تقسیم خطی ساده ({en2(linear4)})
          </span>
        </div>

        <div className="gcv-kpi gcv-kpi-indigo">
          <span className="gcv-kpi-label">نمرهٔ آلمانی (Modified Bavarian)</span>
          <strong className="gcv-kpi-val" dir="ltr">
            {en2(german)} <small>(۱ بهترین)</small>
          </strong>
          <span className="gcv-kpi-hint">{germanBandLabel(german)}</span>
        </div>

        <div className="gcv-kpi">
          <span className="gcv-kpi-label">مقیاس دقیق A/A-/B+ (آمریکا)</span>
          <strong className="gcv-kpi-val" dir="ltr">
            {en2(pm4)} <small>/ 4.00</small>
          </strong>
          <span className="gcv-kpi-hint">فرمول خطی خام (÷ ۵): {en2(linear4)} / 4.00</span>
        </div>

        <div className="gcv-kpi">
          <span className="gcv-kpi-label">معادل درصدی و انگلستان (UK)</span>
          <strong className="gcv-kpi-val" dir="ltr">
            {fa2(pct100)}٪
          </strong>
          <span className="gcv-kpi-hint" dir="ltr">
            {ukClass}
          </span>
        </div>
      </section>

      <div className="gcv-tip-box">
        <strong>نکتهٔ طلایی برای CV و ایمیل به استاد (اپلای کامپیوتر):</strong> هرگز معدل ایران را با تقسیم خطی بر ۵ در
        رزومه ننویس (مثلاً ۱۶٫۵ را ۳٫۳۰ ننویس!). یا معدل اصلی را به‌شکل <code dir="ltr">{en2(effective20)} / 20</code>{" "}
        بنویس یا در کنار آن خروجی <code dir="ltr">WES GPA: {en2(wes4)} / 4.0</code> را ذکر کن.
      </div>

      <div className="gcv-bridges">
        <Link href="/apply">بانک آمار واقعی اپلای (۱٬۱۳۶ تصمیم و ۵۰ دانشگاه) ←</Link>
        <Link href="/term-gpa">محاسبه‌گر معدل ترم و هدف‌گذاری معدل کل ←</Link>
        <Link href="/gpa-calculator">محاسبه‌گر اثر ۲۰٪ معدل در کنکور ارشد ایران ←</Link>
        <Link href="/guides/master-computer-careers-and-apply-by-specialization">مقایسهٔ اپلای و بازار کار گرایش‌های کامپیوتر ←</Link>
        <Link href="/students">مرجع جامع دانشجویان کامپیوتر ←</Link>
      </div>
    </div>
  );
}
