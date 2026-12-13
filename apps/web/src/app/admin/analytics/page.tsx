"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "../../../lib/api";
import { toPersianDigits } from "../../../lib/format";
import {
  AdminPageHeader,
  Alert,
  Badge,
  Button,
  Card,
  ConfirmDialog,
  DataState,
  Select,
  TableWrap,
} from "../../../components/ds";

interface Backtest {
  id: string;
  estimatorVersion: string;
  sampleSize: number;
  coverageP50: number;
  coverageP80: number;
  meanAbsPercentError: number;
  computedAt: string;
}

interface MetricSummary {
  metric: "LCP" | "INP" | "CLS" | "FCP" | "TTFB";
  device: "all" | "mobile" | "desktop";
  count: number;
  p75: number | null;
  goodPercent: number;
  poorPercent: number;
  rating: "good" | "needs-improvement" | "poor" | null;
}

interface RouteVitalSummary {
  routeGroup: string;
  device: "mobile" | "desktop";
  samples: number;
  lcpP75: number | null;
  ttfbP75: number | null;
  inpP75: number | null;
  clsP75: number | null;
  fcpP75: number | null;
}

interface SeoTelemetry {
  windowDays: number;
  since: string;
  searches: {
    totalSearches: number;
    zeroResultSearches: number;
    topZeroResult: { query: string; count: number; lastSeenAt: string }[];
    topQueries: { query: string; count: number; avgResults: number; zeroCount: number; lastSeenAt: string }[];
  };
  webVitals: {
    totalSamples: number;
    byMetric: MetricSummary[];
    slowestRoutes: RouteVitalSummary[];
  };
}

const percent = (value: number, digits = 0) => `${toPersianDigits((value * 100).toFixed(digits))}٪`;

const RATING_BADGE: Record<string, { label: string; tone: "success" | "warning" | "danger" | "neutral" }> = {
  good: { label: "خوب", tone: "success" },
  "needs-improvement": { label: "نیازمند بهبود", tone: "warning" },
  poor: { label: "ضعیف", tone: "danger" },
};

const METRIC_LABELS: Record<MetricSummary["metric"], string> = {
  LCP: "LCP (بارگذاری محتوای اصلی)",
  INP: "INP (پاسخ به تعامل)",
  CLS: "CLS (ثبات چیدمان)",
  FCP: "FCP (اولین نمایش)",
  TTFB: "TTFB (زمان پاسخ سرور)",
};

function formatVital(metric: MetricSummary["metric"], value: number | null): string {
  if (value === null) return "—";
  if (metric === "CLS") return toPersianDigits(value.toFixed(3));
  if (value >= 1000) return `${toPersianDigits((value / 1000).toFixed(2))} ثانیه`;
  return `${toPersianDigits(Math.round(value))} ms`;
}

function faDate(iso: string): string {
  return new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
    timeZone: "Asia/Tehran",
    month: "short",
    day: "numeric",
  }).format(new Date(iso));
}

