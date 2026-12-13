import { WEB_VITAL_METRICS, type WebVitalDevice, type WebVitalMetric } from "./dto/web-vital.dto";

export type WebVitalRating = "good" | "needs-improvement" | "poor";

const CWV_THRESHOLDS: Record<WebVitalMetric, readonly [number, number]> = {
  LCP: [2500, 4000],
  INP: [200, 500],
  CLS: [0.1, 0.25],
  FCP: [1800, 3000],
  TTFB: [800, 1800],
};

/** Classifies a Core Web Vital measurement using Google's official thresholds. */
export function rateWebVital(metric: WebVitalMetric, value: number): WebVitalRating {
  const [goodMax, poorMin] = CWV_THRESHOLDS[metric];
  if (value <= goodMax) return "good";
  if (value <= poorMin) return "needs-improvement";
  return "poor";
}

/** Caps plausible ranges (e.g. CLS cannot realistically exceed 50) to reject corrupted browser readings. */
export function sanitizeWebVitalValue(metric: WebVitalMetric, value: number): number | null {
  if (!Number.isFinite(value) || value < 0) return null;
  if (metric === "CLS") return value <= 50 ? Math.round(value * 10_000) / 10_000 : null;
  return value <= 60_000 ? Math.round(value) : null;
}

/**
 * Collapses arbitrary browser paths into low-cardinality route templates so
 * RUM data never stores query strings, user IDs, or unbounded slugs.
 */
