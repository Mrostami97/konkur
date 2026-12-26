import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. 100% (30/30) non-policy pages.xml FAQPage coverage: /daily, /results, /instructors, /about
const dailySrc = read("../src/app/daily/page.tsx");
assert.ok(dailySrc.includes("faqSchemaFromPairs"), "/daily must emit FAQPage JSON-LD");
assert.ok(dailySrc.includes('"@type": "WebApplication"'), "/daily must emit WebApplication JSON-LD");
assert.ok(
  dailySrc.includes("/guides/master-computer-1406-exam-session-time-management-and-order"),
  "/daily must link to 1-2-4 exam-session pacing guide",
);
assert.ok(dailySrc.includes("/evidence#bahmani-michigan-tech"), "/daily must link to Bahmani evidence");

const resultsSrc = read("../src/app/results/page.tsx");
assert.ok(resultsSrc.includes("faqSchemaFromPairs"), "/results must emit FAQPage JSON-LD");
assert.ok(resultsSrc.includes("RESULTS_FAQS"), "/results must render visible FAQ details");

const instructorsSrc = read("../src/app/instructors/page.tsx");
assert.ok(instructorsSrc.includes("faqSchemaFromPairs"), "/instructors must emit FAQPage JSON-LD");
assert.ok(instructorsSrc.includes("INSTRUCTORS_FAQS"), "/instructors must render visible FAQ details");

const aboutSrc = read("../src/app/about/page.tsx");
assert.ok(aboutSrc.includes("faqSchemaFromPairs"), "/about must emit FAQPage JSON-LD");
assert.ok(aboutSrc.includes("ABOUT_FAQS"), "/about must render visible FAQ details");

// 2. Contextual cross-links from /percent-calculator & /questions/authored into Phase 81/84 guides + Free-First /products.
const pcSrc = read("../src/app/percent-calculator/page.tsx");
assert.ok(
  pcSrc.includes("/guides/master-computer-1406-exam-session-time-management-and-order"),
  "/percent-calculator must link to exam-session pacing guide",
);
assert.ok(pcSrc.includes("/products"), "/percent-calculator must link to Free-First /products");

const authoredSrc = read("../src/app/questions/authored/page.tsx");
assert.ok(authoredSrc.includes('href="/products"'), "/questions/authored must link to Free-First /products");
assert.ok(
  authoredSrc.includes("/guides/master-computer-1406-study-mistakes-and-percentage-recovery"),
  "/questions/authored must link to study-mistakes recovery guide",
);
assert.ok(authoredSrc.includes("/evidence#bahmani-michigan-tech"), "/questions/authored must link to Bahmani evidence");

console.log(
  "Phase 85 100% (30/30) Non-Policy FAQPage Coverage (/daily, /results, /instructors, /about) & Tool Cross-Link tests passed.",
);