export default function AnalyticsAdminPage() {
  const [backtests, setBacktests] = useState<Backtest[]>([]);
  const [telemetry, setTelemetry] = useState<SeoTelemetry | null>(null);
  const [windowDays, setWindowDays] = useState(30);
  const [vitalDevice, setVitalDevice] = useState<"all" | "mobile" | "desktop">("all");
  const [searchTab, setSearchTab] = useState<"zero" | "all">("zero");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [runError, setRunError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [nextBacktests, nextTelemetry] = await Promise.all([
        apiFetch<Backtest[]>("/admin/analytics/backtests"),
        apiFetch<SeoTelemetry>(`/admin/analytics/seo-telemetry?days=${windowDays}`).catch(() => null),
      ]);
      setBacktests(nextBacktests);
      setTelemetry(nextTelemetry);
    } catch (err) {
      setError(err instanceof Error ? err.message : "خواندن داده‌های تحلیلی ممکن نشد.");
    } finally {
      setLoading(false);
    }
  }, [windowDays]);

  useEffect(() => {
    void load();
  }, [load]);

  async function runBacktest() {
    setRunning(true);
    setRunError(null);
    try {
      await apiFetch("/admin/analytics/backtest", { method: "POST" });
      setConfirming(false);
      await load();
    } catch (err) {
      setRunError(err instanceof Error ? err.message : "بک‌تست ناموفق بود.");
      setConfirming(false);
    } finally {
      setRunning(false);
    }
  }

  const visibleMetrics = (telemetry?.webVitals.byMetric ?? []).filter((m) => m.device === vitalDevice);
  const zeroQueries = telemetry?.searches.topZeroResult ?? [];
  const allQueries = telemetry?.searches.topQueries ?? [];

  return (
    <>
      <AdminPageHeader
        title="تحلیل سئو، سرعت واقعی و بک‌تست"
        description="پایش ناشناس جست‌وجوهای داخلی کاربران، سرعت واقعی مرورگرها (Core Web Vitals) و کالیبراسیون تخمین‌گر رتبه."
        action={
          <div style={{ display: "flex", gap: "var(--sp-2)", alignItems: "center" }}>
            <Select
              value={String(windowDays)}
              onChange={(event) => setWindowDays(Number(event.target.value))}
              aria-label="بازهٔ زمانی"
            >
              <option value="7">۷ روز اخیر</option>
              <option value="30">۳۰ روز اخیر</option>
              <option value="90">۹۰ روز اخیر</option>
            </Select>
            <Button variant="primary" onClick={() => setConfirming(true)}>اجرای بک‌تست تازه</Button>
          </div>
        }
      />

      <div className="ds-stack-lg">
        {runError && <Alert tone="danger">{runError}</Alert>}

        <Card padded={false}>
          <div className="ds-card-head" style={{ display: "flex", flexWrap: "wrap", gap: "var(--sp-3)", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h2 className="ds-card-title">جست‌وجوهای داخلی کاربران (کشف شکاف محتوا)</h2>
              <p>
                ثبت ناشناس عبارات جست‌وجوشده در <code dir="ltr">/search</code> —{" "}
                {telemetry
                  ? `${toPersianDigits(telemetry.searches.totalSearches)} جست‌وجو (${toPersianDigits(telemetry.searches.zeroResultSearches)} مورد بدون نتیجه)`
                  : "در حال بارگذاری…"}
              </p>
            </div>
            <div style={{ display: "flex", gap: "var(--sp-2)" }}>
              <Button size="sm" variant={searchTab === "zero" ? "primary" : "ghost"} onClick={() => setSearchTab("zero")}>
                بی‌نتیجه ({toPersianDigits(zeroQueries.length)})
              </Button>
              <Button size="sm" variant={searchTab === "all" ? "primary" : "ghost"} onClick={() => setSearchTab("all")}>
                همهٔ پرتکرارها ({toPersianDigits(allQueries.length)})
              </Button>
            </div>
          </div>
          <div className={`ds-card-body ${(searchTab === "zero" ? zeroQueries : allQueries).length && !loading ? "ds-card-body-flush" : ""}`}>
            <DataState
              loading={loading}
              error={error}
              isEmpty={(searchTab === "zero" ? zeroQueries : allQueries).length === 0}
              onRetry={load}
              emptyTitle={searchTab === "zero" ? "جست‌وجوی بی‌نتیجه‌ای در این بازه ثبت نشده" : "هنوز جست‌وجویی ثبت نشده"}
              emptyDescription="به‌محض اینکه کاربران در صفحهٔ جست‌وجوی سایت عبارتی را وارد کنند، آمار ناشناس آن اینجا نمایش داده می‌شود."
            >
              {searchTab === "zero" ? (
                <TableWrap>
                  <thead>
                    <tr>
                      <th>عبارت جست‌وجوشده (اولویت تولید محتوا)</th>
                      <th>تعداد تکرار بی‌نتیجه</th>
                      <th>آخرین جست‌وجو</th>
                    </tr>
                  </thead>
                  <tbody>
                    {zeroQueries.map((item) => (
                      <tr key={item.query}>
                        <td><strong>{item.query}</strong></td>
                        <td className="ds-table-numeric">{toPersianDigits(item.count)}</td>
                        <td>{faDate(item.lastSeenAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </TableWrap>
              ) : (
                <TableWrap>
                  <thead>
                    <tr>
                      <th>عبارت جست‌وجوشده</th>
                      <th>تعداد کل</th>
                      <th>میانگین نتایج</th>
                      <th>دفعات بی‌نتیجه</th>
                      <th>آخرین جست‌وجو</th>
                    </tr>
                  </thead>
                  <tbody>
                    {allQueries.map((item) => (
                      <tr key={item.query}>
                        <td><strong>{item.query}</strong></td>
                        <td className="ds-table-numeric">{toPersianDigits(item.count)}</td>
                        <td className="ds-table-numeric">{toPersianDigits(item.avgResults)}</td>
                        <td className="ds-table-numeric">
                          {item.zeroCount > 0 ? <Badge tone="warning">{toPersianDigits(item.zeroCount)}</Badge> : "۰"}
                        </td>
                        <td>{faDate(item.lastSeenAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </TableWrap>
              )}
            </DataState>
          </div>
        </Card>

        <Card padded={false}>
          <div className="ds-card-head" style={{ display: "flex", flexWrap: "wrap", gap: "var(--sp-3)", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <h2 className="ds-card-title">سرعت واقعی کاربران (Core Web Vitals — RUM)</h2>
              <p>
                صدک ۷۵ شاخص‌های حیاتی از مرورگر کاربران واقعی —{" "}
                {telemetry ? `${toPersianDigits(telemetry.webVitals.totalSamples)} نمونه در ${toPersianDigits(telemetry.windowDays)} روز اخیر` : "در حال بارگذاری…"}
              </p>
            </div>
            <div style={{ display: "flex", gap: "var(--sp-2)" }}>
              {(["all", "mobile", "desktop"] as const).map((d) => (
                <Button key={d} size="sm" variant={vitalDevice === d ? "primary" : "ghost"} onClick={() => setVitalDevice(d)}>
                  {d === "all" ? "همهٔ دستگاه‌ها" : d === "mobile" ? "موبایل" : "دسکتاپ"}
                </Button>
              ))}
            </div>
          </div>
          <div className={`ds-card-body ${(telemetry?.webVitals.totalSamples ?? 0) > 0 && !loading ? "ds-card-body-flush" : ""}`}>
            <DataState
              loading={loading}
              error={error}
              isEmpty={(telemetry?.webVitals.totalSamples ?? 0) === 0}
              onRetry={load}
              emptyTitle="هنوز نمونه‌ای از سرعت واقعی ثبت نشده"
              emptyDescription="پس از بازدید کاربران از صفحات عمومی سایت، شاخص‌های LCP، INP، CLS، FCP و TTFB به‌صورت ناشناس ثبت می‌شوند."
            >
              <TableWrap>
                <thead>
                  <tr>
                    <th>شاخص</th>
                    <th>صدک ۷۵ (p75)</th>
                    <th>وضعیت</th>
                    <th>درصد خوب</th>
                    <th>درصد ضعیف</th>
                    <th>تعداد نمونه</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleMetrics.map((m) => {
                    const badge = m.rating ? RATING_BADGE[m.rating] : { label: "بدون داده", tone: "neutral" as const };
                    return (
                      <tr key={m.metric}>
                        <td><strong>{METRIC_LABELS[m.metric]}</strong></td>
                        <td className="ds-table-numeric">{formatVital(m.metric, m.p75)}</td>
                        <td><Badge tone={badge.tone}>{badge.label}</Badge></td>
                        <td className="ds-table-numeric">{toPersianDigits(m.goodPercent)}٪</td>
                        <td className="ds-table-numeric">{toPersianDigits(m.poorPercent)}٪</td>
                        <td className="ds-table-numeric">{toPersianDigits(m.count)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </TableWrap>

              {(telemetry?.webVitals.slowestRoutes.length ?? 0) > 0 && (
                <div style={{ padding: "var(--sp-4)", borderTop: "1px solid var(--line)" }}>
                  <h3 style={{ margin: "0 0 var(--sp-3)", fontSize: "var(--text-md)" }}>تفکیک بر اساس قالب صفحه (کندترین LCP در بالا)</h3>
                  <TableWrap>
                    <thead>
                      <tr>
                        <th>قالب مسیر</th>
                        <th>دستگاه</th>
                        <th>LCP (p75)</th>
                        <th>TTFB (p75)</th>
                        <th>INP (p75)</th>
                        <th>CLS (p75)</th>
                        <th>نمونه‌ها</th>
                      </tr>
                    </thead>
                    <tbody>
                      {telemetry!.webVitals.slowestRoutes.map((row) => (
                        <tr key={`${row.routeGroup}:${row.device}`}>
                          <td className="ds-code" dir="ltr" style={{ textAlign: "right" }}>{row.routeGroup}</td>
                          <td>{row.device === "mobile" ? "موبایل" : "دسکتاپ"}</td>
                          <td className="ds-table-numeric">{formatVital("LCP", row.lcpP75)}</td>
                          <td className="ds-table-numeric">{formatVital("TTFB", row.ttfbP75)}</td>
                          <td className="ds-table-numeric">{formatVital("INP", row.inpP75)}</td>
                          <td className="ds-table-numeric">{formatVital("CLS", row.clsP75)}</td>
                          <td className="ds-table-numeric">{toPersianDigits(row.samples)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </TableWrap>
                </div>
              )}
            </DataState>
          </div>
        </Card>

        <Card padded={false}>
          <div className="ds-card-head">
            <div>
              <h2 className="ds-card-title">بک‌تست‌های تخمین رتبه</h2>
              <p>پوشش یعنی چند درصد رتبه‌های واقعی داخل بازهٔ اعلام‌شده افتاده‌اند.</p>
            </div>
          </div>
          <div className={`ds-card-body ${backtests.length && !loading && !error ? "ds-card-body-flush" : ""}`}>
            <DataState
              loading={loading}
              error={error}
              isEmpty={backtests.length === 0}
              onRetry={load}
              emptyTitle="هنوز بک‌تستی اجرا نشده"
              emptyDescription="برای سنجش دقت تخمین‌گر، یک بک‌تست اجرا کنید."
            >
              <TableWrap>
                <thead>
                  <tr>
                    <th>نسخهٔ تخمین‌گر</th>
                    <th>حجم نمونه</th>
                    <th>پوشش ۵۰٪</th>
                    <th>پوشش ۸۰٪</th>
                    <th>میانگین خطای درصدی</th>
                  </tr>
                </thead>
                <tbody>
                  {backtests.map((item) => (
                    <tr key={item.id}>
                      <td className="ds-code">{item.estimatorVersion}</td>
                      <td className="ds-table-numeric">{toPersianDigits(item.sampleSize)}</td>
                      <td className="ds-table-numeric">{percent(item.coverageP50)}</td>
                      <td className="ds-table-numeric">{percent(item.coverageP80)}</td>
                      <td className="ds-table-numeric">{percent(item.meanAbsPercentError, 1)}</td>
                    </tr>
                  ))}
                </tbody>
              </TableWrap>
            </DataState>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        open={confirming}
        title="اجرای بک‌تست تازه؟"
        description="این کار روی همهٔ کارنامه‌های موجود اجرا می‌شود و بسته به حجم داده ممکن است طول بکشد."
        confirmLabel="اجرا کن"
        busy={running}
        onConfirm={runBacktest}
        onCancel={() => setConfirming(false)}
      />
    </>
  );
}
