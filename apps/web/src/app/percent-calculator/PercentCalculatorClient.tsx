"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { formatPersianNumber, toPersianDigits } from "../../lib/format";

type ToolTab = "percent" | "target" | "pacing";
type TrackId = "master-1277" | "master-1276" | "master-1209" | "phd-2354";

interface SectionSpec {
  key: string;
  label: string;
  weight: number;
  defaultTotal: number;
  defaultRight: number;
  defaultWrong: number;
}

interface TrackSpec {
  id: TrackId;
  label: string;
  formulaNote: string;
  defaultMinutes: number;
  handoffHref: string;
  handoffLabel: string;
  sections: SectionSpec[];
}

const TRACKS: readonly TrackSpec[] = [
  {
    id: "master-1277",
    label: "ارشد مهندسی کامپیوتر ۱۴۰۶ (۱۲۷۷)",
    formulaNote: "ضرایب یکسان ۱۴۰۶: زبان (×۱)، ریاضیات (×۲)، دروس تخصصی (×۴) — مجموع ضرایب ۷",
    defaultMinutes: 210,
    handoffHref: "/rank-calculator/master-computer-engineering",
    handoffLabel: "تبدیل همین میانگین به بازهٔ رتبه در تخمین رتبه ۱۴۰۶ ←",
    sections: [
      { key: "lang", label: "زبان عمومی و تخصصی", weight: 1, defaultTotal: 25, defaultRight: 11, defaultWrong: 3 },
      { key: "math", label: "ریاضیات (گسسته، آمار، جبر خطی)", weight: 2, defaultTotal: 30, defaultRight: 10, defaultWrong: 3 },
      { key: "spec", label: "بستهٔ تخصصی (۷ درس ضریب ۴)", weight: 4, defaultTotal: 75, defaultRight: 36, defaultWrong: 6 },
    ],
  },
  {
    id: "master-1276",
    label: "ارشد فناوری اطلاعات ۱۴۰۶ (۱۲۷۶)",
    formulaNote: "ضرایب مجموعهٔ ۱۲۷۶: زبان (×۱)، ریاضیات گسسته و آمار (×۲)، دروس تخصصی IT (×۴) — مجموع ضرایب ۷",
    defaultMinutes: 210,
    handoffHref: "/guides/master-information-technology-1406",
    handoffLabel: "راهنمای کامل ارشد فناوری اطلاعات (کد ۱۲۷۶) ←",
    sections: [
      { key: "lang", label: "زبان عمومی و تخصصی", weight: 1, defaultTotal: 25, defaultRight: 11, defaultWrong: 3 },
      { key: "math", label: "ریاضیات (گسسته و آمار)", weight: 2, defaultTotal: 25, defaultRight: 9, defaultWrong: 3 },
      { key: "spec", label: "دروس تخصصی IT (شبکه، دیتابیس، OS...)", weight: 4, defaultTotal: 70, defaultRight: 34, defaultWrong: 6 },
    ],
  },
  {
    id: "master-1209",
    label: "ارشد علوم کامپیوتر ۱۴۰۶ (۱۲۰۹)",
    formulaNote: "ضرایب مجموعهٔ ۱۲۰۹: زبان (×۲)، ریاضیات (×۳)، دروس علوم کامپیوتر (×۴) — مجموع ضرایب ۹",
    defaultMinutes: 210,
    handoffHref: "/guides/master-computer-science-1406",
    handoffLabel: "راهنمای کامل ارشد علوم کامپیوتر (کد ۱۲۰۹) ←",
    sections: [
      { key: "lang", label: "زبان عمومی و تخصصی", weight: 2, defaultTotal: 30, defaultRight: 14, defaultWrong: 3 },
      { key: "math", label: "ریاضیات پایه و جبر خطی", weight: 3, defaultTotal: 30, defaultRight: 12, defaultWrong: 3 },
      { key: "spec", label: "اصول علوم کامپیوتر و نظریه", weight: 4, defaultTotal: 45, defaultRight: 22, defaultWrong: 3 },
    ],
  },
  {
    id: "phd-2354",
    label: "دکتری کامپیوتر / IT ۱۴۰۶ (۲۳۵۴ و ۲۳۵۸)",
    formulaNote: "ساختار ۱۴۰۶ بدون استعداد تحصیلی (GMAT): زبان (×۱)، ریاضیات (×۵)، تخصصی (×۵) — مجموع ضرایب ۱۱",
    defaultMinutes: 210,
    handoffHref: "/phd",
    handoffLabel: "شبیه‌ساز کامل کتبی + ۵۰/۵۰ مصاحبه در مرجع دکتری ۱۴۰۶ ←",
    sections: [
      { key: "lang", label: "زبان انگلیسی", weight: 1, defaultTotal: 30, defaultRight: 15, defaultWrong: 3 },
      { key: "math", label: "مجموعهٔ ریاضیات (ضریب ۵)", weight: 5, defaultTotal: 30, defaultRight: 14, defaultWrong: 3 },
      { key: "spec", label: "مجموعهٔ دروس تخصصی (ضریب ۵)", weight: 5, defaultTotal: 45, defaultRight: 22, defaultWrong: 3 },
    ],
  },
];

