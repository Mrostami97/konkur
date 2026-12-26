import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. Homepage Quick-Win clusters route PageRank directly to /apply, /evidence#bahmani-michigan-tech, /products, and breakout 1406 banks.
const homeSrc = read("../src/app/page.tsx");
for (const href of [
  'href: "/apply"',
  'href: "/evidence#bahmani-michigan-tech"',
  'href: "/products"',
  'href: "/questions/subjects/programming-fundamentals"',
  'href: "/questions/subjects/linear-algebra"',
]) {
  assert.ok(homeSrc.includes(href), `Homepage HOME_QUICK_WIN_CLUSTERS missing ${href}`);
}

// 2. Top-6 low-CTR GSC guides sharpened in DB_GUIDE_SEO_OVERRIDES with <=60 titles, 120..158 descriptions, and zero head-term cannibalization.
const guidesSrc = read("../src/app/guides/[slug]/page.tsx");
for (const slug of [
  "master-computer-exam-years-guide",
  "master-computer-1406-preparation-guide",
  "master-computer-subjects-and-coefficients-guide",
  "master-computer-admissions-guide",
  "master-computer-rank-and-percentage-guide",
  "master-computer-quota-gpa-guide",
]) {
  const m = guidesSrc.match(
    new RegExp(`"${slug}":\\s*\\{\\s*seoTitle:\\s*"([^"]+)",\\s*seoDescription:\\s*\\n?\\s*"([^"]+)"`),
  );
  assert.ok(m, `Missing Phase 79 guide override for ${slug}`);
  assert.ok(m[1].length <= 60, `Phase 79 guide seoTitle > 60 for ${slug}: ${m[1].length}`);
  assert.ok(m[2].length >= 120 && m[2].length <= 158, `Phase 79 guide seoDescription out of 120..158 for ${slug}: ${m[2].length}`);
  assert.ok(!m[1].startsWith("کنکور ارشد کامپیوتر"), `Phase 79 guide ${slug} must not cannibalize head term`);
}

// 3. Zero banned wording.
assert.ok(!homeSrc.includes("دام تستی") && !guidesSrc.includes("دام تستی"), "Phase 79 files must never contain banned wording");

console.log(
  "Phase 79 Homepage Authority Clusters (/apply, Bahmani PhD proof, /products, 1406 breakout banks) + Top-6 Low-CTR GSC Guides Strike tests passed.",
);
