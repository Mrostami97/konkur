import { useState } from "react";
import { Glyph } from "../../../components/SubjectIcon";
import modelJson from "../../../content/rank-model-1277.json";
import { formatPersianNumber, toPersianDigits } from "../../../lib/format";
import {
  BENCHMARK_1406_VERSION, SECTIONS_1406, average1406, compare1406, roundRank, yearsFor,
  type Quota, type RankModel, type YearModel,
} from "../../../lib/rank-model";

const model = modelJson as unknown as RankModel;
const totalWeight = SECTIONS_1406.reduce((sum, section) => sum + section.weight, 0);
const fa = (n: number) => formatPersianNumber(n, { maximumFractionDigits: 2 });
const rankLabel = (rank: number) => fa(roundRank(rank));

interface ResultProps {
  average: number;
  percents: number[];
  gpa: number | null;
  quota: Quota;
  hasError: boolean;
  sample: boolean;
}

export function Results1406({ average, percents, gpa, quota, hasError, sample }: ResultProps) {
  const [year, setYear] = useState(1404);
  const ready = Number.isFinite(average) && gpa !== null;
  const history = yearsFor(model, quota).reverse().map((item) => ({
    item, result: ready ? compare1406(model, item, average, gpa) : null,
  }));
  const { item, result } = history.find((row) => row.item.year === year) ?? history.find((row) => row.item.year === 1404) ?? history[0];
  const missing: string[] = SECTIONS_1406.filter((_, i) => !Number.isFinite(percents[i])).map((section) => section.title);
  if (gpa === null) missing.push("معدل");

  return (
    <section id="rc-comparison" className="rc-comparison" aria-labelledby="rc-output-title"
      data-estimator-version={BENCHMARK_1406_VERSION} data-model={model.generated}>
      <div className="rc-summary">
        <div className="rc-result-head">
          <h2 id="rc-output-title">{sample ? "نتیجهٔ نمونه" : "نتیجهٔ تخمین"}</h2>
          <a href="#rc-how">روش محاسبه <Glyph name="hint" /></a>
        </div>
        <div className="rc-shares">
          <div className="rc-ring">
            <svg viewBox="0 0 120 120" aria-hidden="true">
              {SECTIONS_1406.map(({ key, weight }, index) => {
                const offset = SECTIONS_1406.slice(0, index).reduce((sum, section) => sum + section.weight, 0);
                return (
                  <circle key={key} data-section={key} cx="60" cy="60" r="52" fill="none" strokeWidth="10"
                    pathLength={totalWeight} strokeDasharray={`${weight - 0.06} ${totalWeight}`} strokeDashoffset={-offset}
                    transform="rotate(-90 60 60)" />
                );
              })}
            </svg>
            <span>میانگین وزنی</span>
            <strong className="tnum" dir="ltr">{Number.isFinite(average) ? `${fa(average)}٪` : "—"}</strong>
          </div>
          <div className="rc-key">
            <h3>سهم هر بسته از میانگین</h3>
            {SECTIONS_1406.map(({ key, title, weight }) => (
              <div key={key} data-section={key}><i />{title}<b className="tnum">{fa(weight * 100 / totalWeight)}٪</b></div>
            ))}
          </div>
        </div>
        <div className="rc-benchmark">
          <div className="rc-result-head">
            <h3>رتبهٔ مقایسه‌ای</h3>
            <label>سال مرجع
              <select value={item.year} onChange={(e) => setYear(Number(e.target.value))}>
                {history.map(({ item: entry }) => <option key={entry.year} value={entry.year}>{toPersianDigits(entry.year)}</option>)}
              </select>
            </label>
          </div>
          <div role="status" aria-atomic="true">
            {!ready ? (
              <p>{hasError ? "ورودی‌های مشخص‌شده را اصلاح کن." : missing.length === 4 ? "سه درصد و معدل را وارد کن تا رتبه‌ات را ببینی." : `هنوز ${missing.join("، ")} را وارد نکرده‌ای.`}</p>
            ) : result ? (
              <>
                <div className="rc-rankline">
                  <strong>حدود <b className="tnum">{rankLabel(result.rank)}</b></strong>
                  <span>بازهٔ چهار کد در {toPersianDigits(item.year)}<b>{rankLabel(result.min)} تا {rankLabel(result.max)}</b></span>
                </div>
                <p>بر اساس {fa(item.cards)} کارنامهٔ سهمیهٔ {quota === "free" ? "آزاد" : "۵٪ ایثارگران"} در سال {toPersianDigits(item.year)}</p>
              </>
            ) : (
              <p>این میانگین و معدل خارج از محدودهٔ داده‌های {toPersianDigits(item.year)} است. {history.some((row) => row.result) ? "سال‌های دیگر را در جدول ببین." : "در این سهمیه برای تخمین رتبه دادهٔ کافی نداریم."}</p>
            )}
          </div>
          {!ready && <div className="rc-steps" aria-hidden="true">{[...percents, gpa].map((v, i) => <i data-filled={Number.isFinite(v)} key={i} />)}</div>}
        </div>
        <p className="rc-caveat">هنوز کارنامهٔ ۱۴۰۶ منتشر نشده است. این رتبه فقط برای مقایسه با سال مرجع است و دقت آن برای ۱۴۰۶ مشخص نیست.</p>
        {ready && (
          <details className="rc-history" open={!result}>
            <summary>مقایسه با همهٔ سال‌ها</summary>
            <table className="rc-table">
              <thead><tr><th>سال</th><th>کارنامه</th><th>رتبهٔ مقایسه‌ای</th></tr></thead>
              <tbody>
                {history.map(({ item: entry, result: match }) => (
                  <tr key={entry.year} data-on={entry.year === item.year || undefined}>
                    <th scope="row"><button type="button" aria-pressed={entry.year === item.year}
                      onClick={() => setYear(entry.year)}>{toPersianDigits(entry.year)}</button></th>
                    <td>{fa(entry.cards)}</td>
                    <td>{match ? rankLabel(match.rank) : "دادهٔ ناکافی"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        )}
      </div>
      <Improvement {...{ percents, average, gpa, item }} />
    </section>
  );
}

function Improvement({ percents, average, gpa, item }: Pick<ResultProps, "percents" | "average" | "gpa"> & { item: YearModel }) {
  const [points, setPoints] = useState(10);
  const ready = Number.isFinite(average);
  return (
    <div className="rc-improve">
      <div className="rc-result-head">
        <h3><Glyph name="bolt" />کدام بسته بیشتر اثر دارد؟</h3>
        <div className="rc-amount" role="group" aria-label="افزایش درصد">
          {[5, 10, 15].map((n) => <button key={n} type="button" dir="ltr" aria-pressed={n === points} onClick={() => setPoints(n)}>+{fa(n)}</button>)}
        </div>
      </div>
      <p>اگر فقط یک بسته را {fa(points)} واحد درصد بهتر بزنی، میانگینت چقدر بالا می‌رود؟</p>
      <div className="rc-forecast">
        {SECTIONS_1406.map(({ title, weight, key }, i) => {
          const gain = (ready ? Math.min(points, 100 - percents[i]) : points) * weight / totalWeight;
          const next = ready ? average1406(percents.map((v, j) => i === j ? Math.min(100, v + points) : v)) : NaN;
          const match = ready && gpa !== null ? compare1406(model, item, next, gpa) : null;
          return (
            <div key={key} data-section={key}>
              <span>{title}</span>
              <i><i style={{ width: `${gain * totalWeight / (4 * points) * 100}%` }} /></i>
              <b dir="ltr">+{fa(gain)}</b>
              {ready && gpa !== null && <span>{match ? `رتبهٔ ${rankLabel(match.rank)}` : "دادهٔ ناکافی"}</span>}
            </div>
          );
        })}
      </div>
      {ready && <small>سقف هر بسته ۱۰۰٪ است.{gpa !== null && ` رتبه‌ها با داده‌های ${toPersianDigits(item.year)} مقایسه شده‌اند.`}</small>}
    </div>
  );
}
