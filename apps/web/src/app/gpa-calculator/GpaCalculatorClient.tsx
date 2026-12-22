"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { formatPersianNumber, toPersianDigits } from "../../lib/format";

type CalcTab = "gpa" | "taraz" | "compare";
type MajorKind = "cs" | "related" | "noncs";
type UniTier = "tier1" | "tier2" | "azad";

const fa = (n: number, digits = 2) => formatPersianNumber(n, { maximumFractionDigits: digits });

const MAJOR_FACTOR: Record<MajorKind, { label: string; factor: number }> = {
  cs: { label: "مهندسی کامپیوتر / علوم کامپیوتر / IT (مرتبط کامل)", factor: 1.0 },
  related: { label: "برق، ریاضی، آمار یا صنایع (هم‌خانوادهٔ فنی)", factor: 0.94 },
  noncs: { label: "سایر رشته‌های کارشناسی (غیرمرتبط)", factor: 0.88 },
};

const UNI_FACTOR: Record<UniTier, { label: string; factor: number }> = {
  tier1: { label: "دولتی تراز اول (شریف، تهران، امیرکبیر، علم‌وصنعت، بهشتی...)", factor: 1.03 },
  tier2: { label: "دولتی سایر مراکز استان و دانشگاه‌های صنعتی", factor: 1.0 },
  azad: { label: "آزاد، پیام‌نور، غیرانتفاعی یا علمی-کاربردی", factor: 0.95 },
};

// Empirical national mean/SD estimates across recent 1277 cycles for Z-score intuition.
const SUBJECT_BENCHMARKS = [
  { key: "lang", label: "زبان انگلیسی (ضریب ۱)", weight: 1, mean: 9, sd: 18 },
  { key: "math", label: "بستهٔ ریاضیات ۱۴۰۶ (ضریب ۲)", weight: 2, mean: 12, sd: 17 },
  { key: "spec", label: "بستهٔ تخصصی ۷ درس ۱۴۰۶ (ضریب ۴)", weight: 4, mean: 16, sd: 19 },
] as const;

