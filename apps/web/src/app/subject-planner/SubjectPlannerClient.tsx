"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { toPersianDigits } from "../../lib/format";

export interface SubjectRoiSpec {
  readonly slug: string;
  readonly title: string;
  readonly bundle: "language" | "math" | "specialty";
  readonly estQuestions: number;
  readonly estStudyHours: number;
  readonly roiTier: "high" | "mid" | "low";
  readonly roiLabel: string;
  readonly defaultPct: number;
  readonly skipNote: string;
}

interface TargetBand {
  readonly id: string;
  readonly label: string;
  readonly neededWeighted: number;
  readonly exampleUnis: string;
}

const TARGET_BANDS: readonly TargetBand[] = [
  { id: "top50", label: "رتبه زیر ۵۰ (هوش و نرم‌افزار شریف / هوش تهران)", neededWeighted: 55, exampleUnis: "روزانهٔ شریف و هوش تهران" },
  { id: "top150", label: "رتبه ۵۰ تا ۱۵۰ (نرم‌افزار تهران / امیرکبیر / معماری شریف)", neededWeighted: 47, exampleUnis: "تهران، امیرکبیر و معماری شریف" },
  { id: "top350", label: "رتبه ۱۵۰ تا ۳۵۰ (علم‌وصنعت، شهید بهشتی، شبانه تهران)", neededWeighted: 41, exampleUnis: "علم‌وصنعت، بهشتی، خواجه‌نصیر" },
  { id: "top700", label: "رتبه ۳۵۰ تا ۷۰۰ (فردوسی، صنعتی اصفهان، شیراز، تبریز)", neededWeighted: 34, exampleUnis: "قطب‌های استانی و شبانه تهران" },
  { id: "top1500", label: "رتبه ۷۰۰ تا ۱۵۰۰ (دولتی استان‌ها، مجازی دولتی، علوم و تحقیقات)", neededWeighted: 27, exampleUnis: "دولتی استان‌ها، مجازی و آزاد برتر" },
];

const STORAGE_KEY = "kc_subject_planner_1406_v1";

interface SavedState {
  targetId: string;
  gpa: number;
  kept: Record<string, boolean>;
  pcts: Record<string, number>;
}

const fa1 = (v: number) => toPersianDigits(v.toFixed(1));
const fa0 = (v: number) => toPersianDigits(String(Math.round(v)));

