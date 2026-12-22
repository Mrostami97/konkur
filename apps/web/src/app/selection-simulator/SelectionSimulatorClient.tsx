"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatPersianNumber, toPersianDigits } from "../../lib/format";

export interface AdmissionBenchmarkRow {
  id: string;
  university: string;
  program: string;
  period: "روزانه" | "شبانه" | "پردیس خودگردان" | "مجازی دولتی" | "غیرانتفاعی" | "دانشگاه آزاد";
  cityGroup: "tehran" | "province";
  orientationGroup: "ai" | "software" | "arch-net" | "security" | "algo-bio";
  median: number;
  p25: number;
  p75: number;
  maxSeen: number;
  cards: number | null;
  guideHref: string;
}

type ChanceBucket = "safe" | "target" | "reach" | "far";

const BUCKET_META: Record<ChanceBucket, { label: string; order: number }> = {
  target: { label: "هدف منطقی (شانس خوب)", order: 1 },
  safe: { label: "انتخاب مطمئن (شانس بالا)", order: 2 },
  reach: { label: "خوش‌بینانه (ریسک حساب‌شده)", order: 3 },
  far: { label: "دور از بازهٔ فعلی", order: 4 },
};

const STORAGE_KEY = "kunkur-selection-shortlist-1406-v1";
const fa = (n: number) => formatPersianNumber(n, { maximumFractionDigits: 0 });

function classifyRank(effectiveRank: number, row: AdmissionBenchmarkRow): ChanceBucket {
  if (effectiveRank <= row.median * 0.92) return "safe";
  if (effectiveRank <= Math.max(row.p75 * 1.12, row.median * 1.18)) return "target";
  if (effectiveRank <= Math.max(row.maxSeen * 1.15, row.p75 * 1.45)) return "reach";
  return "far";
}

