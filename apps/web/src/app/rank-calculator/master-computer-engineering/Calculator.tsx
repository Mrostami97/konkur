"use client";

import { useEffect, useState } from "react";
import { Glyph } from "../../../components/SubjectIcon";
import { formatPersianNumber, toEnglishDigits, toPersianDigits } from "../../../lib/format";
import {
  PERCENT_MIN, SECTIONS_1406, average1406, percentFromAnswers, type Quota,
} from "../../../lib/rank-model";
import { RankCalculator } from "./RankCalculator";
import { Results1406 } from "./Results1406";

const STORAGE = "kunkur01:rank-calculator:1406:v1";
const sectionIcons = { language: "glyph", math: "matrix", specialty: "chip" } as const;
const counts = { questions: "کل سؤال‌ها", correct: "درست", wrong: "غلط" } as const;
type Field = keyof typeof counts;
type Row = Record<Field | "percent", string>;
type Mode = "percent" | "answers";
interface FormState {
  mode: Mode;
  rows: Row[];
  quota: Quota;
  gpa: string;
}

function emptyForm(): FormState {
  return {
    mode: "percent", quota: "free", gpa: "",
    rows: SECTIONS_1406.map(() => ({ percent: "", correct: "", wrong: "", questions: "" })),
  };
}

function restore(): FormState | null {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE) ?? "null");
    if (!saved || !Array.isArray(saved.rows) || saved.rows.length !== SECTIONS_1406.length ||
        typeof saved.gpa !== "string" || !["percent", "answers"].includes(saved.mode) ||
        !["free", "5_percent"].includes(saved.quota)) return null;
    return saved.rows.every((row: Row) => row && ["percent", ...Object.keys(counts)].every(
      (field) => typeof row[field as keyof Row] === "string",
    )) ? saved : null;
  } catch {
    return null;
  }
}

function normalize(raw: string) {
  return toPersianDigits(toEnglishDigits(raw).replace(/[−–]/g, "-").replace(/[.,،/]/g, "٫").replace(/[٪%\s\u200e\u200f]/g, ""));
}

function decimal(raw: string) {
  const value = toEnglishDigits(raw);
  return /^-?(?:\d+(?:\.\d*)?|\.\d+)$/.test(value) ? Number(value) : NaN;
}

function evaluate(row: Row, mode: Mode): { value: number | null; error?: string } {
  if (mode === "percent") {
    if (!row.percent) return { value: null };
    const value = decimal(row.percent);
    if (!Number.isFinite(value) || value < PERCENT_MIN || value > 100) {
      return { value: null, error: "درصدی بین منفی ۳۳٫۳۳ و ۱۰۰ بنویس." };
    }
    return { value };
  }
  const [total, right, wrong] = [row.questions, row.correct, row.wrong].map(toEnglishDigits);
  if ([total, right, wrong].some((v) => v && (!/^\d+$/.test(v) || !Number.isSafeInteger(Number(v))))) {
    return { value: null, error: "تعداد سؤال‌ها و پاسخ‌ها باید عدد صحیح و نامنفی باشد." };
  }
  if (!total || Number(total) < 1) {
    return { value: null, error: total || right || wrong ? "تعداد کل سؤال‌های این بسته را وارد کن." : undefined };
  }
  if (!right && !wrong) return { value: null };
  if (Number(right) + Number(wrong) > Number(total)) {
    return { value: null, error: "جمع درست و غلط از تعداد کل سؤال‌ها بیشتر است." };
  }
  return { value: percentFromAnswers(Number(right), Number(wrong), Number(total)) };
}

export function Calculator() {
  const [legacy, setLegacy] = useState(false);
  return (
    <>
      <div className="rc-periods" role="group" aria-label="ساختار آزمون">
        <button type="button" aria-pressed={!legacy} onClick={() => setLegacy(false)}>
          <Glyph name="spark" /> کنکور ۱۴۰۶
        </button>
        <button type="button" aria-pressed={legacy} onClick={() => setLegacy(true)}>
          <Glyph name="calendar" /> ۱۴۰۰ تا ۱۴۰۵
        </button>
      </div>
      {legacy ? (
        <>
          <p className="rc-archive-note">کارنامهٔ سال‌های قبل را با شش درصد و ضرایب چهار کد همان سال بررسی کن.</p>
          <RankCalculator />
        </>
      ) : <Form1406 />}
    </>
  );
}