export function SubjectPlannerClient({ subjects }: { subjects: readonly SubjectRoiSpec[] }) {
  const defaultKept = useMemo(() => Object.fromEntries(subjects.map((s) => [s.slug, true])), [subjects]);
  const defaultPcts = useMemo(() => Object.fromEntries(subjects.map((s) => [s.slug, s.defaultPct])), [subjects]);

  const [targetId, setTargetId] = useState<string>("top150");
  const [gpa, setGpa] = useState<number>(16.5);
  const [kept, setKept] = useState<Record<string, boolean>>(defaultKept);
  const [pcts, setPcts] = useState<Record<string, number>>(defaultPcts);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<SavedState>;
      if (parsed.targetId && TARGET_BANDS.some((b) => b.id === parsed.targetId)) setTargetId(parsed.targetId);
      if (typeof parsed.gpa === "number" && parsed.gpa >= 12 && parsed.gpa <= 20) setGpa(parsed.gpa);
      if (parsed.kept) setKept((prev) => ({ ...prev, ...parsed.kept }));
      if (parsed.pcts) setPcts((prev) => ({ ...prev, ...parsed.pcts }));
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    try {
      const state: SavedState = { targetId, gpa, kept, pcts };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [targetId, gpa, kept, pcts]);

  const targetBand = TARGET_BANDS.find((b) => b.id === targetId) ?? TARGET_BANDS[1];

  const calc = useMemo(() => {
    const bundlePct = (bundle: SubjectRoiSpec["bundle"]) => {
      const rows = subjects.filter((s) => s.bundle === bundle);
      const totalQ = rows.reduce((acc, s) => acc + s.estQuestions, 0) || 1;
      const earned = rows.reduce((acc, s) => acc + (kept[s.slug] ? (pcts[s.slug] ?? 0) * s.estQuestions : 0), 0);
      return earned / totalQ;
    };

    const langPct = bundlePct("language");
    const mathPct = bundlePct("math");
    const specPct = bundlePct("specialty");
    const weighted = (langPct * 1 + mathPct * 2 + specPct * 4) / 7;

    // 20% GPA impact relative to 16.5 peer baseline: each 1.0 GPA point ~= 2.5 weighted %
    const gpaAdj = (16.5 - gpa) * 2.5;
    const adjustedTarget = Math.max(15, Math.min(78, targetBand.neededWeighted + gpaAdj));
    const delta = weighted - adjustedTarget;

    const keptList = subjects.filter((s) => kept[s.slug]);
    const skippedList = subjects.filter((s) => !kept[s.slug]);
    const totalHours = keptList.reduce((acc, s) => acc + s.estStudyHours, 0);
    const savedHours = skippedList.reduce((acc, s) => acc + s.estStudyHours, 0);

    const skippedHighRoi = skippedList.filter((s) => s.roiTier === "high");

    let status: "good" | "warn" | "risk" = "good";
    if (delta < -3) status = "risk";
    else if (delta < 1.5) status = "warn";

    return {
      langPct,
      mathPct,
      specPct,
      weighted,
      adjustedTarget,
      delta,
      keptCount: keptList.length,
      skippedList,
      totalHours,
      savedHours,
      skippedHighRoi,
      status,
    };
  }, [subjects, kept, pcts, gpa, targetBand]);

  function applyPreset(kind: "balanced" | "skip-lang" | "working90" | "sharif50") {
    if (kind === "balanced") {
      setTargetId("top150");
      setKept(Object.fromEntries(subjects.map((s) => [s.slug, true])));
      setPcts(Object.fromEntries(subjects.map((s) => [s.slug, s.defaultPct])));
      return;
    }
    if (kind === "skip-lang") {
      setTargetId("top350");
      setKept(Object.fromEntries(subjects.map((s) => [s.slug, s.slug !== "english"])));
      setPcts(
        Object.fromEntries(
          subjects.map((s) => [s.slug, s.slug === "english" ? 0 : Math.min(85, s.defaultPct + 6)]),
        ),
      );
      return;
    }
    if (kind === "working90") {
      const skipSet = new Set(["english", "automata", "artificial-intelligence", "statistics"]);
      setTargetId("top700");
      setKept(Object.fromEntries(subjects.map((s) => [s.slug, !skipSet.has(s.slug)])));
      setPcts(
        Object.fromEntries(
          subjects.map((s) => [s.slug, skipSet.has(s.slug) ? 0 : Math.min(80, s.defaultPct + 8)]),
        ),
      );
      return;
    }
    setTargetId("top50");
    setKept(Object.fromEntries(subjects.map((s) => [s.slug, true])));
    setPcts(
      Object.fromEntries(
        subjects.map((s) => [
          s.slug,
          s.bundle === "specialty" ? 65 : s.bundle === "math" ? 45 : 42,
        ]),
      ),
    );
  }

  async function handleCopy() {
    const keptLines = subjects
      .filter((s) => kept[s.slug])
      .map((s) => `✓ ${s.title}: هدف ${fa0(pcts[s.slug] ?? 0)}٪`)
      .join("\n");
    const skippedLines =
      calc.skippedList.length > 0
        ? calc.skippedList.map((s) => `✕ ${s.title} (حذف استراتژیک)`).join("\n")
        : "هیچ درسی حذف نشده است";
    const summary = [
      "برگهٔ استراتژی حذف و حفظ دروس کنکور ارشد کامپیوتر ۱۴۰۶ (کد ۱۲۷۷)",
      `هدف: ${targetBand.label} | معدل مؤثر: ${fa1(gpa)}`,
      `میانگین وزنی ۱-۲-۴ شما: ${fa1(calc.weighted)}٪ (آستانهٔ هدف با لحاظ معدل: ${fa1(calc.adjustedTarget)}٪)`,
      `بسته‌ها — زبان: ${fa1(calc.langPct)}٪ | ریاضیات: ${fa1(calc.mathPct)}٪ | تخصصی: ${fa1(calc.specPct)}٪`,
      "",
      "دروس انتخاب‌شده:",
      keptLines,
      "",
      "دروس حذف‌شده:",
      skippedLines,
      "",
      "ساخته‌شده با ابزار رایگان kunkurcomputer.ir/subject-planner",
    ].join("\n");
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // ignore clipboard errors
    }
  }

  const bundles: { key: SubjectRoiSpec["bundle"]; title: string; weightLabel: string; pct: number }[] = [
    { key: "specialty", title: "بستهٔ دروس تخصصی (۷ درس — ۵۷٫۱٪ کل نمره)", weightLabel: "ضریب ۴", pct: calc.specPct },
    { key: "math", title: "بستهٔ ریاضیات (۳ درس — ۲۸٫۶٪ کل نمره)", weightLabel: "ضریب ۲", pct: calc.mathPct },
    { key: "language", title: "بستهٔ زبان عمومی و تخصصی انگلیسی (۱۴٫۳٪ کل نمره)", weightLabel: "ضریب ۱", pct: calc.langPct },
  ];

  return (
    <div>
      <section className="sjp-controls" aria-label="تنظیمات هدف و معدل">
        <div className="sjp-presets">
          <span className="sjp-presets-label">سناریوهای آماده:</span>
          <button type="button" className="sjp-preset-btn" onClick={() => applyPreset("balanced")}>
            متعادل (هر ۱۱ درس)
          </button>
          <button type="button" className="sjp-preset-btn" onClick={() => applyPreset("skip-lang")}>
            حذف زبان (تمرکز ۱۰۰٪ ریاضی و تخصصی)
          </button>
          <button type="button" className="sjp-preset-btn" onClick={() => applyPreset("working90")}>
            داوطلب شاغل / ۹۰ روزه (۷ درس پربازده)
          </button>
          <button type="button" className="sjp-preset-btn" onClick={() => applyPreset("sharif50")}>
            هدف شریف زیر ۵۰
          </button>
        </div>

        <div className="sjp-top-row">
          <div className="sjp-field">
            <label htmlFor="sp-target-band">بازهٔ رتبهٔ هدف شما در ۱۴۰۶</label>
            <select id="sp-target-band" value={targetId} onChange={(e) => setTargetId(e.target.value)}>
              {TARGET_BANDS.map((band) => (
                <option key={band.id} value={band.id}>
                  {band.label}
                </option>
              ))}
            </select>
          </div>

          <div className="sjp-field">
            <label htmlFor="sp-gpa">
              معدل مؤثر کارشناسی (سهم ۲۰٪): <strong>{fa1(gpa)}</strong>
            </label>
            <input
              id="sp-gpa"
              type="range"
              min={12}
              max={20}
              step={0.1}
              value={gpa}
              onChange={(e) => setGpa(Number(e.target.value))}
            />
          </div>
        </div>
      </section>

      <section className="sjp-kpis" aria-label="نتیجهٔ زنده ترکیب دروس">
        <div className={`sjp-kpi sjp-kpi-${calc.status}`}>
          <span>میانگین وزنی ۱-۲-۴ شما</span>
          <strong>{fa1(calc.weighted)}٪</strong>
          <small>آستانهٔ هدف (با معدل): {fa1(calc.adjustedTarget)}٪</small>
        </div>
        <div className="sjp-kpi">
          <span>بستهٔ تخصصی (ضریب ۴)</span>
          <strong>{fa1(calc.specPct)}٪</strong>
          <small>سهم ۵۷٫۱٪ در نمرهٔ کل</small>
        </div>
        <div className="sjp-kpi">
          <span>بستهٔ ریاضیات (ضریب ۲)</span>
          <strong>{fa1(calc.mathPct)}٪</strong>
          <small>سهم ۲۸٫۶٪ در نمرهٔ کل</small>
        </div>
        <div className="sjp-kpi">
          <span>دروس حفظ‌شده و صرفه‌جویی زمان</span>
          <strong>{fa0(calc.keptCount)} از ۱۱ درس</strong>
          <small>
            برآورد مطالعه: {fa0(calc.totalHours)} ساعت (صرفه‌جویی {fa0(calc.savedHours)} ساعت)
          </small>
        </div>
      </section>

      <div className={`sjp-verdict sjp-verdict-${calc.status}`} role="status" aria-live="polite">
        {calc.status === "good" ? (
          <>
            <strong>ترکیب قابل‌دفاع و ایمن برای {targetBand.exampleUnis}:</strong> میانگین وزنی فعلی شما (
            <strong>{fa1(calc.weighted)}٪</strong>) حدود <strong>+{fa1(calc.delta)}٪</strong> بالاتر از آستانهٔ هدف (
            {fa1(calc.adjustedTarget)}٪) است.
          </>
        ) : calc.status === "warn" ? (
          <>
            <strong>لب‌مرز هدف ({targetBand.exampleUnis}):</strong> فاصلهٔ شما تا حاشیهٔ امن فقط حدود{" "}
            <strong>{fa1(Math.max(0.5, 1.5 - calc.delta))}٪</strong> است؛ افزودن ۵ تا ۸ درصد در دو درس ضریب ۴ (یا بازگرداندن یک درس کم‌حجم) امنیت رتبه‌ات را تضمین می‌کند.
          </>
        ) : (
          <>
            <strong>هشدار کمبود سقف نمره برای {targetBand.exampleUnis}:</strong> با این ترکیب حدود{" "}
            <strong>{fa1(Math.abs(calc.delta))}٪</strong> از آستانهٔ هدف ({fa1(calc.adjustedTarget)}٪) عقب هستی. یا یک درس پربازده ضریب ۴ را برگردان یا بازهٔ رتبهٔ هدف را واقع‌بینانه‌تر تنظیم کن.
          </>
        )}
        {calc.skippedHighRoi.length > 0 && (
          <div>
            <strong>توجه به بازده بالا:</strong> حذف{" "}
            {calc.skippedHighRoi.map((s) => s.title).join("، ")} معمولاً پرهزینه است، چون نسبت تست به زمان مطالعه در این دروس بسیار بالاست.
          </div>
        )}
      </div>

      {bundles.map((b) => {
        const items = subjects.filter((s) => s.bundle === b.key);
        return (
          <section key={b.key} className="sjp-bundle" aria-labelledby={`bundle-${b.key}`}>
            <div className="sjp-bundle-head">
              <h2 id={`bundle-${b.key}`}>{b.title}</h2>
              <span className="sjp-bundle-meta">
                {b.weightLabel} · میانگین فعلی بسته: {fa1(b.pct)}٪
              </span>
            </div>
            <div className="sjp-grid">
              {items.map((subj) => {
                const isKept = Boolean(kept[subj.slug]);
                const val = isKept ? (pcts[subj.slug] ?? 0) : 0;
                return (
                  <article key={subj.slug} className={`sjp-card${isKept ? "" : " sjp-card-skipped"}`}>
                    <div className="sjp-card-top">
                      <h3 className="sjp-card-title">{subj.title}</h3>
                      <button
                        type="button"
                        className={`sjp-toggle ${isKept ? "sjp-toggle-keep" : "sjp-toggle-skip"}`}
                        onClick={() =>
                          setKept((prev) => ({
                            ...prev,
                            [subj.slug]: !prev[subj.slug],
                          }))
                        }
                      >
                        {isKept ? "✓ در برنامه" : "✕ حذف‌شده"}
                      </button>
                    </div>
                    <div className="sjp-tags">
                      <span className={`sjp-tag sjp-tag-roi-${subj.roiTier}`}>{subj.roiLabel}</span>
                      <span className="sjp-tag">حدود {fa0(subj.estQuestions)} تست</span>
                      <span className="sjp-tag">~{fa0(subj.estStudyHours)} ساعت</span>
                    </div>
                    <div className="sjp-slider-row">
                      <input
                        type="range"
                        aria-label={`درصد هدف ${subj.title}`}
                        min={0}
                        max={100}
                        step={5}
                        disabled={!isKept}
                        value={val}
                        onChange={(e) =>
                          setPcts((prev) => ({
                            ...prev,
                            [subj.slug]: Number(e.target.value),
                          }))
                        }
                      />
                      <span className="sjp-pct">{fa0(val)}٪</span>
                    </div>
                    <div className="sjp-card-foot">
                      <span>{subj.skipNote}</span>
                      <Link href={`/questions/subjects/${subj.slug}`}>بانک تست ←</Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}

      <div className="sjp-actions">
        <button type="button" className="sjp-btn" onClick={handleCopy}>
          {copied ? "✓ خلاصهٔ استراتژی کپی شد" : "کپی خلاصهٔ استراتژی حذف/حفظ"}
        </button>
        <button type="button" className="sjp-btn sjp-btn-ghost" onClick={() => window.print()}>
          چاپ / ذخیرهٔ PDF برگهٔ استراتژی
        </button>
      </div>
    </div>
  );
}
