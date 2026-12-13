"use client";

import { useEffect } from "react";
import { API_URL } from "../lib/api";

type VitalMetric = "LCP" | "INP" | "CLS" | "FCP" | "TTFB";

const BOT_UA = /bot|crawl|spider|slurp|lighthouse|pagespeed|headless|bingpreview|yandex|baidu|duckduckbot/i;
const PRIVATE_PREFIXES = ["/admin", "/account", "/login", "/coach", "/cart", "/attempts", "/lessons"];

interface LayoutShiftEntry extends PerformanceEntry {
  value: number;
  hadRecentInput: boolean;
}

interface EventTimingEntry extends PerformanceEntry {
  interactionId?: number;
  duration: number;
}

function shouldSkipPath(pathname: string): boolean {
  return PRIVATE_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

function sendVital(metric: VitalMetric, value: number, route: string, device: "mobile" | "desktop") {
  if (!Number.isFinite(value) || value < 0) return;
  const endpoint = `${API_URL}/analytics/web-vitals`;
  const body = JSON.stringify({ metric, value, route, device });
  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([body], { type: "application/json" });
      if (navigator.sendBeacon(endpoint, blob)) return;
    }
    void fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
      credentials: "omit",
    }).catch(() => undefined);
  } catch {
    // Telemetry must never surface errors or interfere with browsing.
  }
}

/**
 * Zero-dependency anonymous Real User Monitoring (RUM) collector for Core Web Vitals
 * (LCP, INP, CLS, FCP, TTFB). Skips crawlers and private account/admin routes so
 * Googlebot crawl budget is untouched and zero PII is transmitted.
 */
export function WebVitalsReporter() {
  useEffect(() => {
    if (typeof window === "undefined" || typeof performance === "undefined" || typeof PerformanceObserver === "undefined") {
      return;
    }
    if (BOT_UA.test(navigator.userAgent || "")) return;
    const route = window.location.pathname || "/";
    if (shouldSkipPath(route)) return;

    const device: "mobile" | "desktop" = window.matchMedia?.("(max-width: 768px)").matches ? "mobile" : "desktop";
    const collected = new Map<VitalMetric, number>();
    let flushed = false;
    const observers: PerformanceObserver[] = [];

    // TTFB from Navigation Timing Level 2
    try {
      const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      if (nav && nav.responseStart > 0 && nav.responseStart < 60_000) {
        collected.set("TTFB", Math.round(nav.responseStart));
      }
    } catch {
      // Ignore browsers without navigation timing entries
    }

    // FCP
    try {
      const fcpObs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.name === "first-contentful-paint" && entry.startTime > 0) {
            collected.set("FCP", Math.round(entry.startTime));
          }
        }
      });
      fcpObs.observe({ type: "paint", buffered: true });
      observers.push(fcpObs);
    } catch {
      // Unsupported entry type
    }

    // LCP
    try {
      const lcpObs = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const last = entries[entries.length - 1];
        if (last && last.startTime > 0) {
          collected.set("LCP", Math.round(last.startTime));
        }
      });
      lcpObs.observe({ type: "largest-contentful-paint", buffered: true });
      observers.push(lcpObs);
    } catch {
      // Unsupported entry type
    }

    // CLS (session-window approximation accumulating non-input layout shifts)
    try {
      let clsTotal = 0;
      const clsObs = new PerformanceObserver((list) => {
        for (const raw of list.getEntries()) {
          const entry = raw as LayoutShiftEntry;
          if (!entry.hadRecentInput && entry.value > 0) {
            clsTotal += entry.value;
            collected.set("CLS", Math.round(clsTotal * 10_000) / 10_000);
          }
        }
      });
      clsObs.observe({ type: "layout-shift", buffered: true });
      observers.push(clsObs);
    } catch {
      // Unsupported entry type
    }

    // INP (worst interaction duration observed before page hide)
    try {
      let maxInteraction = 0;
      const inpObs = new PerformanceObserver((list) => {
        for (const raw of list.getEntries()) {
          const entry = raw as EventTimingEntry;
          if ((entry.interactionId ?? 0) > 0 && entry.duration > maxInteraction) {
            maxInteraction = entry.duration;
            collected.set("INP", Math.round(maxInteraction));
          }
        }
      });
      inpObs.observe({ type: "event", buffered: true, durationThreshold: 40 } as PerformanceObserverInit);
      observers.push(inpObs);
    } catch {
      // Unsupported entry type
    }

    const flush = () => {
      if (flushed) return;
      flushed = true;
      for (const obs of observers) {
        try {
          obs.disconnect();
        } catch {
          // Ignore disconnect errors
        }
      }
      for (const [metric, value] of collected.entries()) {
        sendVital(metric, value, route, device);
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden") flush();
    };
    document.addEventListener("visibilitychange", onVisibilityChange, { capture: true });
    window.addEventListener("pagehide", flush, { capture: true });
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange, { capture: true });
      window.removeEventListener("pagehide", flush, { capture: true });
      for (const obs of observers) {
        try {
          obs.disconnect();
        } catch {
          // Ignore
        }
      }
    };
  }, []);

  return null;
}