export function normalizeRouteGroup(rawRoute: string): string {
  const clean = rawRoute.split(/[?#]/, 1)[0].trim().replace(/\/+$/, "") || "/";
  if (clean === "/") return "/";
  if (clean === "/budget") return "/budget";
  if (clean === "/programs") return "/programs";
  if (clean === "/admissions") return "/admissions";
  if (clean === "/report-cards") return "/report-cards";
  if (clean === "/products") return "/products";
  if (clean === "/courses") return "/courses";
  if (clean === "/resources") return "/resources";
  if (clean === "/lesson-notes") return "/lesson-notes";
  if (clean === "/free-videos") return "/free-videos";
  if (clean === "/articles") return "/articles";
  if (clean === "/guides") return "/guides";
  if (clean === "/subjects") return "/subjects";
  if (clean === "/exams") return "/exams";
  if (clean === "/questions") return "/questions";
  if (clean === "/questions/subjects") return "/questions/subjects";
  if (clean === "/questions/build") return "/questions/build";
  if (clean === "/search") return "/search";
  if (clean === "/rank-calculator" || clean.startsWith("/rank-calculator/")) return "/rank-calculator/[slug]";
  if (clean.startsWith("/articles/")) return "/articles/[slug]";
  if (clean.startsWith("/guides/booklets-and-answer-keys")) return "/guides/booklets-and-answer-keys";
  if (clean.startsWith("/guides/")) return "/guides/[slug]";
  if (clean.startsWith("/questions/subjects/")) return "/questions/subjects/[subject]";
  if (clean.startsWith("/questions/")) return "/questions/[id]";
  if (clean.startsWith("/topics/")) return "/topics/[slug]";
  if (clean.startsWith("/subjects/")) return "/subjects/[slug]";
  if (clean.startsWith("/resources/")) return "/resources/[slug]";
  if (clean.startsWith("/courses/")) return "/courses/[slug]";
  if (clean.startsWith("/universities/")) return "/universities/[code]";
  if (clean.startsWith("/authors/")) return "/authors/[slug]";
  return "/other";
}

export function p75(values: number[]): number | null {
  if (values.length === 0) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.ceil(sorted.length * 0.75) - 1);
  return sorted[idx];
}

export interface RawVitalRow {
  metric: string;
  value: number;
  rating: string;
  routeGroup: string;
  device: string;
}

export interface MetricSummary {
  metric: WebVitalMetric;
  device: "all" | WebVitalDevice;
  count: number;
  p75: number | null;
  goodPercent: number;
  poorPercent: number;
  rating: WebVitalRating | null;
}

export interface RouteVitalSummary {
  routeGroup: string;
  device: WebVitalDevice;
  samples: number;
  lcpP75: number | null;
  ttfbP75: number | null;
  inpP75: number | null;
  clsP75: number | null;
  fcpP75: number | null;
}

export function aggregateWebVitals(rows: RawVitalRow[]): {
  totalSamples: number;
  byMetric: MetricSummary[];
  slowestRoutes: RouteVitalSummary[];
} {
  const byMetric: MetricSummary[] = [];
  for (const metric of WEB_VITAL_METRICS) {
    const metricRows = rows.filter((r) => r.metric === metric);
    for (const device of ["all", "mobile", "desktop"] as const) {
      const subset = device === "all" ? metricRows : metricRows.filter((r) => r.device === device);
      const val = p75(subset.map((r) => r.value));
      const count = subset.length;
      const goodCount = subset.filter((r) => r.rating === "good").length;
      const poorCount = subset.filter((r) => r.rating === "poor").length;
      byMetric.push({
        metric,
        device,
        count,
        p75: val === null ? null : metric === "CLS" ? Math.round(val * 1000) / 1000 : Math.round(val),
        goodPercent: count ? Math.round((goodCount / count) * 100) : 0,
        poorPercent: count ? Math.round((poorCount / count) * 100) : 0,
        rating: val === null ? null : rateWebVital(metric, val),
      });
    }
  }

  const routeMap = new Map<
    string,
    { routeGroup: string; device: WebVitalDevice; buckets: Record<WebVitalMetric, number[]>; samples: number }
  >();
  for (const row of rows) {
    if (row.device !== "mobile" && row.device !== "desktop") continue;
    if (!(WEB_VITAL_METRICS as readonly string[]).includes(row.metric)) continue;
    const key = `${row.routeGroup}::${row.device}`;
    let entry = routeMap.get(key);
    if (!entry) {
      entry = {
        routeGroup: row.routeGroup,
        device: row.device,
        buckets: { LCP: [], INP: [], CLS: [], FCP: [], TTFB: [] },
        samples: 0,
      };
      routeMap.set(key, entry);
    }
    entry.buckets[row.metric as WebVitalMetric].push(row.value);
    entry.samples += 1;
  }

  const slowestRoutes: RouteVitalSummary[] = [...routeMap.values()]
    .map((entry) => {
      const lcp = p75(entry.buckets.LCP);
      const ttfb = p75(entry.buckets.TTFB);
      const inp = p75(entry.buckets.INP);
      const cls = p75(entry.buckets.CLS);
      const fcp = p75(entry.buckets.FCP);
      return {
        routeGroup: entry.routeGroup,
        device: entry.device,
        samples: entry.samples,
        lcpP75: lcp === null ? null : Math.round(lcp),
        ttfbP75: ttfb === null ? null : Math.round(ttfb),
        inpP75: inp === null ? null : Math.round(inp),
        clsP75: cls === null ? null : Math.round(cls * 1000) / 1000,
        fcpP75: fcp === null ? null : Math.round(fcp),
      };
    })
    .sort((a, b) => (b.lcpP75 ?? b.ttfbP75 ?? -1) - (a.lcpP75 ?? a.ttfbP75 ?? -1) || b.samples - a.samples)
    .slice(0, 20);

  return { totalSamples: rows.length, byMetric, slowestRoutes };
}

export interface RawSearchRow {
  query: string;
  resultCount: number;
  createdAt: Date;
}

export function aggregateSearchLogs(rows: RawSearchRow[]) {
  const map = new Map<
    string,
    { query: string; count: number; totalResults: number; zeroCount: number; lastSeenAt: Date }
  >();
  let zeroResultSearches = 0;

  for (const row of rows) {
    if (row.resultCount === 0) zeroResultSearches += 1;
    const prev = map.get(row.query);
    if (!prev) {
      map.set(row.query, {
        query: row.query,
        count: 1,
        totalResults: row.resultCount,
        zeroCount: row.resultCount === 0 ? 1 : 0,
        lastSeenAt: row.createdAt,
      });
    } else {
      prev.count += 1;
      prev.totalResults += row.resultCount;
      if (row.resultCount === 0) prev.zeroCount += 1;
      if (row.createdAt > prev.lastSeenAt) prev.lastSeenAt = row.createdAt;
    }
  }

  const all = [...map.values()];
  const topZeroResult = all
    .filter((item) => item.zeroCount > 0)
    .sort((a, b) => b.zeroCount - a.zeroCount || b.lastSeenAt.getTime() - a.lastSeenAt.getTime())
    .slice(0, 30)
    .map((item) => ({
      query: item.query,
      count: item.zeroCount,
      lastSeenAt: item.lastSeenAt.toISOString(),
    }));

  const topQueries = all
    .sort((a, b) => b.count - a.count || b.lastSeenAt.getTime() - a.lastSeenAt.getTime())
    .slice(0, 30)
    .map((item) => ({
      query: item.query,
      count: item.count,
      avgResults: Math.round((item.totalResults / item.count) * 10) / 10,
      zeroCount: item.zeroCount,
      lastSeenAt: item.lastSeenAt.toISOString(),
    }));

  return {
    totalSearches: rows.length,
    zeroResultSearches,
    topZeroResult,
    topQueries,
  };
}
