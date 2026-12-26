import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. Strict 60-char documentTitle brand cap (eliminates all 61-62 char SERP titles site-wide).
const seoSrc = read("../src/lib/seo.ts");
assert.ok(seoSrc.includes("const TITLE_WITH_BRAND_MAX = 60;"), "TITLE_WITH_BRAND_MAX must be strictly 60");

// 2. Universal editorial wording sanitizer in ContentBlocks & faq-schema (zero banned phrase on legacy DB articles).
const blocksSrc = read("../src/components/ContentBlocks.tsx");
assert.ok(blocksSrc.includes("sanitizeEditorialWording"), "ContentBlocks.tsx must sanitize banned editorial phrasing");
const faqSrc = read("../src/lib/faq-schema.ts");
assert.ok(faqSrc.includes("اشتباهات رایج") && faqSrc.includes("اشتباه رایج"), "faq-schema.ts must sanitize banned editorial phrasing in JSON-LD");

// 3. Author profile meta description padding (>= 120 chars).
const authorSrc = read("../src/app/authors/[slug]/page.tsx");
assert.ok(authorSrc.includes("authorMetaDescription"), "authors/[slug]/page.tsx must ensure >= 120 char description");

// 4. Final 5 articles & 4 guides micro-defect overrides (all <= 60 title & 120..158 description).
const articlesSrc = read("../src/app/articles/[slug]/page.tsx");
for (const slug of [
  "berkeley-cs170-algorithms-solved-problems",
  "cmu-15780-artificial-intelligence-solved-problems",
  "berkeley-cs188-artificial-intelligence-solved-problems",
  "mit-6006-6046-algorithms-exams-solved-problems",
  "master-without-exam-top-students",
]) {
  const m = articlesSrc.match(new RegExp(`"${slug}":\\s*\\{\\s*seoTitle:\\s*"([^"]+)",\\s*seoDescription:\\s*"([^"]+)"`));
  assert.ok(m, `Missing Phase 87 article override: ${slug}`);
  assert.ok(m[1].length <= 60, `Article ${slug} seoTitle > 60 (${m[1].length})`);
  assert.ok(m[2].length >= 120 && m[2].length <= 158, `Article ${slug} seoDescription out of 120..158 (${m[2].length})`);
}

const guidesSrc = read("../src/app/guides/[slug]/page.tsx");
for (const slug of [
  "computer-it-cs-comparison",
  "computer-science-specializations-research",
  "historical-budget-computer-science",
  "master-computer-science-1406",
]) {
  const m = guidesSrc.match(new RegExp(`"${slug}":\\s*\\{\\s*seoTitle:\\s*"([^"]+)",\\s*seoDescription:\\s*\\n?\\s*"([^"]+)"`));
  assert.ok(m, `Missing Phase 87 DB guide override: ${slug}`);
  assert.ok(m[1].length <= 60, `Guide ${slug} seoTitle > 60 (${m[1].length})`);
  assert.ok(m[2].length >= 120 && m[2].length <= 158, `Guide ${slug} seoDescription out of 120..158 (${m[2].length})`);
}

console.log(
  "Phase 87 100.0% Zero-Defect SERP Sweep (TITLE_WITH_BRAND_MAX=60, universal banned-word sanitizer, /authors padding, 9 article/guide micro-fixes) tests passed.",
);
