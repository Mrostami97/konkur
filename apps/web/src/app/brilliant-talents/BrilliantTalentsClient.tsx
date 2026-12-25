"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  COHORT_BANDS,
  SOURCE_UNI_TIERS,
  evaluateBrilliantTalents,
  type CohortRankBand,
  type SourceUniTier,
} from "../../lib/brilliant-talents-score";
import { toPersianDigits } from "../../lib/format";

const STORAGE_KEY = "kc_brilliant_talents_v1";

interface SavedBrilliantState {
  gpa: number;
  sourceTier: SourceUniTier;
  cohortBand: CohortRankBand;
  creditsByTerm6: number;
  totalDegreeCredits: number;
  willFinishIn8Terms: boolean;
  hasPaper: boolean;
  hasOlympiadOrIcpc: boolean;
  isSameUniApply: boolean;
}

const fa2 = (n: number) => toPersianDigits(n.toFixed(2));
const fa0 = (n: number) => toPersianDigits(String(Math.round(n)));

export function BrilliantTalentsClient() {
  const [gpa, setGpa] = useState<number>(17.6);
  const [sourceTier, setSourceTier] = useState<SourceUniTier>("tier2-poles");
  const [cohortBand, setCohortBand] = useState<CohortRankBand>("top10");
  const [creditsByTerm6, setCreditsByTerm6] = useState<number>(108);
  const [totalDegreeCredits, setTotalDegreeCredits] = useState<number>(142);
  const [willFinishIn8Terms, setWillFinishIn8Terms] = useState<boolean>(true);
  const [hasPaper, setHasPaper] = useState<boolean>(false);
  const [hasOlympiadOrIcpc, setHasOlympiadOrIcpc] = useState<boolean>(false);
  const [isSameUniApply, setIsSameUniApply] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const p = JSON.parse(raw) as Partial<SavedBrilliantState>;
      if (typeof p.gpa === "number" && p.gpa >= 0 && p.gpa <= 20) setGpa(p.gpa);
      if (p.sourceTier && SOURCE_UNI_TIERS.some((t) => t.id === p.sourceTier)) setSourceTier(p.sourceTier);
      if (p.cohortBand && COHORT_BANDS.some((c) => c.id === p.cohortBand)) setCohortBand(p.cohortBand);
      if (typeof p.creditsByTerm6 === "number") setCreditsByTerm6(p.creditsByTerm6);
      if (typeof p.totalDegreeCredits === "number") setTotalDegreeCredits(p.totalDegreeCredits);
      if (typeof p.willFinishIn8Terms === "boolean") setWillFinishIn8Terms(p.willFinishIn8Terms);
      if (typeof p.hasPaper === "boolean") setHasPaper(p.hasPaper);
      if (typeof p.hasOlympiadOrIcpc === "boolean") setHasOlympiadOrIcpc(p.hasOlympiadOrIcpc);
      if (typeof p.isSameUniApply === "boolean") setIsSameUniApply(p.isSameUniApply);
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      const payload: SavedBrilliantState = {
        gpa,
        sourceTier,
        cohortBand,
        creditsByTerm6,
        totalDegreeCredits,
        willFinishIn8Terms,
        hasPaper,
        hasOlympiadOrIcpc,
        isSameUniApply,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
  }, [
    gpa,
    sourceTier,
    cohortBand,
    creditsByTerm6,
    totalDegreeCredits,
    willFinishIn8Terms,
    hasPaper,
    hasOlympiadOrIcpc,
    isSameUniApply,
  ]);

  const result = useMemo(
    () =>
      evaluateBrilliantTalents({
        gpa,
        sourceTier,
        cohortBand,
        creditsByTerm6,
        totalDegreeCredits,
        willFinishIn8Terms,
        hasPaper,
        hasOlympiadOrIcpc,
        isSameUniApply,
      }),
    [
      gpa,
      sourceTier,
      cohortBand,
      creditsByTerm6,
      totalDegreeCredits,
      willFinishIn8Terms,
      hasPaper,
      hasOlympiadOrIcpc,
      isSameUniApply,
    ],
  );

  const applyPreset = (kind: "sharif" | "pole" | "azad" | "border") => {
    if (kind === "sharif") {
      setGpa(17.8);
      setSourceTier("tier1-top3");
      setCohortBand("top10");
      setCreditsByTerm6(110);
      setTotalDegreeCredits(142);
      setWillFinishIn8Terms(true);
      setHasPaper(true);
      setHasOlympiadOrIcpc(false);
      setIsSameUniApply(true);
    } else if (kind === "pole") {
      setGpa(18.1);
      setSourceTier("tier2-poles");
      setCohortBand("top5");
      setCreditsByTerm6(108);
      setTotalDegreeCredits(142);
      setWillFinishIn8Terms(true);
      setHasPaper(false);
      setHasOlympiadOrIcpc(false);
      setIsSameUniApply(false);
    } else if (kind === "azad") {
      setGpa(18.6);
      setSourceTier("tier4-azad");
      setCohortBand("top5");
      setCreditsByTerm6(109);
      setTotalDegreeCredits(142);
      setWillFinishIn8Terms(true);
      setHasPaper(false);
      setHasOlympiadOrIcpc(false);
      setIsSameUniApply(true);
    } else {
      setGpa(16.4);
      setSourceTier("tier3-state");
      setCohortBand("top20");
      setCreditsByTerm6(98);
      setTotalDegreeCredits(142);
      setWillFinishIn8Terms(true);
      setHasPaper(false);
      setHasOlympiadOrIcpc(false);
      setIsSameUniApply(false);
    }
  };

  const copyReport = async () => {
    const lines = [
      "گزارش ارزیابی شانس استعداد درخشان ارشد کامپیوتر (بدون کنکور)",
      `وضعیت آیین‌نامهٔ وزارت علوم: ${result.eligibleByRegulation ? "واجد شرایط" : "فاقد شرط الزامی"}`,
      `معدل خام: ${fa2(gpa)} | معدل همتراز تقریبی: ${fa2(result.adjustedGpa)} | امتیاز رقابتی: ${fa0(result.normalizedScore)} از ۱۰۰`,
      `واحد پاس‌شده تا پایان ترم ۶: ${fa0(creditsByTerm6)} از ${fa0(totalDegreeCredits)} (${fa0(result.creditRatioPct)}٪)`,
      "",
      "ارزیابی شانس در دانشگاه‌های هدف:",
      ...result.targets.map((t) => `- ${t.name}: ${t.statusLabel}`),
      "",
      `توصیهٔ موازی کنکور: ${result.konkurParallelAdvice}`,
      "محاسبه‌شده در ابزار رایگان کنکور کامپیوتر: https://kunkurcomputer.ir/brilliant-talents",
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(false);
    }
  };

  const activeTier = SOURCE_UNI_TIERS.find((t) => t.id === sourceTier) ?? SOURCE_UNI_TIERS[2];

  return (
    <div className="brt-app">
      <section className="brt-card" aria-label="ورود مشخصات تحصیلی استعداد درخشان">
        <div className="brt-head">
          <div>
            <h2>۱. مشخصات کارشناسی تا پایان ترم ۶ را وارد کن</h2>
            <p>بر پایهٔ آیین‌نامهٔ یکپارچهٔ استعداد درخشان وزارت علوم (شرط ۲۰٪ برتر، ۳/۴ واحدها و فارغ‌التحصیلی ۸ ترمه)</p>
          </div>
          <div className="brt-actions">
            <button type="button" className="brt-btn-sec" onClick={copyReport}>
              {copied ? "✓ گزارش کپی شد" : "کپی گزارش"}
            </button>
            <button type="button" className="brt-btn-sec" onClick={() => window.print()}>
              چاپ / PDF
            </button>
          </div>
        </div>

        <div className="brt-presets">
          <span>سناریوی نمونه:</span>
          <button type="button" className="brt-chip" onClick={() => applyPreset("sharif")}>
            ۱۰٪ برتر سطح ۱ (شریف/تهران)
          </button>
          <button type="button" className="brt-chip" onClick={() => applyPreset("pole")}>
            ۵٪ برتر قطب استانی (۱۸٫۱)
          </button>
          <button type="button" className="brt-chip" onClick={() => applyPreset("azad")}>
            رتبه ۱ دانشگاه آزاد (۱۸٫۶)
          </button>
          <button type="button" className="brt-chip" onClick={() => applyPreset("border")}>
            حالت مرزی (کمبود واحد ترم ۶)
          </button>
        </div>

        <div className="brt-form-grid">
          <label className="brt-field">
            <span>معدل کل تا پایان ترم ۶ (از ۲۰): <strong>{fa2(gpa)}</strong></span>
            <div className="brt-slider-row">
              <input
                type="range"
                min={12}
                max={20}
                step={0.05}
                value={gpa}
                onChange={(e) => setGpa(Number(e.target.value))}
              />
              <input
                type="number"
                min={0}
                max={20}
                step={0.05}
                className="brt-num"
                value={gpa}
                onChange={(e) => setGpa(Math.min(20, Math.max(0, Number(e.target.value) || 0)))}
              />
            </div>
          </label>

          <label className="brt-field">
            <span>سطح دانشگاه مبدأ (برای ضریب همترازی)</span>
            <select
              value={sourceTier}
              onChange={(e) => setSourceTier(e.target.value as SourceUniTier)}
            >
              {SOURCE_UNI_TIERS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
            <small>{activeTier.hint}</small>
          </label>

          <label className="brt-field">
            <span>جایگاه رتبه در میان هم‌ورودی‌های رشته</span>
            <select
              value={cohortBand}
              onChange={(e) => setCohortBand(e.target.value as CohortRankBand)}
            >
              {COHORT_BANDS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>

          <div className="brt-field-pair">
            <label className="brt-field">
              <span>واحد پاس‌شده تا پایان ترم ۶</span>
              <input
                type="number"
                min={40}
                max={150}
                value={creditsByTerm6}
                onChange={(e) => setCreditsByTerm6(Math.max(0, Number(e.target.value) || 0))}
              />
            </label>
            <label className="brt-field">
              <span>کل واحد دوره (معمولاً ۱۴۲ / ۱۳۸)</span>
              <input
                type="number"
                min={120}
                max={150}
                value={totalDegreeCredits}
                onChange={(e) => setTotalDegreeCredits(Math.max(120, Number(e.target.value) || 142))}
              />
            </label>
          </div>
        </div>

        <div className="brt-checks">
          <label className="brt-check">
            <input
              type="checkbox"
              checked={willFinishIn8Terms}
              onChange={(e) => setWillFinishIn8Terms(e.target.checked)}
            />
            <span>فارغ‌التحصیلی حداکثر تا پایان ترم ۸ (شرط الزامی وزارت علوم)</span>
          </label>
          <label className="brt-check">
            <input
              type="checkbox"
              checked={hasPaper}
              onChange={(e) => setHasPaper(e.target.checked)}
            />
            <span>دارای مقالهٔ معتبر کنفرانسی / ژورنالی یا پروژهٔ پژوهشی قوی (+۴ امتیاز)</span>
          </label>
          <label className="brt-check">
            <input
              type="checkbox"
              checked={hasOlympiadOrIcpc}
              onChange={(e) => setHasOlympiadOrIcpc(e.target.checked)}
            />
            <span>رتبهٔ المپیاد دانشجویی کامپیوتر یا فینال منطقه‌ای ICPC (+۶ امتیاز)</span>
          </label>
          <label className="brt-check">
            <input
              type="checkbox"
              checked={isSameUniApply}
              onChange={(e) => setIsSameUniApply(e.target.checked)}
            />
            <span>درخواست برای خود دانشگاه محل تحصیل کارشناسی (+۴ امتیاز اولویت داخلی)</span>
          </label>
        </div>
      </section>

      {/* Eligibility & KPI Strip */}
      <section className="brt-kpis" aria-label="نتیجه ارزیابی استعداد درخشان">
        <div className={`brt-kpi ${result.eligibleByRegulation ? "brt-kpi-ok" : "brt-kpi-bad"}`}>
          <span className="brt-kpi-label">وضعیت آیین‌نامهٔ وزارت علوم</span>
          <strong className="brt-kpi-val">
            {result.eligibleByRegulation ? "✓ واجد شرایط فراخوان" : "✕ فاقد شرط الزامی"}
          </strong>
          <span className="brt-kpi-hint">
            گذراندن {fa0(result.creditRatioPct)}٪ واحدها تا ترم ۶ (حداقل ۷۵٪ لازم است)
          </span>
        </div>

        <div className="brt-kpi brt-kpi-teal">
          <span className="brt-kpi-label">معدل همترازشدهٔ تخمینی</span>
          <strong className="brt-kpi-val">{fa2(result.adjustedGpa)}</strong>
          <span className="brt-kpi-hint">
            ضریب دانشگاه مبدأ: {fa2(result.tierMultiplier)} · امتیاز جانبی: +{fa0(result.bonusPoints)}
          </span>
        </div>

        <div className="brt-kpi brt-kpi-blue">
          <span className="brt-kpi-label">شاخص رقابتی استعداد درخشان</span>
          <strong className="brt-kpi-val">
            {fa0(result.normalizedScore)} <small>/ ۱۰۰</small>
          </strong>
          <span className="brt-kpi-hint">مبنای تخمین شانس در ۷ ردهٔ دانشگاه‌های ایران</span>
        </div>
      </section>

      {!result.eligibleByRegulation && (
        <div className="brt-alert" role="alert">
          <strong>موانع آیین‌نامه‌ای شناسایی‌شده:</strong>
          <ul>
            {result.ineligibilityReasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Target Universities Matrix */}
      <section className="brt-card" aria-label="جدول شانس قبولی در دانشگاه‌های هدف">
        <h2>۲. تخمین شانس پذیرش بدون کنکور در دانشگاه‌های کامپیوتر ایران</h2>
        <div className="brt-targets">
          {result.targets.map((t) => (
            <article key={t.id} className={`brt-target brt-st-${t.status}`}>
              <div className="brt-target-top">
                <div>
                  <h3>{t.name}</h3>
                  <small>{t.tierLabel}</small>
                </div>
                <span className={`brt-pill brt-pill-${t.status}`}>{t.statusLabel}</span>
              </div>
              <p>{t.note}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Parallel Konkur Strategy Bridge */}
      <section className="brt-bridge">
        <h3>توصیهٔ استراتژیک موازی برای کنکور ارشد کامپیوتر ۱۴۰۶</h3>
        <p>{result.konkurParallelAdvice}</p>
        <div className="brt-bridge-links">
          <Link href="/rank-calculator/master-computer-engineering">
            تخمین رتبهٔ کنکور ارشد ۱۴۰۶ با همین معدل ←
          </Link>
          <Link href="/gpa-calculator">محاسبهٔ اثر ۲۰٪ معدل در کنکور ارشد ←</Link>
          <Link href="/curriculum">چک کردن ۳/۴ واحدها تا ترم ۶ در چارت درسی ←</Link>
          <Link href="/term-gpa">شبیه‌ساز رساندن معدل به ۱۷+ ←</Link>
        </div>
      </section>
    </div>
  );
}
