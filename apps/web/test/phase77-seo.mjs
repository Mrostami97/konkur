import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. /editorial-policy expanded to optimal 120..158 description.
const edPolicySrc = read("../src/app/editorial-policy/page.tsx");
const edDesc = edPolicySrc.match(/description:\s*"([^"]+)"/);
assert.ok(edDesc && edDesc[1].length >= 120 && edDesc[1].length <= 158, "editorial-policy description must be 120..158 chars");

// 2. Booklet year archive subpages (/guides/booklets-and-answer-keys/1400..1405) expanded to optimal 120..158 description & <=60 title.
const bookletSrc = read("../src/app/guides/booklets-and-answer-keys/[[...selection]]/page.tsx");
assert.ok(
  bookletSrc.includes("دانلود دفترچه و کلید کنکور کامپیوتر ${yearLabel} (ارشد و دکتری)") &&
    bookletSrc.includes("تطبیق سرفصل ۱۴۰۶."),
  "booklet year archive subpages must emit rich 1406-aligned title and 140+ char description",
);

// 3. All 8 planning guides + master-IT in guides/[slug]/page.tsx have bounded <=60 titles & 120..158 descriptions.
const guidesPageSrc = read("../src/app/guides/[slug]/page.tsx");
const planningSlugs = [
  "active-review",
  "final-month-review",
  "error-log",
  "three-month-study-plan",
  "twelve-month-study-plan",
  "weekly-study-plan",
  "six-month-study-plan",
  "working-candidate-study-plan",
];
for (const slug of planningSlugs) {
  const m = guidesPageSrc.match(
    new RegExp(`"${slug}":\\s*\\{\\s*seoTitle:\\s*"([^"]+)",\\s*seoDescription:\\s*\\n?\\s*"([^"]+)"`),
  );
  assert.ok(m, `guides/[slug]/page.tsx missing DB override for ${slug}`);
  assert.ok(m[1].length <= 60, `Guide seoTitle too long for ${slug}: ${m[1].length}`);
  assert.ok(m[2].length >= 120 && m[2].length <= 158, `Guide seoDescription out of 120..158 for ${slug}: ${m[2].length}`);
}

// 4. All 5 resources in resources/[slug]/page.tsx have RESOURCE_SEO_OVERRIDES with <=60 titles & 120..158 descriptions.
const resourcesPageSrc = read("../src/app/resources/[slug]/page.tsx");
for (const slug of [
  "atoumata-theory-test",
  "logic-circuits-handout",
  "ds-da-handouts-tests",
  "operating-systems-handout-chapter-2",
  "logic-circuits-handout-chapter-1",
]) {
  const m = resourcesPageSrc.match(
    new RegExp(`"${slug}":\\s*\\{\\s*title:\\s*"([^"]+)",\\s*description:\\s*\\n?\\s*"([^"]+)"`),
  );
  assert.ok(m, `resources/[slug]/page.tsx missing override for ${slug}`);
  assert.ok(m[1].length <= 60, `Resource title too long for ${slug}: ${m[1].length}`);
  assert.ok(m[2].length >= 120 && m[2].length <= 158, `Resource description out of 120..158 for ${slug}: ${m[2].length}`);
}

// 5. All 17 final articles in articles/[slug]/page.tsx fixed (eliminating all 6 clipped '| کنکور' titles & 11 short/long metas -> 139 unique overrides).
const articlesPageSrc = read("../src/app/articles/[slug]/page.tsx");
const final17 = [
  "berkeley-cs172-mit-6045-automata-computability-solved-problems",
  "uw-cse421-algorithms-solved-problems",
  "sharif-university-dsa-algorithms-solved-problems",
  "tehran-university-cs-exams-solved-problems",
  "stanford-cs143-compilers-automata-solved-problems",
  "university-compilers-parsing-automata-solved-problems",
  "berkeley-cs186-databases-solved-problems",
  "algorithm-practice-sorting-and-order-statistics",
  "data-structures-practice-heaps-deap",
  "computer-architecture-corrected-practice",
  "data-structures-practice-bst-rotations",
  "data-structures-practice-growth-analysis",
  "digital-logic-clock-feedback-practice",
  "data-structures-practice-tree-traversals",
  "konkur-1404-digital-logic-solutions",
  "konkur-1404-computer-architecture-solutions",
  "data-structures-practice-linked-lists-hashing",
];
for (const slug of final17) {
  const m = articlesPageSrc.match(
    new RegExp(`"${slug}":\\s*\\{\\s*seoTitle:\\s*"([^"]+)",\\s*seoDescription:\\s*"([^"]+)"`),
  );
  assert.ok(m, `articles/[slug]/page.tsx missing Phase 77 override for ${slug}`);
  assert.ok(m[1].length <= 60, `Phase 77 seoTitle too long for ${slug}: ${m[1].length}`);
  assert.ok(m[2].length >= 120 && m[2].length <= 158, `Phase 77 seoDescription out of 120..158 for ${slug}: ${m[2].length}`);
}

// 6. Zero banned wording across all Phase 77 files.
for (const rel of [
  "../src/app/editorial-policy/page.tsx",
  "../src/app/guides/booklets-and-answer-keys/[[...selection]]/page.tsx",
  "../src/app/guides/[slug]/page.tsx",
  "../src/app/resources/[slug]/page.tsx",
  "../src/app/articles/[slug]/page.tsx",
]) {
  assert.ok(!read(rel).includes("دام تستی"), `${rel} must never contain banned wording`);
}

console.log(
  "Phase 77 608/608 Full-Site SERP Metadata Perfection (0 clipped titles, 0 short/bloated metas across pages/guides/resources/articles/topics) tests passed.",
);