function Form1406() {
  const [form, setForm] = useState(emptyForm);
  const [restored, setRestored] = useState(false);
  const [beforeSample, setBeforeSample] = useState<FormState | null>(null);
  const { rows, mode, quota, gpa } = form;

  useEffect(() => {
    const saved = restore();
    if (saved) setForm(saved);
    setRestored(true);
  }, []);

  useEffect(() => {
    if (!restored || beforeSample) return;
    try {
      if (!gpa && rows.every((row) => !Object.values(row).some(Boolean))) localStorage.removeItem(STORAGE);
      else localStorage.setItem(STORAGE, JSON.stringify(form));
    } catch { /* Private browsing still supports calculation. */ }
  }, [restored, beforeSample, form, gpa, rows]);

  const values = rows.map((row) => evaluate(row, mode));
  const gpaNumber = decimal(gpa);
  const validGpa = gpaNumber >= 10 && gpaNumber <= 20;
  const hasError = values.some((row) => row.error) || (!!gpa && !validGpa);
  const percents = values.map((row) => row.value ?? NaN);
  const average = average1406(percents);

  function edit(index: number, field: keyof Row, raw: string) {
    const next = normalize(raw);
    setForm({ ...form, rows: rows.map((row, i) => {
      if (i !== index) return row;
      // A manual percentage supersedes any counts that produced the old one.
      if (field === "percent") return { percent: next, questions: "", correct: "", wrong: "" };
      return { ...row, [field]: next };
    }) });
  }

  function switchMode(next: Mode) {
    if (next === mode) return;
    const nextRows = rows.map((row, i) => {
      const value = values[i].value;
      if (next === "answers" || (!row.correct && !row.wrong && !row.questions)) return row;
      return { ...row, percent: value === null ? "" : normalize(String(Math.round(value * 100) / 100)) };
    });
    setForm({ ...form, mode: next, rows: nextRows });
  }

  function toggleExample() {
    if (beforeSample) {
      setForm(beforeSample);
      setBeforeSample(null);
    } else {
      setBeforeSample(form);
      setForm({
        mode, quota, gpa: "۱۷٫۵",
        rows: ["۴", "۳", "۶"].map((correct, i) => ({
          percent: ["۳۰", "۲۰", "۵۰"][i], correct, wrong: "۳", questions: "۱۰",
        })),
      });
    }
  }

  return (
    <div className="rc-workspace">
      <form className="rc-entry" aria-labelledby="rc-input-title" onSubmit={(e) => e.preventDefault()}>
        <div className="rc-form-head">
          <h2 id="rc-input-title">{beforeSample ? "کارنامهٔ نمونه" : "کارنامهٔ من"}</h2>
          <div className="rc-form-actions">
            <button type="button" className="rc-link-btn" onClick={toggleExample}>
              <Glyph name="doc" />{beforeSample ? "بازگشت به کارنامه‌ام" : "پر کردن نمونه"}
            </button>
            {!beforeSample && (
              <button type="button" className="rc-link-btn" onClick={() => setForm(emptyForm())}>
                <Glyph name="restart" />پاک کردن
              </button>
            )}
          </div>
        </div>
        <fieldset className="rc-segment">
          <legend>شیوهٔ ورود نمره</legend>
          {(["percent", "answers"] as const).map((item) => (
            <label key={item} data-on={item === mode || undefined}>
              <input type="radio" name="rc-input-mode" className="sr-only" checked={item === mode} onChange={() => switchMode(item)} />
              {item === "percent" ? "درصد هر بسته" : "درست و غلط"}
            </label>
          ))}
        </fieldset>
        {beforeSample && <p className="rc-instruction">تغییرات نمونه روی کارنامه‌ات اثری ندارد. <button type="button" className="rc-link-btn" disabled={hasError || !validGpa || !Number.isFinite(average)} onClick={() => setBeforeSample(null)}>ذخیره به‌جای کارنامه‌ام</button></p>}
        {mode === "answers" && <p className="rc-instruction">تعداد سؤال‌های آزمون خودت را بنویس. هر سه غلط، یک درست را خنثی می‌کند. اگر فقط درست یا فقط غلط را بنویسی، دیگری صفر حساب می‌شود.</p>}
        {SECTIONS_1406.map(({ key, title, subjects, weight }, i) => {
          const { value, error } = values[i];
          const description = error ? `error-${key}` : `about-${key}`;
          return (
            <div className="rc-subject" key={key} data-section={key}>
              <div className="rc-subject-top">
                <span className="rc-glyph"><Glyph name={sectionIcons[key]} /></span>
                <strong>{title}</strong>
                <span className="rc-weight">ضریب {toPersianDigits(weight)}</span>
                {mode === "percent" ? (
                  <label className="rc-value">
                    <span className="sr-only">درصد {title}</span>
                    <input dir="ltr" inputMode="decimal" autoComplete="off" placeholder="—" maxLength={9}
                      value={rows[i].percent} onChange={(e) => edit(i, "percent", e.target.value)}
                      aria-invalid={!!error} aria-describedby={description} />
                    <span aria-hidden="true">٪</span>
                  </label>
                ) : <output className="rc-output" aria-label={`درصد ${title}`}>{value === null ? "—" : `${formatPersianNumber(value, { maximumFractionDigits: 2 })}٪`}</output>}
              </div>
              <p id={`about-${key}`}>{subjects}</p>
              {mode === "answers" ? (
                <div className="rc-counts">
                  {(Object.keys(counts) as Field[]).map((field) => (
                    <label key={field}>{counts[field]}
                      <input dir="ltr" inputMode="numeric" autoComplete="off" placeholder="—" maxLength={6}
                        aria-label={`${counts[field]} ${title}`} aria-invalid={!!error} aria-describedby={description}
                        value={rows[i][field]} onChange={(e) => edit(i, field, e.target.value)} />
                    </label>
                  ))}
                </div>
              ) : (
                <input className="rc-slider" type="range" dir="ltr" min={-33} max={100} step={1}
                  aria-label={`تنظیم درصد ${title}`} aria-valuetext={value === null ? "تعیین نشده" : `${toPersianDigits(value)} درصد`}
                  value={Math.round(value ?? 0)} onChange={(e) => edit(i, "percent", e.target.value)}
                  style={{ backgroundSize: `${value === null ? 0 : (Math.round(value) + 33) / 133 * 100}% 4px, 100% 4px` }} />
              )}
              {error && <div className="rc-box-error" id={description} role="alert">{error}</div>}
            </div>
          );
        })}
        <div className="rc-person">
          <label>معدل کارشناسی
            <input dir="ltr" inputMode="decimal" autoComplete="off" maxLength={6} placeholder="مثلاً ۱۷٫۵"
              value={gpa} onChange={(e) => setForm({ ...form, gpa: normalize(e.target.value) })}
              aria-invalid={!!gpa && !validGpa} aria-describedby={gpa && !validGpa ? "rc-gpa-error" : undefined} />
          </label>
          <label>سهمیه
            <select value={quota} onChange={(e) => setForm({ ...form, quota: e.target.value as Quota })}>
              <option value="free">آزاد</option>
              <option value="5_percent">۵٪ ایثارگران</option>
            </select>
          </label>
        </div>
        {gpa && !validGpa && <div className="rc-box-error" role="alert" id="rc-gpa-error">معدل را بین ۱۰ و ۲۰ وارد کن.</div>}
        <p className="rc-private"><Glyph name="lock" />محاسبه و ذخیرهٔ اطلاعات فقط در مرورگر خودت انجام می‌شود.</p>
        {Number.isFinite(average) && validGpa && <a className="button button-primary rc-jump" href="#rc-comparison">دیدن نتیجه ↓</a>}
      </form>
      <Results1406 {...{ percents, average, quota, hasError }} gpa={validGpa ? gpaNumber : null} sample={!!beforeSample} />
    </div>
  );
}