const TARGET_PRESETS = [
  { label: "هدف رتبه ۱ تا ۳۰ (میانگین ~۶۰٪)", targetPct: 60, total: 75 },
  { label: "هدف رتبه ۳۱ تا ۱۰۰ (میانگین ~۵۰٪)", targetPct: 50, total: 75 },
  { label: "هدف رتبه ۱۰۱ تا ۳۰۰ (میانگین ~۴۰٪)", targetPct: 40, total: 75 },
  { label: "هدف رتبه ۳۰۱ تا ۱۰۰۰ (میانگین ~۲۸٪)", targetPct: 28, total: 75 },
] as const;

interface SectionInput {
  total: number;
  right: number;
  wrong: number;
}

const clampInt = (raw: string, min: number, max: number) => {
  const n = Number(raw);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, Math.round(n)));
};

const fa = (n: number, digits = 2) => formatPersianNumber(n, { maximumFractionDigits: digits });

function calcSection(inp: SectionInput) {
  const total = Math.max(1, inp.total);
  const right = Math.min(total, Math.max(0, inp.right));
  const wrong = Math.min(total - right, Math.max(0, inp.wrong));
  const blank = Math.max(0, total - right - wrong);
  const net = right - wrong / 3;
  const pctWithNeg = (net / total) * 100;
  const pctNoNeg = (right / total) * 100;
  const penaltyLossPct = pctNoNeg - pctWithNeg;
  return { total, right, wrong, blank, net, pctWithNeg, pctNoNeg, penaltyLossPct };
}

function defaultStateFor(track: TrackSpec): Record<string, SectionInput> {
  const out: Record<string, SectionInput> = {};
  for (const s of track.sections) {
    out[s.key] = { total: s.defaultTotal, right: s.defaultRight, wrong: s.defaultWrong };
  }
  return out;
}

function bandHintForWeighted(trackId: TrackId, weightedPct: number): string {
  if (trackId === "phd-2354") {
    if (weightedPct >= 50) return "بسیار رقابتی برای دعوت به مصاحبهٔ دانشگاه‌های برتر تهران (شریف، تهران، امیرکبیر)";
    if (weightedPct >= 35) return "بازهٔ مطلوب برای دعوت به مصاحبهٔ اغلب دانشگاه‌های دولتی سطح ۱ و ۲";
    if (weightedPct >= 22) return "مناسب برای ادامهٔ رقابت در دانشگاه‌های دولتی استان‌ها و آزاد؛ تقویت ریاضی/تخصصی اثر بالایی دارد";
    return "برای دعوت مطمئن به مصاحبهٔ دکتری ۱۴۰۶، هدف‌گذاری روی بالای ۳۵٪ در ریاضیات و تخصصی پیشنهاد می‌شود";
  }
  if (weightedPct >= 55) return "هم‌تراز با کارنامه‌های واقعی بازهٔ رتبهٔ ۱ تا ۳۰ سهمیهٔ آزاد (شریف و تهران روزانه)";
  if (weightedPct >= 44) return "هم‌تراز با کارنامه‌های واقعی بازهٔ رتبهٔ ۳۱ تا ۱۰۰ (شریف، تهران و امیرکبیر)";
  if (weightedPct >= 33) return "هم‌تراز با کارنامه‌های واقعی بازهٔ رتبهٔ ۱۰۱ تا ۳۰۰ (تهران، امیرکبیر، علم‌وصنعت و بهشتی)";
  if (weightedPct >= 22) return "هم‌تراز با کارنامه‌های واقعی بازهٔ رتبهٔ ۳۰۰ تا ۱۰۰۰ (دولتی تهران/استان‌ها و شبانه)";
  return "در بازهٔ زیر ۲۲٪، افزایش فقط ۵ تا ۷ تست خالص در بستهٔ تخصصی (ضریب ۴) رتبه را به‌شدت جابه‌جا می‌کند";
}

