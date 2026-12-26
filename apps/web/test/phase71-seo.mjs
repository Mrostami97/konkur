import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. CiteDataBox embeds sitewide head-keyword anchor (/) and Free-First /products funnel across all 11+ interactive tool pages.
const citeSrc = read("../src/components/CiteDataBox.tsx");
assert.ok(
  citeSrc.includes('href="/"') &&
    citeSrc.includes("مرجع کنکور ارشد کامپیوتر ۱۴۰۶") &&
    citeSrc.includes('href="/products"') &&
    citeSrc.includes("حداقل هزینه"),
  "CiteDataBox.tsx must provide head-keyword / anchor and Free-First /products funnel across all mounted tool hubs",
);

// 2. /evidence adds FAQPage JSON-LD + visible FAQs + direct /products and / links while preserving phd-student-sources.mp4 FIRST VideoObject.
const evidenceSrc = read("../src/app/evidence/page.tsx");
assert.ok(
  evidenceSrc.includes("EVIDENCE_FAQS") &&
    evidenceSrc.includes("faqSchemaFromPairs") &&
    evidenceSrc.includes('href="/products"') &&
    evidenceSrc.includes('href="/"'),
  "/evidence must emit FAQPage JSON-LD and link / and /products",
);
const firstVideoIdx = evidenceSrc.indexOf('"@type": "VideoObject"');
const firstVideoSnippet = evidenceSrc.slice(firstVideoIdx, firstVideoIdx + 280);
assert.ok(firstVideoSnippet.includes("studentVideo.title"), "/evidence FIRST VideoObject must remain studentVideo (phd-student-sources.mp4)");

// 3. /instructors upgrades title/description into bounded 1406 E-E-A-T bounds + Michigan Tech proof + Free-First /products.
const instructorsSrc = read("../src/app/instructors/page.tsx");
const insTitle = instructorsSrc.match(/const INSTRUCTORS_TITLE = "([^"]+)"/)?.[1] ?? "";
const insDesc = instructorsSrc.match(/const INSTRUCTORS_DESCRIPTION =\s*\n?\s*"([^"]+)"/)?.[1] ?? "";
assert.ok(insTitle.length > 20 && insTitle.length <= 60, `/instructors title out of bounds (${insTitle.length}): ${insTitle}`);
assert.ok(insDesc.length >= 120 && insDesc.length <= 158, `/instructors description out of 120..158 (${insDesc.length})`);
assert.ok(
  instructorsSrc.includes("/evidence#bahmani-michigan-tech") &&
    instructorsSrc.includes('href="/products"') &&
    instructorsSrc.includes('href="/"') &&
    instructorsSrc.includes("حداقل هزینه"),
  "/instructors must link Michigan Tech proof, /, and Free-First /products",
);

// 4. /consultations carries Free-First /products bridge.
const consultSrc = read("../src/app/consultations/page.tsx");
assert.ok(
  consultSrc.includes('href="/products"') && consultSrc.includes("حداقل هزینه"),
  "/consultations must carry Free-First /products bridge",
);

// 5. Top-60 GSC articles wave (10 more Tier-4 articles) carry bounded seoTitle (<= 60) & seoDescription (120..158).
const articlesSrc = read("../src/app/articles/[slug]/page.tsx");
for (const slug of [
  "master-computer-kntu-admission",
  "master-computer-iust-admission",
  "konkur-1404-artificial-intelligence-solutions",
  "konkur-1405-statistics-solutions",
  "digital-logic-questions-per-year",
  "konkur-1404-english-solutions",
  "master-it-question-budget",
  "artificial-intelligence-questions-per-year",
  "amortized-analysis",
  "admitted-averages-under-1406-weights",
]) {
  const m = articlesSrc.match(
    new RegExp(`"${slug}":\\s*\\{[\\s\\S]*?seoTitle:\\s*"([^"]+)"[\\s\\S]*?seoDescription:\\s*\\n?\\s*"([^"]+)"`),
  );
  assert.ok(m, `Missing Phase 71 ARTICLE_SEO_OVERRIDES for ${slug}`);
  assert.ok(m[1].length > 20 && m[1].length <= 60, `${slug} seoTitle out of bounds (${m[1].length}): ${m[1]}`);
  assert.ok(m[2].length >= 120 && m[2].length <= 158, `${slug} seoDescription out of 120..158 (${m[2].length})`);
}

// 6. Zero banned wording across all Phase 71 touched files.
for (const rel of [
  "../src/components/CiteDataBox.tsx",
  "../src/app/evidence/page.tsx",
  "../src/app/instructors/page.tsx",
  "../src/app/consultations/page.tsx",
  "../src/app/articles/[slug]/page.tsx",
]) {
  assert.ok(!read(rel).includes("دام تستی"), `${rel} must never contain banned wording`);
}

console.log(
  "Phase 71 Sitewide CiteDataBox Free-First/Home Funnel, /evidence FAQPage, /instructors + /consultations, and Top-60 GSC Articles tests passed.",
);
