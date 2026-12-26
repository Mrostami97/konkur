import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. Validate all 5 new Phase 82 subject mastery guides completing 100% of all 11 official 1406 Set-1277 subjects.
const src = read("../src/content/phase82-remaining-subjects-guides.ts");
const expectedSlugs = [
  "automata-turing-machines-decidability-and-rice-theorem-1406",
  "artificial-intelligence-heuristics-alpha-beta-and-bayesian-1406",
  "discrete-math-graph-theory-combinatorics-and-recurrences-1406",
  "linear-algebra-orthogonality-svd-and-determinants-1406",
  "programming-fundamentals-c-memory-structs-and-recursion-1406",
];

assert.ok(!src.includes("دام تستی"), "phase82-remaining-subjects-guides.ts must never contain banned wording");
const parts = src.split(/\n  \{\s*\n    slug:\s*"/).slice(1);
assert.equal(parts.length, 5, `Expected 5 Phase 82 guides, got ${parts.length}`);

let totalTables = 0;
let totalFaqs = 0;
for (const slug of expectedSlugs) {
  const part = parts.find((p) => p.startsWith(`${slug}"`));
  assert.ok(part, `Missing Phase 82 guide: ${slug}`);
  const st = part.match(/seoTitle:\s*"([^"]+)"/);
  const desc = part.match(/description:\s*\n?\s*"([^"]+)"/);
  assert.ok(st && st[1].length <= 60, `Phase 82 ${slug} seoTitle must be <= 60, got ${st?.[1]?.length}`);
  assert.ok(desc && desc[1].length >= 120 && desc[1].length <= 158, `Phase 82 ${slug} description must be 120..158, got ${desc?.[1]?.length}`);
  const tables = (part.match(/table:\s*\{/g) || []).length;
  const faqs = (part.match(/question:\s*"/g) || []).length;
  assert.ok(tables >= 2, `Phase 82 ${slug} must include >= 2 data tables, got ${tables}`);
  assert.equal(faqs, 5, `Phase 82 ${slug} must include 5 FAQ items, got ${faqs}`);
  totalTables += tables;
  totalFaqs += faqs;
}

// Automata mastery guide must bridge to Ms. Bahmani's Michigan Tech PhD TOC evidence & Free-First funnel.
assert.ok(
  src.includes("/evidence#bahmani-michigan-tech"),
  "Phase 82 automata mastery guide must link to /evidence#bahmani-michigan-tech",
);

// 2. Full site-wide wiring across guides/[slug], guides/page, page.tsx, llms.txt, rss.xml, public-sitemaps, share images, and subjects/[slug].
for (const rel of [
  "../src/app/guides/[slug]/page.tsx",
  "../src/app/guides/page.tsx",
  "../src/app/page.tsx",
  "../src/app/llms.txt/route.ts",
  "../src/app/rss.xml/route.ts",
  "../src/lib/public-sitemaps.ts",
]) {
  assert.ok(read(rel).includes("phase82Guides"), `${rel} must wire phase82Guides`);
}

const shareImgSrc = read("../src/lib/subject-share-image.ts");
for (const slug of expectedSlugs) {
  assert.ok(shareImgSrc.includes(`"${slug}"`), `subject-share-image.ts missing share image for ${slug}`);
}

const subjectPageSrc = read("../src/app/subjects/[slug]/page.tsx");
for (const slug of expectedSlugs) {
  assert.ok(
    subjectPageSrc.includes(`/guides/${slug}`),
    `subjects/[slug]/page.tsx SUBJECT_CONCEPTUAL_GUIDES must link to /guides/${slug}`,
  );
}

console.log(
  `Phase 82 5 Remaining 1406 Subject Mastery Guides (${totalTables} tables, ${totalFaqs} FAQPage pairs, 11/11 subject-pillar completion) tests passed.`,
);
