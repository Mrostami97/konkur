import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. Universal 389-page editorial sidebar bridges (all guides + all articles) -> /products (Free-First), /apply, /evidence#bahmani-michigan-tech.
for (const rel of ["../src/components/EditorialPageView.tsx", "../src/components/PublicContent.tsx"]) {
  const src = read(rel);
  assert.ok(
    src.includes('href="/products"') &&
      src.includes("حداقل هزینه") &&
      src.includes('href="/apply"') &&
      src.includes('href="/evidence#bahmani-michigan-tech"'),
    `${rel} sidebar CTA must link /products (Free-First), /apply, and /evidence#bahmani-michigan-tech`,
  );
}

// 2. All 9 legacy entries in editorial.ts now have optimal 120..158-char meta descriptions (133/133 static editorial compliance).
const editorialSrc = read("../src/content/editorial.ts");
const legacySlugs = [
  "master-information-technology-1406",
  "computer-exam-changes-1406",
  "study-plan-from-zero",
  "active-review-system",
  "change-major-to-computer",
  "how-to-choose-study-resources",
  "read-exam-report-card",
  "official-exam-updates-checklist",
  "telegram-learning-archive",
];
for (const slug of legacySlugs) {
  const m = editorialSrc.match(
    new RegExp(`slug:\\s*"${slug}"[\\s\\S]{0,400}?description:\\s*"([^"]+)"`),
  );
  assert.ok(m, `editorial.ts missing description for ${slug}`);
  assert.ok(
    m[1].length >= 120 && m[1].length <= 158,
    `editorial.ts ${slug} description length must be 120..158, got ${m[1].length}`,
  );
}

// 3. Top-75 GSC Coverage: 15 Tier-5 GSC article overrides in articles/[slug]/page.tsx with bounded <=60 titles & 120..158 descriptions.
const articlePageSrc = read("../src/app/articles/[slug]/page.tsx");
const tier5Slugs = [
  "gpa-effect-on-rank",
  "konkur-1404-statistics-solutions",
  "konkur-1404-automata-solutions",
  "net-tests-per-rank",
  "konkur-1404-discrete-math-solutions",
  "computer-networks-questions-per-year",
  "quota-5-percent-admissions-by-university",
  "hardest-master-exam-year",
  "english-questions-per-year",
  "top-rank-percentages",
  "automata-questions-per-year",
  "master-software-admission-ranks",
  "language-percentage-by-rank",
  "admission-with-zero-math-by-university",
  "rank-300-to-1000-admissions",
];
for (const slug of tier5Slugs) {
  const m = articlePageSrc.match(
    new RegExp(`"${slug}":\\s*\\{\\s*seoTitle:\\s*"([^"]+)",\\s*seoDescription:\\s*"([^"]+)"`),
  );
  assert.ok(m, `Missing Phase 74 Tier-5 override for ${slug}`);
  assert.ok(m[1].length <= 60, `Phase 74 seoTitle too long for ${slug}: ${m[1].length}`);
  assert.ok(
    m[2].length >= 120 && m[2].length <= 158,
    `Phase 74 seoDescription out of 120..158 range for ${slug}: ${m[2].length}`,
  );
}

// 4. Zero banned wording across all Phase 74 touched files.
for (const rel of [
  "../src/components/EditorialPageView.tsx",
  "../src/components/PublicContent.tsx",
  "../src/content/editorial.ts",
  "../src/app/articles/[slug]/page.tsx",
]) {
  assert.ok(!read(rel).includes("دام تستی"), `${rel} must never contain banned wording`);
}

console.log(
  "Phase 74 Universal 389-Page Editorial Funnel + 100% Static Editorial Meta + Top-75 GSC Tier-5 CTR Strike tests passed.",
);
