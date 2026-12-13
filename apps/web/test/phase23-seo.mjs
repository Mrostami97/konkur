import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (rel) => readFileSync(path.join(here, rel), "utf8");

// 1. datasetCreator() in lib/seo.ts must emit plain Organization (never EducationalOrganization / #organization ref).
const seoSrc = read("../src/lib/seo.ts");
assert.ok(
  seoSrc.includes("export function datasetCreator()") &&
    seoSrc.includes('"@type": "Organization"') &&
    !seoSrc.slice(seoSrc.indexOf("export function datasetCreator()")).includes("/#organization"),
  "datasetCreator() must emit an inline Schema.org Organization without merging into EducationalOrganization",
);

// 2. All 4 Dataset JSON-LD pages must declare creator: datasetCreator() AND license: absoluteUrl("/source-policy").
const datasetPages = [
  "../src/app/budget/page.tsx",
  "../src/app/guides/booklets-and-answer-keys/[[...selection]]/page.tsx",
  "../src/app/programs/page.tsx",
  "../src/app/report-cards/page.tsx",
];
for (const rel of datasetPages) {
  const src = read(rel);
  assert.ok(src.includes("creator: datasetCreator()"), `${rel} must use datasetCreator() for Dataset.creator`);
  assert.ok(
    src.includes('license: absoluteUrl("/source-policy")'),
    `${rel} must declare Dataset.license pointing to /source-policy`,
  );
  assert.ok(
    !src.includes('creator: { "@id": absoluteUrl("/#organization") }'),
    `${rel} must not reference EducationalOrganization via /#organization in Dataset.creator`,
  );
}

// 3. WebVitalsReporter must skip bots and private paths, send to /analytics/web-vitals, and be mounted in RootLayout.
const reporterSrc = read("../src/components/WebVitalsReporter.tsx");
assert.ok(
  reporterSrc.includes("/analytics/web-vitals") &&
    reporterSrc.includes("BOT_UA") &&
    reporterSrc.includes('"/admin"') &&
    reporterSrc.includes('"/account"'),
  "WebVitalsReporter must skip bots and private routes and post to /analytics/web-vitals",
);

const layoutSrc = read("../src/app/layout.tsx");
assert.ok(
  layoutSrc.includes("WebVitalsReporter") && layoutSrc.includes("<WebVitalsReporter />"),
  "RootLayout must mount <WebVitalsReporter />",
);

// 4. Admin analytics page must surface /admin/analytics/seo-telemetry (zero-result searches + RUM web vitals).
const adminAnalyticsSrc = read("../src/app/admin/analytics/page.tsx");
assert.ok(
  adminAnalyticsSrc.includes("/admin/analytics/seo-telemetry") &&
    adminAnalyticsSrc.includes("جست‌وجوهای داخلی کاربران") &&
    adminAnalyticsSrc.includes("Core Web Vitals"),
  "Admin analytics page must render on-site search telemetry and RUM Web Vitals",
);

console.log("Phase 23 SEO tests passed: 4 Dataset creators/licenses, anonymous RUM Web Vitals, and search telemetry UI verified.");