export function GpaCalculatorClient() {
  const [tab, setTab] = useState<CalcTab>("gpa");

  // Tab 1: GPA Impact & Compensation
  const [rawGpa, setRawGpa] = useState<number>(15.2);
  const [majorKind, setMajorKind] = useState<MajorKind>("cs");
  const [uniTier, setUniTier] = useState<UniTier>("tier2");
  const [examAvg, setExamAvg] = useState<number>(42);

  // Tab 2: Approximate Z-score / Taraz Intuition
  const [langPct, setLangPct] = useState<number>(36);
  const [mathPct, setMathPct] = useState<number>(30);
  const [specPct, setSpecPct] = useState<number>(48);

  // Tab 3: Mock Exam A vs Mock Exam B
  const [mockA, setMockA] = useState({ lang: 24, math: 20, spec: 34 });
  const [mockB, setMockB] = useState({ lang: 36, math: 28, spec: 46 });

  const gpaMetrics = useMemo(() => {
    const effGpa = Math.min(20, Math.max(10, rawGpa * MAJOR_FACTOR[majorKind].factor * UNI_FACTOR[uniTier].factor));
    const medianPeerGpa = 16.5;
    const gpaPct = ((effGpa - 10) / 10) * 100;
    const peerGpaPct = ((medianPeerGpa - 10) / 10) * 100;
    // Composite: 80% exam + 20% aligned GPA scale
    const compositeSelf = examAvg * 0.8 + gpaPct * 0.2;
    const compositePeer = examAvg * 0.8 + peerGpaPct * 0.2;
    // Extra weighted exam percentage needed to equalize with a 16.50 peer:
    const neededExamDelta = ((peerGpaPct - gpaPct) * 0.2) / 0.8;
    // Since specialty has weight 4/7 (~57.14%), each net question out of 75 adds (100/75)*(4/7) = 0.7619 weighted %
    const specNetQuestionsToOffset = neededExamDelta > 0 ? Math.ceil(neededExamDelta / ((100 / 75) * (4 / 7))) : 0;
    return {
      effGpa,
      gpaPct,
      compositeSelf,
      compositePeer,
      neededExamDelta,
      specNetQuestionsToOffset,
    };
  }, [rawGpa, majorKind, uniTier, examAvg]);

  const tarazMetrics = useMemo(() => {
    const pcts = { lang: langPct, math: mathPct, spec: specPct };
    const rows = SUBJECT_BENCHMARKS.map((item) => {
      const pct = pcts[item.key];
      const z = (pct - item.mean) / item.sd;
      const approxTaraz = Math.round(5000 + z * 1000);
      return { ...item, pct, z, approxTaraz };
    });
    const weightedPct = (langPct * 1 + mathPct * 2 + specPct * 4) / 7;
    const weightedTaraz = Math.round(
      rows.reduce((sum, r) => sum + r.approxTaraz * r.weight, 0) / 7,
    );
    return { rows, weightedPct, weightedTaraz };
  }, [langPct, mathPct, specPct]);

  const compareMetrics = useMemo(() => {
    const avgA = (mockA.lang * 1 + mockA.math * 2 + mockA.spec * 4) / 7;
    const avgB = (mockB.lang * 1 + mockB.math * 2 + mockB.spec * 4) / 7;
    const delta = avgB - avgA;
    const netSpecEq = Math.round((delta / ((100 / 75) * (4 / 7))) * 10) / 10;
    const bandFor = (avg: number) =>
      avg >= 55 ? "بازهٔ رتبه ۱ تا ۳۰" : avg >= 47 ? "بازهٔ رتبه ۳۱ تا ۱۰۰" : avg >= 36 ? "بازهٔ رتبه ۱۰۱ تا ۳۰۰" : avg >= 24 ? "بازهٔ رتبه ۳۰۱ تا ۱۰۰۰" : "نیاز به تقویت دروس ضریب ۴";
    return { avgA, avgB, delta, netSpecEq, bandA: bandFor(avgA), bandB: bandFor(avgB) };
  }, [mockA, mockB]);

  return (
    <section className="gc-tool" aria-labelledby="gc-interactive-title">
      <div className="gc-head">
        <div>
          <h2 id="gc-interactive-title">شبیه‌ساز تعاملی اثر معدل، تراز تقریبی و مقایسهٔ کارنامه ۱۴۰۶</h2>
          <p className="gc-sub">
            بر پایهٔ سهم رسمی ۸۰٪ آزمون کتبی و ۲۰٪ معدل مؤثر همترازشده در ساختار یکپارچهٔ ۱-۲-۴ مجموعهٔ ۱۲۷۷.
          </p>
        </div>
        <div className="gc-tabs" role="tablist" aria-label="حالت محاسبه">
          <button type="button" role="tab" aria-selected={tab === "gpa"} className={`gc-tab${tab === "gpa" ? " gc-tab-active" : ""}`} onClick={() => setTab("gpa")}>
            ۱. اثر و جبران معدل
          </button>
          <button type="button" role="tab" aria-selected={tab === "taraz"} className={`gc-tab${tab === "taraz" ? " gc-tab-active" : ""}`} onClick={() => setTab("taraz")}>
            ۲. تراز تقریبی ۱-۲-۴
          </button>
          <button type="button" role="tab" aria-selected={tab === "compare"} className={`gc-tab${tab === "compare" ? " gc-tab-active" : ""}`} onClick={() => setTab("compare")}>
            ۳. مقایسهٔ دو کارنامه
          </button>
        </div>
      </div>

      {tab === "gpa" && (
        <>
          <div className="gc-grid">
            <div className="gc-field">
              <label htmlFor="gc-gpa-range">
                <span>معدل کل کارشناسی (از ۲۰)</span>
                <strong>{fa(rawGpa, 2)}</strong>
              </label>
              <input id="gc-gpa-range" className="gc-range" type="range" min={11} max={20} step={0.1} value={rawGpa} onChange={(e) => setRawGpa(Number(e.target.value))} />
            </div>

            <div className="gc-field">
              <label htmlFor="gc-exam-avg">
                <span>میانگین وزنی کنکور (۱-۲-۴)</span>
                <strong>{toPersianDigits(examAvg)}٪</strong>
              </label>
              <input id="gc-exam-avg" className="gc-range" type="range" min={5} max={80} step={1} value={examAvg} onChange={(e) => setExamAvg(Number(e.target.value))} />
            </div>

            <div className="gc-field">
              <label htmlFor="gc-major">ارتباط رشتهٔ کارشناسی</label>
              <select id="gc-major" className="gc-select" value={majorKind} onChange={(e) => setMajorKind(e.target.value as MajorKind)}>
                {Object.entries(MAJOR_FACTOR).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </div>

            <div className="gc-field">
              <label htmlFor="gc-uni">گروه دانشگاه کارشناسی (تخمین همترازی)</label>
              <select id="gc-uni" className="gc-select" value={uniTier} onChange={(e) => setUniTier(e.target.value as UniTier)}>
                {Object.entries(UNI_FACTOR).map(([k, v]) => (
                  <option key={k} value={k}>{v.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="gc-kpis">
            <div className="gc-kpi">
              <span>معدل همترازشدهٔ تقریبی</span>
              <strong>{fa(gpaMetrics.effGpa, 2)} از ۲۰</strong>
              <small>پس از اعمال ضریب حساسیت دانشگاه و ارتباط رشته</small>
            </div>
            <div className="gc-kpi gc-kpi-accent">
              <span>میانگین وزنی اضافه برای جبران تا معدل ۱۶٫۵</span>
              <strong>{gpaMetrics.neededExamDelta > 0 ? `+${fa(gpaMetrics.neededExamDelta, 1)}٪` : "جبران کامل ✓"}</strong>
              <small>{gpaMetrics.neededExamDelta > 0 ? "افزایش لازم در میانگین کل آزمون برای هم‌تراز شدن" : "معدل مؤثر شما از میانهٔ رقبا بالاتر یا برابر است"}</small>
            </div>
            <div className="gc-kpi gc-kpi-accent">
              <span>معادل تست خالص در بستهٔ تخصصی (۷۵ سؤال)</span>
              <strong>{gpaMetrics.specNetQuestionsToOffset > 0 ? `${toPersianDigits(gpaMetrics.specNetQuestionsToOffset)} تست خالص` : "۰ تست"}</strong>
              <small>تعداد تست درستِ بدون غلط اضافه در دروس ضریب ۴ برای پوشش کامل شکاف معدل</small>
            </div>
          </div>

          <div className="gc-callout">
            <strong>نتیجهٔ عملی:</strong>{" "}
            {gpaMetrics.neededExamDelta > 0
              ? `معدل ${fa(rawGpa, 2)} هیچ مانع قطعی برای رتبهٔ برتر نیست؛ تنها با ${toPersianDigits(gpaMetrics.specNetQuestionsToOffset)} تست خالص بیشتر در بستهٔ تخصصی ضریب ۴ (معادل +${fa(gpaMetrics.neededExamDelta, 1)}٪ میانگین وزنی)، کل اختلاف معدل نسبت به یک رقیب با معدل ۱۶٫۵۰ به‌طور کامل خنثی می‌شود.`
              : `معدل مؤثر شما (${fa(gpaMetrics.effGpa, 2)}) یک امتیاز مثبت نسبت به میانهٔ داوطلبان (۱۶٫۵۰) ایجاد می‌کند و معادل حدود +${fa(Math.abs(gpaMetrics.neededExamDelta), 1)}٪ حاشیهٔ امن در میانگین آزمون است.`}
          </div>
        </>
      )}

      {tab === "taraz" && (
        <>
          <div className="gc-grid">
            <div className="gc-field">
              <label htmlFor="gc-t-lang"><span>درصد زبان انگلیسی (×۱)</span><strong>{toPersianDigits(langPct)}٪</strong></label>
              <input id="gc-t-lang" className="gc-range" type="range" min={-20} max={100} value={langPct} onChange={(e) => setLangPct(Number(e.target.value))} />
            </div>
            <div className="gc-field">
              <label htmlFor="gc-t-math"><span>درصد ریاضیات ۱۴۰۶ (×۲)</span><strong>{toPersianDigits(mathPct)}٪</strong></label>
              <input id="gc-t-math" className="gc-range" type="range" min={-20} max={100} value={mathPct} onChange={(e) => setMathPct(Number(e.target.value))} />
            </div>
            <div className="gc-field">
              <label htmlFor="gc-t-spec"><span>درصد بستهٔ تخصصی (×۴)</span><strong>{toPersianDigits(specPct)}٪</strong></label>
              <input id="gc-t-spec" className="gc-range" type="range" min={-20} max={100} value={specPct} onChange={(e) => setSpecPct(Number(e.target.value))} />
            </div>
          </div>

          <div className="gc-kpis">
            <div className="gc-kpi gc-kpi-accent">
              <span>میانگین وزنی ۱-۲-۴</span>
              <strong>{fa(tarazMetrics.weightedPct, 2)}٪</strong>
              <small>فرمول رسمی (زبان + ۲×ریاضی + ۴×تخصصی) ÷ ۷</small>
            </div>
            <div className="gc-kpi gc-kpi-accent">
              <span>تراز تقریبی کل (مقیاس ۵۰۰۰)</span>
              <strong>{toPersianDigits(tarazMetrics.weightedTaraz)}</strong>
              <small>تخمین آموزشی مبتنی بر نمرهٔ استاندارد Z؛ تراز رسمی فقط توسط سنجش صادر می‌شود</small>
            </div>
          </div>

          <div className="gc-table-wrap">
            <table className="gc-table">
              <caption>تفکیک نمرهٔ استاندارد Z و تراز تقریبی هر بستهٔ امتحانی ۱۴۰۶</caption>
              <thead>
                <tr>
                  <th scope="col">بستهٔ امتحانی</th>
                  <th scope="col">درصد شما</th>
                  <th scope="col">میانگین فرضی کشور</th>
                  <th scope="col">نمرهٔ استاندارد Z</th>
                  <th scope="col">تراز تقریبی بسته</th>
                </tr>
              </thead>
              <tbody>
                {tarazMetrics.rows.map((r) => (
                  <tr key={r.key}>
                    <th scope="row">{r.label}</th>
                    <td><strong>{toPersianDigits(r.pct)}٪</strong></td>
                    <td>{toPersianDigits(r.mean)}٪</td>
                    <td dir="ltr">{r.z >= 0 ? `+${r.z.toFixed(2)}` : r.z.toFixed(2)}</td>
                    <td><strong>{toPersianDigits(r.approxTaraz)}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "compare" && (
        <>
          <div className="gc-grid">
            <div className="gc-field">
              <label>آزمون آزمایشی اول (قبلی)</label>
              <label htmlFor="gc-a-lang"><span>زبان (×۱)</span><strong>{toPersianDigits(mockA.lang)}٪</strong></label>
              <input id="gc-a-lang" className="gc-range" type="range" min={0} max={100} value={mockA.lang} onChange={(e) => setMockA((p) => ({ ...p, lang: Number(e.target.value) }))} />
              <label htmlFor="gc-a-math"><span>ریاضیات (×۲)</span><strong>{toPersianDigits(mockA.math)}٪</strong></label>
              <input id="gc-a-math" className="gc-range" type="range" min={0} max={100} value={mockA.math} onChange={(e) => setMockA((p) => ({ ...p, math: Number(e.target.value) }))} />
              <label htmlFor="gc-a-spec"><span>تخصصی (×۴)</span><strong>{toPersianDigits(mockA.spec)}٪</strong></label>
              <input id="gc-a-spec" className="gc-range" type="range" min={0} max={100} value={mockA.spec} onChange={(e) => setMockA((p) => ({ ...p, spec: Number(e.target.value) }))} />
            </div>
            <div className="gc-field">
              <label>آزمون آزمایشی دوم (جدید)</label>
              <label htmlFor="gc-b-lang"><span>زبان (×۱)</span><strong>{toPersianDigits(mockB.lang)}٪</strong></label>
              <input id="gc-b-lang" className="gc-range" type="range" min={0} max={100} value={mockB.lang} onChange={(e) => setMockB((p) => ({ ...p, lang: Number(e.target.value) }))} />
              <label htmlFor="gc-b-math"><span>ریاضیات (×۲)</span><strong>{toPersianDigits(mockB.math)}٪</strong></label>
              <input id="gc-b-math" className="gc-range" type="range" min={0} max={100} value={mockB.math} onChange={(e) => setMockB((p) => ({ ...p, math: Number(e.target.value) }))} />
              <label htmlFor="gc-b-spec"><span>تخصصی (×۴)</span><strong>{toPersianDigits(mockB.spec)}٪</strong></label>
              <input id="gc-b-spec" className="gc-range" type="range" min={0} max={100} value={mockB.spec} onChange={(e) => setMockB((p) => ({ ...p, spec: Number(e.target.value) }))} />
            </div>
          </div>

          <div className="gc-kpis">
            <div className="gc-kpi">
              <span>میانگین آزمون اول</span>
              <strong>{fa(compareMetrics.avgA, 2)}٪</strong>
              <small>{compareMetrics.bandA}</small>
            </div>
            <div className="gc-kpi">
              <span>میانگین آزمون دوم</span>
              <strong>{fa(compareMetrics.avgB, 2)}٪</strong>
              <small>{compareMetrics.bandB}</small>
            </div>
            <div className="gc-kpi gc-kpi-accent">
              <span>جهش خالص میانگین وزنی</span>
              <strong>{compareMetrics.delta >= 0 ? `+${fa(compareMetrics.delta, 2)}٪` : `${fa(compareMetrics.delta, 2)}٪`}</strong>
              <small>معادل {fa(Math.abs(compareMetrics.netSpecEq), 1)} تست خالص در بستهٔ تخصصی ۷۵ سؤالی</small>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
