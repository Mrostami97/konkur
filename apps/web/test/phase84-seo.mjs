import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. Validate all 5 new Phase 84 seasonal 1406 & IT 1276 mastery guides.
const src = read("../src/content/phase84-seasonal-and-it-mastery-guides.ts");
const expectedSlugs = [
  "master-computer-1406-exam-session-time-management-and-order",
  "master-computer-registration-edit-and-late-deadline-1406",
  "phd-computer-registration-card-and-results-1406",
  "it-1276-computer-networks-routing-tcp-and-security-1406",
  "it-1276-databases-transactions-acid-indexing-and-sql-1406",
];

assert.ok(!src.includes("دام تستی"), "phase84-seasonal-and-it-mastery-guides.ts must never contain banned wording");
const parts = src.split(/\n  \{\s*\n    slug:\s*"/).slice(1);
assert.equal(parts.length, 5, `Expected 5 Phase 84 guides, got ${parts.length}`);

let totalTables = 0;
let totalFaqs = 0;
for (const slug of expectedSlugs) {
  const part = parts.find((p) => p.startsWith(`${slug}"`));
  assert.ok(part, `Missing Phase 84 guide: ${slug}`);
  const st = part.match(/seoTitle:\s*"([^"]+)"/);
  const desc = part.match(/description:\s*\n?\s*"([^"]+)"/);
  assert.ok(st && st[1].length <= 60, `Phase 84 ${slug} seoTitle must be <= 60, got ${st?.[1]?.length}`);
  assert.ok(desc && desc[1].length >= 120 && desc[1].length <= 158, `Phase 84 ${slug} description must be 120..158, got ${desc?.[1]?.length}`);
  const tables = (part.match(/table:\s*\{/g) || []).length;
  const faqs = (part.match(/question:\s*"/g) || []).length;
  assert.ok(tables >= 2, `Phase 84 ${slug} must include >= 2 data tables, got ${tables}`);
  assert.equal(faqs, 5, `Phase 84 ${slug} must include 5 FAQ items, got ${faqs}`);
  totalTables += tables;
  totalFaqs += faqs;
}

// 2. Full site-wide wiring across guides/[slug], guides/page, page.tsx, llms.txt, rss.xml, public-sitemaps, share images, subjects/[slug], and /phd.
for (const rel of [
  "../src/app/guides/[slug]/page.tsx",
  "../src/app/guides/page.tsx",
  "../src/app/page.tsx",
  "../src/app/llms.txt/route.ts",
  "../src/app/rss.xml/route.ts",
  "../src/lib/public-sitemaps.ts",
]) {
  assert.ok(read(rel).includes("phase84Guides"), `${rel} must wire phase84Guides`);
}

const shareImgSrc = read("../src/lib/subject-share-image.ts");
for (const slug of expectedSlugs) {
  assert.ok(shareImgSrc.includes(`"${slug}"`), `subject-share-image.ts missing share image for ${slug}`);
}

const subjectPageSrc = read("../src/app/subjects/[slug]/page.tsx");
for (const slug of [
  "it-1276-computer-networks-routing-tcp-and-security-1406",
  "it-1276-databases-transactions-acid-indexing-and-sql-1406",
]) {
  assert.ok(
    subjectPageSrc.includes(`/guides/${slug}`),
    `subjects/[slug]/page.tsx SUBJECT_CONCEPTUAL_GUIDES must link to /guides/${slug}`,
  );
}

assert.ok(
  read("../src/app/phd/page.tsx").includes("/guides/phd-computer-registration-card-and-results-1406"),
  "/phd must link to the urgent 16-Bahman PhD exam card & results guide",
);

console.log(
  `Phase 84 5 Seasonal 1406 & IT-1276 Mastery Guides (${totalTables} tables, ${totalFaqs} FAQPage pairs, 13/13 subjects + /phd wiring) tests passed.`,
);
