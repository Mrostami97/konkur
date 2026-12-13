import { BadRequestException } from "@nestjs/common";
import { AnalyticsService } from "../src/modules/analytics/analytics.service";
import {
  aggregateSearchLogs,
  aggregateWebVitals,
  normalizeRouteGroup,
  rateWebVital,
  sanitizeWebVitalValue,
} from "../src/modules/analytics/seo-telemetry";
import { ContentDiscoveryService } from "../src/modules/content/content-discovery.service";
import { PrismaService } from "../src/prisma/prisma.service";

describe("SEO & RUM telemetry", () => {
  describe("route normalization and CWV rating", () => {
    it("collapses raw paths and strips query strings into low-cardinality route groups", () => {
      expect(normalizeRouteGroup("/")).toBe("/");
      expect(normalizeRouteGroup("/budget?utm=tg")).toBe("/budget");
      expect(normalizeRouteGroup("/articles/exam-1405-analysis")).toBe("/articles/[slug]");
      expect(normalizeRouteGroup("/guides/booklets-and-answer-keys/1405/computer-engineering")).toBe(
        "/guides/booklets-and-answer-keys",
      );
      expect(normalizeRouteGroup("/guides/master-computer-engineering-1406")).toBe("/guides/[slug]");
      expect(normalizeRouteGroup("/questions/subjects/digital-logic")).toBe("/questions/subjects/[subject]");
      expect(normalizeRouteGroup("/topics/os-sync-monitors")).toBe("/topics/[slug]");
      expect(normalizeRouteGroup("/rank-calculator/master-computer-engineering")).toBe("/rank-calculator/[slug]");
      expect(normalizeRouteGroup("/unknown/path/with/secret-id-123")).toBe("/other");
    });

    it("rates Core Web Vitals according to Google thresholds and rejects implausible values", () => {
      expect(rateWebVital("LCP", 2200)).toBe("good");
      expect(rateWebVital("LCP", 3200)).toBe("needs-improvement");
      expect(rateWebVital("LCP", 4500)).toBe("poor");
      expect(rateWebVital("CLS", 0.05)).toBe("good");
      expect(rateWebVital("CLS", 0.18)).toBe("needs-improvement");
      expect(rateWebVital("CLS", 0.31)).toBe("poor");
      expect(rateWebVital("INP", 150)).toBe("good");
      expect(rateWebVital("TTFB", 1900)).toBe("poor");

      expect(sanitizeWebVitalValue("CLS", 0.123456)).toBe(0.1235);
      expect(sanitizeWebVitalValue("CLS", 99)).toBeNull();
      expect(sanitizeWebVitalValue("LCP", -5)).toBeNull();
      expect(sanitizeWebVitalValue("LCP", 1842.6)).toBe(1843);
    });
  });

  describe("aggregation helpers", () => {
    it("computes p75, good/poor shares, and slowest route groups", () => {
      const agg = aggregateWebVitals([
        { metric: "LCP", value: 1800, rating: "good", routeGroup: "/", device: "mobile" },
        { metric: "LCP", value: 2200, rating: "good", routeGroup: "/", device: "mobile" },
        { metric: "LCP", value: 4600, rating: "poor", routeGroup: "/articles/[slug]", device: "mobile" },
        { metric: "LCP", value: 4800, rating: "poor", routeGroup: "/articles/[slug]", device: "mobile" },
        { metric: "TTFB", value: 950, rating: "needs-improvement", routeGroup: "/articles/[slug]", device: "mobile" },
      ]);
      expect(agg.totalSamples).toBe(5);
      const mobileLcp = agg.byMetric.find((m) => m.metric === "LCP" && m.device === "mobile");
      expect(mobileLcp).toMatchObject({ count: 4, p75: 4600, goodPercent: 50, poorPercent: 50, rating: "poor" });
      expect(agg.slowestRoutes[0]).toMatchObject({
        routeGroup: "/articles/[slug]",
        device: "mobile",
        lcpP75: 4800,
        ttfbP75: 950,
      });
    });

    it("surfaces top zero-result searches separately from overall search volume", () => {
      const t1 = new Date("2026-12-12T10:00:00Z");
      const t2 = new Date("2026-12-12T12:00:00Z");
      const agg = aggregateSearchLogs([
        { query: "دکتری هوش مصنوعی", resultCount: 0, createdAt: t1 },
        { query: "دکتری هوش مصنوعی", resultCount: 0, createdAt: t2 },
        { query: "دایکسترا", resultCount: 4, createdAt: t1 },
      ]);
      expect(agg.totalSearches).toBe(3);
      expect(agg.zeroResultSearches).toBe(2);
      expect(agg.topZeroResult).toEqual([{ query: "دکتری هوش مصنوعی", count: 2, lastSeenAt: t2.toISOString() }]);
      expect(agg.topQueries[0]).toMatchObject({ query: "دکتری هوش مصنوعی", count: 2, avgResults: 0, zeroCount: 2 });
    });
  });

  describe("AnalyticsService & ContentDiscoveryService integration", () => {
    it("persists sanitized anonymous web-vital samples and rejects implausible CLS values", async () => {
      const create = jest.fn().mockResolvedValue({ id: "v-1" });
      const prisma = {
        webVitalSample: { create, findMany: jest.fn().mockResolvedValue([]) },
        siteSearchLog: { findMany: jest.fn().mockResolvedValue([]) },
      };
      const service = new AnalyticsService(prisma as unknown as PrismaService);

      const res = await service.recordWebVital({
        metric: "LCP",
        value: 2150.4,
        route: "/articles/exam-1405-analysis?ref=gsc",
        device: "mobile",
      });
      expect(res).toEqual({ accepted: true, routeGroup: "/articles/[slug]", rating: "good" });
      expect(create).toHaveBeenCalledWith({
        data: { metric: "LCP", value: 2150, rating: "good", routeGroup: "/articles/[slug]", device: "mobile" },
      });

      await expect(
        service.recordWebVital({ metric: "CLS", value: 55, route: "/", device: "desktop" }),
      ).rejects.toBeInstanceOf(BadRequestException);
    });

    it("logs anonymous first-page site searches without blocking or storing PII", async () => {
      const logCreate = jest.fn().mockResolvedValue({ id: "s-1" });
      const prisma = {
        article: { findMany: jest.fn().mockResolvedValue([]) },
        resource: { findMany: jest.fn().mockResolvedValue([]) },
        subject: { findMany: jest.fn().mockResolvedValue([]) },
        topic: { findMany: jest.fn().mockResolvedValue([]) },
        contributorProfile: { findMany: jest.fn().mockResolvedValue([]) },
        contentVersion: { findMany: jest.fn().mockResolvedValue([]) },
        siteSearchLog: { create: logCreate },
      };
      const discovery = new ContentDiscoveryService(prisma as unknown as PrismaService);

      await discovery.search({ q: "  کارنامه دکتری ۱۴۰۵  ", page: 1, limit: 12 });
      expect(logCreate).toHaveBeenCalledWith({
        data: { query: "کارنامه دکتری ۱۴۰۵", resultCount: 0 },
      });

      logCreate.mockClear();
      await discovery.search({ q: "کارنامه دکتری ۱۴۰۵", page: 2, limit: 12 });
      expect(logCreate).not.toHaveBeenCalled();
    });
  });
});
