"use client";

import { useEffect, useMemo, useState } from "react";
import { toPersianDigits } from "../../lib/format";

type CalcTab = "written" | "final";
type PhdSetKey = "2354" | "2358" | "2247-cs" | "2247-bio";
type AdmissionMode = "educational-research" | "research-only";

interface PhdCalcState {
  setKey: PhdSetKey;
  english: number;
  math: number;
  specialized: number;
  csCore: number;
  csAdv: number;
  bioCore: number;
  admissionMode: AdmissionMode;
  writtenScaled: number;
  cvScore: number;
  interviewScore: number;
  proposalScore: number;
}

const STORAGE_KEY = "kc_phd_calc_v1";
const PHD_EXAM_MS = new Date("2027-02-05T08:00:00+03:30").getTime();

const DEFAULT_STATE: PhdCalcState = {
  setKey: "2354",
  english: 40,
  math: 45,
  specialized: 55,
  csCore: 50,
  csAdv: 45,
  bioCore: 50,
  admissionMode: "educational-research",
  writtenScaled: 68,
  cvScore: 60,
  interviewScore: 72,
  proposalScore: 70,
};

const SET_META: Record<
  PhdSetKey,
  {
    code: string;
    label: string;
    short: string;
    hasOfficialWeights: boolean;
    note: string;
  }
> = {
  "2354": {
    code: "۲۳۵۴",
    label: "مهندسی و علم کامپیوتر (۲۳۵۴)",
    short: "ضرایب رسمی ۱۴۰۶: زبان ۱ · ریاضیات ۵ · تخصصی ۵",
    hasOfficialWeights: true,
    note: "مطابق اطلاعیهٔ رسمی ۱۴۰۶، استعداد تحصیلی حذف شده و مجموع ضرایب آزمون کتبی ۱۱ است (ریاضیات و تخصصی هر کدام ۴۵٫۵٪ وزن کتبی را می‌سازند).",
  },
  "2358": {
    code: "۲۳۵۸",
    label: "مهندسی فناوری اطلاعات (۲۳۵۸)",
    short: "ضرایب رسمی ۱۴۰۶: زبان ۱ · ریاضیات ۵ · تخصصی ۵",
    hasOfficialWeights: true,
    note: "در مجموعهٔ ۲۳۵۸ زبان ضریب ۱، ریاضیات (گسسته + آمار) ضریب ۵ و ۶ درس تخصصی ضریب ۵ دارند؛ مجموع ضرایب ۱۱ است.",
  },
  "2247-cs": {
    code: "۲۲۴۷",
    label: "علوم کامپیوتر (۲۲۴۷ · ترکیب ۱+۲+۳)",
    short: "گروه ۱ (زبان) + گروه ۲ (پایه) + گروه ۳ (الگوریتم پیشرفته)",
    hasOfficialWeights: false,
    note: "جدول خلاصهٔ رسمی ۲۲۴۷، ترکیب گروه‌های ۱+۲+۳ را بدون ذکر ضریب جداگانه چاپ کرده است؛ در این شبیه‌ساز، وزن آزمایشی ۱-۴-۴ برای مقایسهٔ سناریو نمایش داده می‌شود و ملاک نهایی کارنامهٔ سنجش است.",
  },
  "2247-bio": {
    code: "۲۲۴۷",
    label: "بیوانفورماتیک (۲۲۴۷ · ترکیب ۱+۴)",
    short: "گروه ۱ (زبان) + گروه ۴ (زیست، آمار، الگوریتم و گسسته)",
    hasOfficialWeights: false,
    note: "مسیر بیوانفورماتیک مجموعهٔ ۲۲۴۷ از ترکیب گروه‌های ۱ و ۴ استفاده می‌کند؛ وزن آزمایشی ۱-۴ صرفاً برای برآورد تمرینی است و ملاک نهایی کارنامهٔ رسمی سنجش است.",
  },
};