export function PercentCalculatorClient() {
  const [tab, setTab] = useState<ToolTab>("percent");
  const [trackId, setTrackId] = useState<TrackId>("master-1277");
  const track = useMemo(() => TRACKS.find((t) => t.id === trackId) ?? TRACKS[0], [trackId]);
  const [inputs, setInputs] = useState<Record<string, SectionInput>>(() => defaultStateFor(TRACKS[0]));

  // Tab 2: Reverse target calculator state
  const [targetPct, setTargetPct] = useState<number>(45);
  const [targetTotal, setTargetTotal] = useState<number>(75);
  const [expectedWrongPct, setExpectedWrongPct] = useState<number>(15);

  // Tab 3: Exam-day pacing planner state
  const [examMinutes, setExamMinutes] = useState<number>(210);
  const [bufferMinutes, setBufferMinutes] = useState<number>(15);

  function switchTrack(nextId: TrackId) {
    const nextTrack = TRACKS.find((t) => t.id === nextId) ?? TRACKS[0];
    setTrackId(nextId);
    setInputs(defaultStateFor(nextTrack));
    setExamMinutes(nextTrack.defaultMinutes);
  }

  function updateSection(key: string, field: keyof SectionInput, value: string) {
    setInputs((prev) => {
      const current = prev[key] ?? { total: 25, right: 0, wrong: 0 };
      const next = { ...current, [field]: clampInt(value, field === "total" ? 1 : 0, 200) };
      if (next.right > next.total) next.right = next.total;
      if (next.right + next.wrong > next.total) next.wrong = Math.max(0, next.total - next.right);
      return { ...prev, [key]: next };
    });
  }

  const computed = useMemo(() => {
    const rows = track.sections.map((sec) => {
      const stats = calcSection(inputs[sec.key] ?? { total: sec.defaultTotal, right: 0, wrong: 0 });
      return { sec, ...stats };
    });
    const weightSum = rows.reduce((sum, r) => sum + r.sec.weight, 0);
    const weightedPct = rows.reduce((sum, r) => sum + r.pctWithNeg * r.sec.weight, 0) / weightSum;
    const weightedNoNeg = rows.reduce((sum, r) => sum + r.pctNoNeg * r.sec.weight, 0) / weightSum;
    const totalQuestions = rows.reduce((sum, r) => sum + r.total, 0);
    const totalRight = rows.reduce((sum, r) => sum + r.right, 0);
    const totalWrong = rows.reduce((sum, r) => sum + r.wrong, 0);
    const totalBlank = rows.reduce((sum, r) => sum + r.blank, 0);
    const totalNet = rows.reduce((sum, r) => sum + r.net, 0);
    return { rows, weightSum, weightedPct, weightedNoNeg, totalQuestions, totalRight, totalWrong, totalBlank, totalNet };
  }, [inputs, track]);

  const reversePlan = useMemo(() => {
    const total = Math.max(1, targetTotal);
    const neededNet = (targetPct / 100) * total;
    const errRate = Math.min(0.6, Math.max(0, expectedWrongPct / 100));
    // If attempted = A, right = A*(1-e), wrong = A*e => net = A*(1 - 4e/3)
    const denom = 1 - (4 * errRate) / 3;
    const minAttempted = denom > 0 ? Math.ceil(neededNet / denom) : total + 1;
    const feasible = minAttempted <= total && denom > 0;
    const estWrong = feasible ? Math.round(minAttempted * errRate) : 0;
    const estRight = feasible ? Math.min(total, Math.ceil(neededNet + estWrong / 3)) : total;
    const estBlank = Math.max(0, total - estRight - estWrong);
    const actualPct = ((estRight - estWrong / 3) / total) * 100;
    const pureRightZeroWrong = Math.ceil(neededNet);
    return { total, neededNet, feasible, estRight, estWrong, estBlank, actualPct, pureRightZeroWrong };
  }, [targetPct, targetTotal, expectedWrongPct]);

  const pacingPlan = useMemo(() => {
    const usable = Math.max(30, examMinutes - Math.min(60, Math.max(0, bufferMinutes)));
    const totalQ = Math.max(1, computed.totalQuestions);
    // Give slightly more weight to math/specialized problem-solving vs language reading
    const difficultyUnits = computed.rows.map((r) => {
      const mult = r.sec.key === "lang" ? 0.85 : r.sec.key === "math" ? 1.15 : 1.0;
      return { ...r, units: r.total * mult };
    });
    const totalUnits = difficultyUnits.reduce((s, r) => s + r.units, 0);
    let elapsed = 0;
    const rows = difficultyUnits.map((r) => {
      const mins = Math.round((r.units / totalUnits) * usable);
      const secPerQ = Math.round((mins * 60) / Math.max(1, r.total));
      const startMin = elapsed;
      elapsed += mins;
      return {
        label: r.sec.label,
        total: r.total,
        weight: r.sec.weight,
        mins,
        secPerQ,
        startMin,
        endMin: elapsed,
      };
    });
    return { usable, totalQ, avgSecPerQ: Math.round((usable * 60) / totalQ), rows };
  }, [examMinutes, bufferMinutes, computed]);

  return (
    <section className="pc-tool" id="calculator" aria-labelledby="pc-tool-title">
      <div className="pc-tool-head">
        <div>
          <h2 id="pc-tool-title">ابزار آنلاین درصد نمرهٔ منفی، هدف‌گذاری تست و زمان‌بندی ۱۴۰۶</h2>
          <p className="pc-sub">محاسبهٔ کاملاً آنی در مرورگر (بدون نیاز به ثبت‌نام) مطابق فرمول رسمی سنجش: هر ۳ غلط یک درست را حذف می‌کند.</p>
        </div>
        <div className="pc-tabs" role="tablist" aria-label="حالت ابزار">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "percent"}
            className={`pc-tab ${tab === "percent" ? "pc-tab-active" : ""}`}
            onClick={() => setTab("percent")}
          >
            ۱. محاسبهٔ درصد و میانگین وزنی
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "target"}
            className={`pc-tab ${tab === "target" ? "pc-tab-active" : ""}`}
            onClick={() => setTab("target")}
          >
            ۲. هدف‌گذاری تعداد تست خالص
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "pacing"}
            className={`pc-tab ${tab === "pacing" ? "pc-tab-active" : ""}`}
            onClick={() => setTab("pacing")}
          >
            ۳. زمان‌بندی جلسهٔ آزمون
          </button>
        </div>
      </div>

      <div className="pc-tracks" role="group" aria-label="انتخاب مجموعهٔ امتحانی ۱۴۰۶">
        {TRACKS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`pc-track-btn ${trackId === item.id ? "pc-track-btn-active" : ""}`}
            onClick={() => switchTrack(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === "percent" && (
        <>
          <div className="pc-note">{track.formulaNote}</div>
          <div className="pc-grid">
            {computed.rows.map((row) => (
              <div className="pc-box" key={row.sec.key}>
                <div className="pc-box-head">
                  <h3>{row.sec.label}</h3>
                  <span className="pc-badge">ضریب {toPersianDigits(row.sec.weight)}</span>
                </div>
                <div className="pc-fields">
                  <label className="pc-field">
                    <span>کل سؤال</span>
                    <input
                      type="number"
                      min={1}
                      max={200}
                      value={row.total}
                      onChange={(e) => updateSection(row.sec.key, "total", e.target.value)}
                    />
                  </label>
                  <label className="pc-field">
                    <span>درست</span>
                    <input
                      type="number"
                      min={0}
                      max={row.total}
                      value={row.right}
                      onChange={(e) => updateSection(row.sec.key, "right", e.target.value)}
                    />
                  </label>
                  <label className="pc-field">
                    <span>غلط</span>
                    <input
                      type="number"
                      min={0}
                      max={row.total - row.right}
                      value={row.wrong}
                      onChange={(e) => updateSection(row.sec.key, "wrong", e.target.value)}
                    />
                  </label>
                </div>
                <div className="pc-box-foot">
                  <span>درصد با نمرهٔ منفی: <strong>{fa(row.pctWithNeg, 2)}٪</strong></span>
                  <span>نزده: {toPersianDigits(row.blank)} · خالص: {fa(row.net, 1)}</span>
                </div>
                {row.wrong > 0 && (
                  <small style={{ color: "#9a3412", fontSize: ".77rem" }}>
                    اثر نمرهٔ منفی: افت {fa(row.penaltyLossPct, 2)}٪ نسبت به حالت بدون غلط ({fa(row.pctNoNeg, 1)}٪)
                  </small>
                )}
              </div>
            ))}
          </div>

          <div className="pc-results">
            <div className="pc-stat pc-stat-accent">
              <span>میانگین وزنی کل ۱۴۰۶</span>
              <strong>{fa(computed.weightedPct, 2)}٪</strong>
              <small>با احتساب نمرهٔ منفی (جمع ضرایب {toPersianDigits(computed.weightSum)})</small>
            </div>
            <div className="pc-stat">
              <span>تست خالص کل دفترچه</span>
              <strong>{fa(computed.totalNet, 1)} از {toPersianDigits(computed.totalQuestions)}</strong>
              <small>{toPersianDigits(computed.totalRight)} درست · {toPersianDigits(computed.totalWrong)} غلط · {toPersianDigits(computed.totalBlank)} نزده</small>
            </div>
            <div className="pc-stat">
              <span>افت نمرهٔ منفی کل</span>
              <strong>{fa(computed.weightedNoNeg - computed.weightedPct, 2)}٪</strong>
              <small>میانگین وزنی بدون نمرهٔ منفی: {fa(computed.weightedNoNeg, 2)}٪</small>
            </div>
          </div>

          <div className="pc-note">
            <strong>ارزیابی سریع این میانگین:</strong> {bandHintForWeighted(track.id, computed.weightedPct)}
          </div>

          <div className="pc-actions">
            <Link className="ds-btn ds-btn-primary ds-btn-sm" href={track.handoffHref}>
              {track.handoffLabel}
            </Link>
            <Link className="ds-btn ds-btn-secondary ds-btn-sm" href="/report-cards">
              مقایسه با ۱٬۹۸۲ کارنامهٔ واقعی ۱۴۰۴ و ۱۴۰۵
            </Link>
          </div>
        </>
      )}

      {tab === "target" && (
        <>
          <div className="pc-tracks" role="group" aria-label="پیش‌تنظیم‌های هدف رتبه‌ای">
            {TARGET_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                className={`pc-track-btn ${targetPct === preset.targetPct && targetTotal === preset.total ? "pc-track-btn-active" : ""}`}
                onClick={() => {
                  setTargetPct(preset.targetPct);
                  setTargetTotal(preset.total);
                }}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <div className="pc-fields-2">
            <label className="pc-field">
              <span>درصد هدف شما (٪)</span>
              <input
                type="number"
                min={5}
                max={100}
                value={targetPct}
                onChange={(e) => setTargetPct(clampInt(e.target.value, 5, 100))}
              />
            </label>
            <label className="pc-field">
              <span>تعداد کل سؤالات بخش یا درس</span>
              <input
                type="number"
                min={5}
                max={200}
                value={targetTotal}
                onChange={(e) => setTargetTotal(clampInt(e.target.value, 5, 200))}
              />
            </label>
            <label className="pc-field">
              <span>نرخ خطای احتمالی در تست‌های پاسخ‌داده‌شده</span>
              <select value={expectedWrongPct} onChange={(e) => setExpectedWrongPct(Number(e.target.value))}>
                <option value={0}>۰٪ (کاملاً مطمئن، بدون غلط)</option>
                <option value={10}>۱۰٪ (دقت بالا — هر ۱۰ تست ۱ غلط)</option>
                <option value={15}>۱۵٪ (استاندارد رتبه‌های زیر ۳۰۰)</option>
                <option value={20}>۲۰٪ (متوسط — هر ۵ تست ۱ غلط)</option>
                <option value={30}>۳۰٪ (پُرخطا — نیازمند کاهش ریسک)</option>
              </select>
            </label>
          </div>

          {reversePlan.feasible ? (
            <div className="pc-results">
              <div className="pc-stat pc-stat-accent">
                <span>حداقل تست خالص لازم</span>
                <strong>{fa(reversePlan.neededNet, 1)} تست</strong>
                <small>در حالت بدون غلط: {toPersianDigits(reversePlan.pureRightZeroWrong)} پاسخ درست</small>
              </div>
              <div className="pc-stat">
                <span>ترکیب پیشنهادی با خطای {toPersianDigits(expectedWrongPct)}٪</span>
                <strong>{toPersianDigits(reversePlan.estRight)} درست + {toPersianDigits(reversePlan.estWrong)} غلط</strong>
                <small>نزدهٔ مجاز: {toPersianDigits(reversePlan.estBlank)} سؤال (درصد حاصل: {fa(reversePlan.actualPct, 1)}٪)</small>
              </div>
              <div className="pc-stat">
                <span>سؤال اضافه برای جبران غلط‌ها</span>
                <strong>+{toPersianDigits(Math.max(0, reversePlan.estRight - reversePlan.pureRightZeroWrong))} درست</strong>
                <small>کاهش غلط‌ها مستقیم نیاز به سرعت را کم می‌کند</small>
              </div>
            </div>
          ) : (
            <div className="pc-alert">
              با نرخ خطای <strong>{toPersianDigits(expectedWrongPct)}٪</strong> رسیدن به درصد <strong>{toPersianDigits(targetPct)}٪</strong> از {toPersianDigits(reversePlan.total)} سؤال ریاضیاتی ممکن نیست! ابتدا با کاهش تست‌های شانسی، نرخ خطای آزمونک‌های خود را به زیر ۱۵٪ برسانید.
            </div>
          )}
        </>
      )}

      {tab === "pacing" && (
        <>
          <div className="pc-fields-2">
            <label className="pc-field">
              <span>مدت کل جلسهٔ آزمون (دقیقه)</span>
              <input
                type="number"
                min={60}
                max={360}
                value={examMinutes}
                onChange={(e) => setExamMinutes(clampInt(e.target.value, 60, 360))}
              />
            </label>
            <label className="pc-field">
              <span>زمان ذخیره برای مرور و پاسخ‌برگ (دقیقه)</span>
              <input
                type="number"
                min={0}
                max={60}
                value={bufferMinutes}
                onChange={(e) => setBufferMinutes(clampInt(e.target.value, 0, 60))}
              />
            </label>
          </div>
          <div className="pc-results">
            <div className="pc-stat pc-stat-accent">
              <span>زمان مفید حل تست</span>
              <strong>{toPersianDigits(pacingPlan.usable)} دقیقه</strong>
              <small>بعلاوه {toPersianDigits(bufferMinutes)} دقیقه ذخیرهٔ مرور و انتقال پاسخ‌برگ</small>
            </div>
            <div className="pc-stat">
              <span>میانگین وقت هر سؤال</span>
              <strong>{toPersianDigits(Math.floor(pacingPlan.avgSecPerQ / 60))} دقیقه و {toPersianDigits(pacingPlan.avgSecPerQ % 60)} ثانیه</strong>
              <small>برای مجموع {toPersianDigits(pacingPlan.totalQ)} سؤال ({track.label})</small>
            </div>
          </div>
          <div className="pc-table-wrap">
            <table className="pc-table">
              <caption>جدول زمان‌بندی پیشنهادی جلسهٔ آزمون بر اساس تعداد سؤال و سختی هر بسته</caption>
              <thead>
                <tr>
                  <th scope="col">بستهٔ درسی</th>
                  <th scope="col">ضریب</th>
                  <th scope="col">تعداد سؤال</th>
                  <th scope="col">سهم زمان</th>
                  <th scope="col">زمان هر سؤال</th>
                  <th scope="col">چک‌پوینت ساعت جلسه</th>
                </tr>
              </thead>
              <tbody>
                {pacingPlan.rows.map((r) => (
                  <tr key={r.label}>
                    <th scope="row">{r.label}</th>
                    <td>×{toPersianDigits(r.weight)}</td>
                    <td>{toPersianDigits(r.total)}</td>
                    <td><strong>{toPersianDigits(r.mins)} دقیقه</strong></td>
                    <td>{toPersianDigits(Math.floor(r.secPerQ / 60))}m {toPersianDigits(r.secPerQ % 60)}s</td>
                    <td>دقیقهٔ {toPersianDigits(r.startMin)} تا {toPersianDigits(r.endMin)}</td>
                  </tr>
                ))}
                <tr>
                  <th scope="row">ذخیرهٔ مرور و کنترل پاسخ‌برگ</th>
                  <td>—</td>
                  <td>سؤال‌های نشان‌دار</td>
                  <td><strong>{toPersianDigits(bufferMinutes)} دقیقه</strong></td>
                  <td>مرور هدفمند</td>
                  <td>پایانی تا دقیقهٔ {toPersianDigits(examMinutes)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