export function SelectionSimulatorClient({ rows }: { rows: readonly AdmissionBenchmarkRow[] }) {
  const [rank, setRank] = useState<number>(180);
  const [quota, setQuota] = useState<"free" | "q5">("free");
  const [orientation, setOrientation] = useState<string>("all");
  const [periodFilter, setPeriodFilter] = useState<string>("all");
  const [cityFilter, setCityFilter] = useState<string>("all");
  const [hideFar, setHideFar] = useState<boolean>(true);
  const [pickedIds, setPickedIds] = useState<string[]>([]);
  const [copied, setCopied] = useState<boolean>(false);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) setPickedIds(parsed.filter((v): v is string => typeof v === "string"));
      }
    } catch {
      // Ignore storage access errors in restricted browsers.
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(pickedIds));
    } catch {
      // Ignore storage errors.
    }
  }, [pickedIds]);

  // In 5% quota, effective competition rank maps roughly ~2.1x higher than free quota rank on average.
  const effectiveRank = quota === "q5" ? Math.max(1, Math.round(rank * 2.1)) : rank;

  const evaluated = useMemo(() => {
    const filtered = rows.filter((row) => {
      if (orientation !== "all" && row.orientationGroup !== orientation) return false;
      if (cityFilter !== "all" && row.cityGroup !== cityFilter) return false;
      if (periodFilter === "day" && row.period !== "روزانه") return false;
      if (periodFilter === "day-night" && row.period !== "روزانه" && row.period !== "شبانه") return false;
      if (periodFilter === "no-disq" && row.period === "روزانه") return false;
      return true;
    });
    return filtered
      .map((row) => ({ row, bucket: classifyRank(effectiveRank, row) }))
      .sort((a, b) => BUCKET_META[a.bucket].order - BUCKET_META[b.bucket].order || a.row.median - b.row.median);
  }, [rows, orientation, periodFilter, cityFilter, effectiveRank]);

  const counts = useMemo(() => {
    const acc = { safe: 0, target: 0, reach: 0, far: 0 };
    for (const item of evaluated) acc[item.bucket] += 1;
    return acc;
  }, [evaluated]);

  const visibleRows = hideFar ? evaluated.filter((item) => item.bucket !== "far") : evaluated;
  const pickedRows = pickedIds
    .map((id) => rows.find((r) => r.id === id))
    .filter((r): r is AdmissionBenchmarkRow => Boolean(r));

  function togglePick(id: string) {
    setPickedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  async function copyShortlist() {
    if (pickedRows.length === 0) return;
    const lines = [
      `پیش‌نویس چینش انتخاب رشته ارشد کامپیوتر ۱۴۰۶ (رتبهٔ ${fa(rank)} · سهمیهٔ ${quota === "free" ? "آزاد" : "۵٪"}):`,
      ...pickedRows.map(
        (r, i) => `${toPersianDigits(i + 1)}. ${r.university} — ${r.program} (${r.period}) | میانهٔ رتبه: ${fa(r.median)}`,
      ),
      "ساخته‌شده با شبیه‌ساز رایگان kunkurcomputer.ir/selection-simulator",
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      // Clipboard unavailable.
    }
  }

  return (
    <section className="ss-tool" aria-labelledby="ss-tool-heading">
      <h2 id="ss-tool-heading">شبیه‌ساز فوری شانس قبولی و چینش انتخاب رشته ۱۴۰۶</h2>

      <div className="ss-controls">
        <div className="ss-field">
          <label htmlFor="ss-rank-num">
            <span>رتبهٔ هدف یا تخمینی (سهمیه)</span>
            <strong>رتبهٔ {fa(rank)}</strong>
          </label>
          <input
            id="ss-rank-num"
            className="ss-input"
            type="number"
            min={1}
            max={5000}
            value={rank}
            onChange={(e) => setRank(Math.max(1, Math.min(5000, Number(e.target.value) || 1)))}
          />
          <input
            aria-label="اسلایدر رتبه"
            className="ss-range"
            type="range"
            min={1}
            max={2500}
            step={5}
            value={Math.min(2500, rank)}
            onChange={(e) => setRank(Number(e.target.value))}
          />
        </div>

        <div className="ss-field">
          <label htmlFor="ss-quota">نوع سهمیه</label>
          <select id="ss-quota" className="ss-select" value={quota} onChange={(e) => setQuota(e.target.value as "free" | "q5")}>
            <option value="free">سهمیهٔ آزاد (مبنای ۲۸ رشته‌محل)</option>
            <option value="q5">سهمیهٔ ۵٪ ایثارگران (تطبیق تقریبی)</option>
          </select>
        </div>

        <div className="ss-field">
          <label htmlFor="ss-orient">گرایش موردعلاقه</label>
          <select id="ss-orient" className="ss-select" value={orientation} onChange={(e) => setOrientation(e.target.value)}>
            <option value="all">همهٔ گرایش‌های مجموعهٔ ۱۲۷۷</option>
            <option value="ai">هوش مصنوعی و رباتیک</option>
            <option value="software">مهندسی نرم‌افزار</option>
            <option value="arch-net">معماری و شبکه‌های کامپیوتری</option>
            <option value="security">رایانش امن</option>
            <option value="algo-bio">الگوریتم و بیوانفورماتیک</option>
          </select>
        </div>

        <div className="ss-field">
          <label htmlFor="ss-period">فیلتر دوره و شهریه</label>
          <select id="ss-period" className="ss-select" value={periodFilter} onChange={(e) => setPeriodFilter(e.target.value)}>
            <option value="all">همهٔ دوره‌ها (روزانه تا آزاد/مجازی)</option>
            <option value="day">فقط روزانهٔ رایگان</option>
            <option value="day-night">روزانه + نوبت دوم (شبانه)</option>
            <option value="no-disq">فقط دوره‌های بدون محرومیت سال بعد</option>
          </select>
        </div>

        <div className="ss-field">
          <label htmlFor="ss-city">موقعیت جغرافیایی</label>
          <select id="ss-city" className="ss-select" value={cityFilter} onChange={(e) => setCityFilter(e.target.value)}>
            <option value="all">کل کشور (تهران + استان‌ها)</option>
            <option value="tehran">فقط دانشگاه‌های تهران</option>
            <option value="province">فقط قطب‌های استانی</option>
          </select>
        </div>
      </div>

      <div className="ss-summary" aria-label="جمع‌بندی سه سبد انتخاب رشته">
        <div className="ss-kpi safe">
          <span>سبد انتخاب‌های مطمئن (شانس بالا)</span>
          <strong>{fa(counts.safe)} رشته‌محل</strong>
        </div>
        <div className="ss-kpi target">
          <span>سبد هدف منطقی (شانس خوب)</span>
          <strong>{fa(counts.target)} رشته‌محل</strong>
        </div>
        <div className="ss-kpi reach">
          <span>سبد خوش‌بینانه (ریسک حساب‌شده)</span>
          <strong>{fa(counts.reach)} رشته‌محل</strong>
        </div>
        <div className="ss-kpi">
          <span>فهرست انتخاب‌شدهٔ تو</span>
          <strong>{fa(pickedRows.length)} انتخاب ذخیره</strong>
        </div>
      </div>

      {pickedRows.length > 0 && (
        <div className="ss-shortlist" aria-label="پیش‌نویس چینش انتخاب رشته">
          <div className="ss-shortlist-head">
            <h3>پیش‌نویس چینش تو ({fa(pickedRows.length)} اولویت)</h3>
            <div className="ss-shortlist-actions">
              <button type="button" className="ss-btn-sm primary" onClick={copyShortlist}>
                {copied ? "کپی شد ✓" : "کپی متن چینش"}
              </button>
              <button type="button" className="ss-btn-sm" onClick={() => window.print()}>
                چاپ / ذخیره PDF
              </button>
              <button type="button" className="ss-btn-sm" onClick={() => setPickedIds([])}>
                پاک کردن
              </button>
            </div>
          </div>
          <ol>
            {pickedRows.map((item) => (
              <li key={item.id}>
                <strong>{item.university}</strong> — {item.program} ({item.period}) · میانهٔ رتبه: {fa(item.median)}
              </li>
            ))}
          </ol>
        </div>
      )}

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem" }}>
        <p style={{ margin: 0, fontSize: "0.85rem", color: "#475569" }}>
          نمایش {fa(visibleRows.length)} گزینه از {fa(evaluated.length)} رشته‌محل فیلترشده (بر پایهٔ ۱٬۹۸۲ کارنامهٔ واقعی ۱۴۰۰–۱۴۰۵).
        </p>
        <label style={{ display: "inline-flex", alignItems: "center", gap: "0.4rem", fontSize: "0.84rem", cursor: "pointer" }}>
          <input type="checkbox" checked={hideFar} onChange={(e) => setHideFar(e.target.checked)} />
          مخفی کردن گزینه‌های دور از بازهٔ فعلی ({fa(counts.far)})
        </label>
      </div>

      <div className="ss-table-wrap">
        <table className="ss-table">
          <thead>
            <tr>
              <th scope="col">دانشگاه</th>
              <th scope="col">گرایش</th>
              <th scope="col">دوره</th>
              <th scope="col">وضعیت شانس</th>
              <th scope="col">میانهٔ رتبه (چارک ۲۵ تا ۷۵٪)</th>
              <th scope="col">پایهٔ داده</th>
              <th scope="col">پیش‌نویس</th>
            </tr>
          </thead>
          <tbody>
            {visibleRows.length === 0 ? (
              <tr>
                <td colSpan={7}>
                  با این فیلترها گزینه‌ای در دسترس نیست؛ تیک مخفی کردن را بردار یا فیلتر دوره را به «همهٔ دوره‌ها» تغییر بده.
                </td>
              </tr>
            ) : (
              visibleRows.map(({ row, bucket }) => {
                const picked = pickedIds.includes(row.id);
                return (
                  <tr key={row.id}>
                    <td>
                      <Link href={row.guideHref} style={{ color: "#0b7a6a", fontWeight: 700, textDecoration: "none" }}>
                        {row.university}
                      </Link>
                    </td>
                    <td>{row.program}</td>
                    <td>
                      {row.period}
                      {row.period === "روزانه" ? "" : " · بدون محرومیت"}
                    </td>
                    <td>
                      <span className={`ss-badge ${bucket}`}>{BUCKET_META[bucket].label}</span>
                    </td>
                    <td className="tnum">
                      <strong>{fa(row.median)}</strong> ({fa(row.p25)} تا {fa(row.p75)})
                    </td>
                    <td className="tnum">{row.cards ? `${fa(row.cards)} کارنامهٔ واقعی` : "بازهٔ تحلیلی ۱۴۰۵"}</td>
                    <td>
                      <button
                        type="button"
                        className={`ss-pick-btn${picked ? " picked" : ""}`}
                        onClick={() => togglePick(row.id)}
                      >
                        {picked ? "در فهرست ✓" : "+ افزودن"}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