function clampPct(value: number, min = -33.3, max = 100) {
  if (!Number.isFinite(value)) return 0;
  return Math.max(min, Math.min(max, value));
}

function fmt1(value: number) {
  return toPersianDigits(value.toFixed(1).replace(".", "٫"));
}

function fmt2(value: number) {
  return toPersianDigits(value.toFixed(2).replace(".", "٫"));
}

export function PhdScoreCalculator() {
  const [tab, setTab] = useState<CalcTab>("written");
  const [state, setState] = useState<PhdCalcState>(DEFAULT_STATE);
  const [daysLeft, setDaysLeft] = useState<number | null>(null);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<PhdCalcState>;
        if (parsed && typeof parsed === "object") {
          setState((prev) => ({ ...prev, ...parsed }));
        }
      }
    } catch {
      // Ignore storage errors cleanly.
    }
    const diff = Math.ceil((PHD_EXAM_MS - Date.now()) / 86_400_000);
    setDaysLeft(diff > 0 ? diff : 0);
  }, []);

  function patch(partial: Partial<PhdCalcState>) {
    setState((prev) => {
      const next = { ...prev, ...partial };
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore private-mode storage errors.
      }
      return next;
    });
  }

  const writtenResult = useMemo(() => {
    if (state.setKey === "2354" || state.setKey === "2358") {
      const totalWeight = 11;
      const weighted = (1 * state.english + 5 * state.math + 5 * state.specialized) / totalWeight;
      return {
        weighted,
        totalWeight,
        parts: [
          {
            label: "زبان انگلیسی",
            weight: 1,
            sharePct: (1 / totalWeight) * 100,
            liftPer10: (10 * 1) / totalWeight,
            pct: state.english,
          },
          {
            label: state.setKey === "2354" ? "ریاضیات (گسسته، آمار، جبر خطی)" : "ریاضیات (گسسته، آمار و احتمال)",
            weight: 5,
            sharePct: (5 / totalWeight) * 100,
            liftPer10: (10 * 5) / totalWeight,
            pct: state.math,
          },
          {
            label: state.setKey === "2354" ? "دروس تخصصی کامپیوتر (۷ درس)" : "دروس تخصصی IT (۶ درس)",
            weight: 5,
            sharePct: (5 / totalWeight) * 100,
            liftPer10: (10 * 5) / totalWeight,
            pct: state.specialized,
          },
        ],
      };
    }
    if (state.setKey === "2247-cs") {
      const totalWeight = 9;
      const weighted = (1 * state.english + 4 * state.csCore + 4 * state.csAdv) / totalWeight;
      return {
        weighted,
        totalWeight,
        parts: [
          { label: "گروه ۱ (زبان انگلیسی)", weight: 1, sharePct: (1 / totalWeight) * 100, liftPer10: (10 * 1) / totalWeight, pct: state.english },
          { label: "گروه ۲ (الگوریتم، منطق، ترکیبیات، جبر خطی عددی)", weight: 4, sharePct: (4 / totalWeight) * 100, liftPer10: (10 * 4) / totalWeight, pct: state.csCore },
          { label: "گروه ۳ (نظریهٔ الگوریتم پیشرفته)", weight: 4, sharePct: (4 / totalWeight) * 100, liftPer10: (10 * 4) / totalWeight, pct: state.csAdv },
        ],
      };
    }
    const totalWeight = 5;
    const weighted = (1 * state.english + 4 * state.bioCore) / totalWeight;
    return {
      weighted,
      totalWeight,
      parts: [
        { label: "گروه ۱ (زبان انگلیسی)", weight: 1, sharePct: (1 / totalWeight) * 100, liftPer10: (10 * 1) / totalWeight, pct: state.english },
        { label: "گروه ۴ (زیست، آمار، الگوریتم و گسسته)", weight: 4, sharePct: (4 / totalWeight) * 100, liftPer10: (10 * 4) / totalWeight, pct: state.bioCore },
      ],
    };
  }, [state]);

  const finalResult = useMemo(() => {
    if (state.admissionMode === "educational-research") {
      const writtenPart = state.writtenScaled * 0.5;
      const cvPart = state.cvScore * 0.2;
      const interviewPart = state.interviewScore * 0.3;
      return {
        total: writtenPart + cvPart + interviewPart,
        breakdown: [
          { label: "آزمون متمرکز کتبی سازمان سنجش (۵۰٪)", value: writtenPart, max: 50 },
          { label: "سوابق آموزشی، پژوهشی و فناوری (۲۰٪)", value: cvPart, max: 20 },
          { label: "مصاحبهٔ علمی و سنجش عملی دانشگاه (۳۰٪)", value: interviewPart, max: 30 },
        ],
      };
    }
    const writtenPart = state.writtenScaled * 0.3;
    const cvPart = state.cvScore * 0.2;
    const interviewPart = state.interviewScore * 0.3;
    const proposalPart = state.proposalScore * 0.2;
    return {
      total: writtenPart + cvPart + interviewPart + proposalPart,
      breakdown: [
        { label: "آزمون متمرکز کتبی سازمان سنجش (۳۰٪)", value: writtenPart, max: 30 },
        { label: "سوابق آموزشی و پژوهشی (۲۰٪)", value: cvPart, max: 20 },
        { label: "مصاحبهٔ علمی دانشگاه (۳۰٪)", value: interviewPart, max: 30 },
        { label: "تهیه و دفاع از طرح‌واره / پروپوزال (۲۰٪)", value: proposalPart, max: 20 },
      ],
    };
  }, [state]);

  const meta = SET_META[state.setKey];

  return (
    <section className="phd-tool" id="calculator" aria-labelledby="phd-calc-title">
      <div className="phd-tool-head">
        <div>
          <h2 id="phd-calc-title">محاسبه‌گر نمرهٔ کتبی و شبیه‌ساز قبولی دکتری ۱۴۰۶</h2>
          <p className="phd-sub">
            اثر دقیق هر بسته در میانگین وزنی ۱۴۰۶ و سهم آزمون کتبی در برابر رزومه و مصاحبه را محاسبه کن.
          </p>
        </div>
        <div className="phd-tabs" role="tablist" aria-label="حالت محاسبه‌گر دکتری">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "written"}
            className={`phd-tab${tab === "written" ? " phd-tab-active" : ""}`}
            onClick={() => setTab("written")}
          >
            میانگین وزنی کتبی (۱-۵-۵)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "final"}
            className={`phd-tab${tab === "final" ? " phd-tab-active" : ""}`}
            onClick={() => setTab("final")}
          >
            نمرهٔ کل نهایی (۵۰/۵۰)
          </button>
        </div>
      </div>

      {daysLeft !== null && (
        <div className="phd-countdown" aria-live="polite">
          <span>موعد رسمی آزمون کتبی دکتری ۱۴۰۶: <strong>جمعه ۱۶ بهمن ۱۴۰۵</strong></span>
          {daysLeft > 0 ? (
            <span className="phd-days-pill"><strong>{toPersianDigits(daysLeft)}</strong> روز باقی‌مانده</span>
          ) : (
            <span className="phd-days-pill">فصل ارزیابی و انتخاب رشتهٔ دکتری ۱۴۰۶</span>
          )}
        </div>
      )}

      {tab === "written" ? (
        <div className="phd-calc-grid">
          <div className="phd-inputs">
            <div className="phd-set-chips" role="group" aria-label="انتخاب مجموعهٔ امتحانی دکتری ۱۴۰۶">
              {(Object.keys(SET_META) as PhdSetKey[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  className={`phd-chip${state.setKey === key ? " phd-chip-active" : ""}`}
                  aria-pressed={state.setKey === key}
                  onClick={() => patch({ setKey: key })}
                >
                  {SET_META[key].label}
                </button>
              ))}
            </div>

            <p className="phd-set-note">{meta.short}</p>

            <label className="phd-field">
              <div className="phd-field-top">
                <span>زبان انگلیسی {meta.hasOfficialWeights ? "(ضریب ۱)" : "(گروه ۱)"}</span>
                <strong>{fmt1(state.english)}٪</strong>
              </div>
              <input
                type="range"
                min={-33}
                max={100}
                step={1}
                value={Math.round(state.english)}
                onChange={(e) => patch({ english: clampPct(Number(e.target.value)) })}
              />
            </label>

            {(state.setKey === "2354" || state.setKey === "2358") && (
              <>
                <label className="phd-field">
                  <div className="phd-field-top">
                    <span>
                      {state.setKey === "2354"
                        ? "ریاضیات: گسسته، آمار و جبر خطی (ضریب ۵)"
                        : "ریاضیات: گسسته و آمار و احتمال (ضریب ۵)"}
                    </span>
                    <strong>{fmt1(state.math)}٪</strong>
                  </div>
                  <input
                    type="range"
                    min={-33}
                    max={100}
                    step={1}
                    value={Math.round(state.math)}
                    onChange={(e) => patch({ math: clampPct(Number(e.target.value)) })}
                  />
                </label>

                <label className="phd-field">
                  <div className="phd-field-top">
                    <span>
                      {state.setKey === "2354"
                        ? "دروس تخصصی مهندسی و علم کامپیوتر (ضریب ۵)"
                        : "دروس تخصصی مهندسی فناوری اطلاعات (ضریب ۵)"}
                    </span>
                    <strong>{fmt1(state.specialized)}٪</strong>
                  </div>
                  <input
                    type="range"
                    min={-33}
                    max={100}
                    step={1}
                    value={Math.round(state.specialized)}
                    onChange={(e) => patch({ specialized: clampPct(Number(e.target.value)) })}
                  />
                </label>
              </>
            )}

            {state.setKey === "2247-cs" && (
              <>
                <label className="phd-field">
                  <div className="phd-field-top">
                    <span>گروه ۲: الگوریتم، منطق، ترکیبیات، جبر خطی عددی</span>
                    <strong>{fmt1(state.csCore)}٪</strong>
                  </div>
                  <input
                    type="range"
                    min={-33}
                    max={100}
                    step={1}
                    value={Math.round(state.csCore)}
                    onChange={(e) => patch({ csCore: clampPct(Number(e.target.value)) })}
                  />
                </label>
                <label className="phd-field">
                  <div className="phd-field-top">
                    <span>گروه ۳: نظریهٔ الگوریتم پیشرفته</span>
                    <strong>{fmt1(state.csAdv)}٪</strong>
                  </div>
                  <input
                    type="range"
                    min={-33}
                    max={100}
                    step={1}
                    value={Math.round(state.csAdv)}
                    onChange={(e) => patch({ csAdv: clampPct(Number(e.target.value)) })}
                  />
                </label>
              </>
            )}

            {state.setKey === "2247-bio" && (
              <label className="phd-field">
                <div className="phd-field-top">
                  <span>گروه ۴: زیست سلولی-مولکولی، آمار، الگوریتم و گسسته</span>
                  <strong>{fmt1(state.bioCore)}٪</strong>
                </div>
                <input
                  type="range"
                  min={-33}
                  max={100}
                  step={1}
                  value={Math.round(state.bioCore)}
                  onChange={(e) => patch({ bioCore: clampPct(Number(e.target.value)) })}
                />
              </label>
            )}
          </div>

          <div className="phd-output" aria-live="polite">
            <span className="phd-out-label">
              {meta.hasOfficialWeights ? "میانگین وزنی رسمی آزمون کتبی ۱۴۰۶" : "میانگین وزنی تمرینی (برآوردی)"}
            </span>
            <strong className="phd-out-big">{fmt2(writtenResult.weighted)}٪</strong>
            <p className="phd-out-note">{meta.note}</p>
            <div className="phd-breakdown">
              {writtenResult.parts.map((part) => (
                <div key={part.label} className="phd-b-row">
                  <div>
                    <strong>{part.label}</strong>
                    <small>
                      سهم از نمرهٔ کتبی: {fmt1(part.sharePct)}٪ · هر +۱۰٪ جهش ← +{fmt2(part.liftPer10)}٪ به میانگین کل
                    </small>
                  </div>
                  <span className="phd-b-val">{fmt1(part.pct)}٪</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="phd-calc-grid">
          <div className="phd-inputs">
            <div className="phd-set-chips" role="group" aria-label="شیوهٔ پذیرش دکتری">
              <button
                type="button"
                className={`phd-chip${state.admissionMode === "educational-research" ? " phd-chip-active" : ""}`}
                aria-pressed={state.admissionMode === "educational-research"}
                onClick={() => patch({ admissionMode: "educational-research" })}
              >
                آموزشی-پژوهشی (۵۰٪ کتبی + ۵۰٪ دانشگاه)
              </button>
              <button
                type="button"
                className={`phd-chip${state.admissionMode === "research-only" ? " phd-chip-active" : ""}`}
                aria-pressed={state.admissionMode === "research-only"}
                onClick={() => patch({ admissionMode: "research-only" })}
              >
                پژوهش‌محور (۳۰٪ کتبی + ۷۰٪ دانشگاه)
              </button>
            </div>

            <label className="phd-field">
              <div className="phd-field-top">
                <span>امتیاز تراز آزمون کتبی سنجش (از ۱۰۰)</span>
                <strong>{toPersianDigits(state.writtenScaled)}</strong>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={state.writtenScaled}
                onChange={(e) => patch({ writtenScaled: Number(e.target.value) })}
              />
            </label>

            <label className="phd-field">
              <div className="phd-field-top">
                <span>امتیاز سوابق آموزشی، معدل و مقالات (از ۱۰۰)</span>
                <strong>{toPersianDigits(state.cvScore)}</strong>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={state.cvScore}
                onChange={(e) => patch({ cvScore: Number(e.target.value) })}
              />
            </label>

            <label className="phd-field">
              <div className="phd-field-top">
                <span>امتیاز مصاحبهٔ علمی و دفاع از پایان‌نامه (از ۱۰۰)</span>
                <strong>{toPersianDigits(state.interviewScore)}</strong>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={state.interviewScore}
                onChange={(e) => patch({ interviewScore: Number(e.target.value) })}
              />
            </label>

            {state.admissionMode === "research-only" && (
              <label className="phd-field">
                <div className="phd-field-top">
                  <span>امتیاز طرح‌واره / پروپوزال پژوهشی (از ۱۰۰)</span>
                  <strong>{toPersianDigits(state.proposalScore)}</strong>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={state.proposalScore}
                  onChange={(e) => patch({ proposalScore: Number(e.target.value) })}
                />
              </label>
            )}
          </div>

          <div className="phd-output" aria-live="polite">
            <span className="phd-out-label">امتیاز ترکیبی نهایی (از ۱۰۰)</span>
            <strong className="phd-out-big">{fmt1(finalResult.total)} از ۱۰۰</strong>
            <p className="phd-out-note">
              بر پایهٔ قانون سنجش و پذیرش تحصیلات تکمیلی؛ ریزامتیازهای بخش دانشگاهی (مقاله، معدل، زبان و مصاحبه) توسط فراخوان هر دانشگاه تعیین می‌شود و در بسیاری از دانشگاه‌ها داشتن حدنصاب در مرحلهٔ مصاحبه الزامی است.
            </p>
            <div className="phd-breakdown">
              {finalResult.breakdown.map((item) => (
                <div key={item.label} className="phd-b-row">
                  <strong>{item.label}</strong>
                  <span className="phd-b-val">
                    {fmt1(item.value)} / {toPersianDigits(item.max)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
