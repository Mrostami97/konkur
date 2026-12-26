import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. Validate all 5 new Phase 80 high-intent 1406 pillar guides (seoTitle <=60, description 120..158, >=2 tables, 5 FAQs, zero banned wording).
const src = read("../src/content/phase80-high-intent-guides.ts");
const expectedSlugs = [
  "master-computer-registration-card-and-exam-centers-1406",
  "master-computer-1406-results-timeline-and-selection-dates",
  "master-computer-tuition-fees-1406-night-pardis-azad",
  "master-computer-free-courses-and-self-study-1406",
  "master-computer-universities-apply-and-phd-abroad-ranking",
];

assert.ok(!src.includes("دام تستی"), "phase80-high-intent-guides.ts must never contain banned wording");
const parts = src.split(/\n  \{\s*\n    slug:\s*"/).slice(1);
assert.equal(parts.length, 5, `Expected 5 Phase 80 guides, got ${parts.length}`);

let totalTables = 0;
let totalFaqs = 0;
for (const slug of expectedSlugs) {
  const part = parts.find((p) => p.startsWith(`${slug}"`));
  assert.ok(part, `Missing Phase 80 guide: ${slug}`);
  const st = part.match(/seoTitle:\s*"([^"]+)"/);
  const desc = part.match(/description:\s*\n?\s*"([^"]+)"/);
  assert.ok(st && st[1].length <= 60, `Phase 80 ${slug} seoTitle must be <= 60, got ${st?.[1]?.length}`);
  assert.ok(desc && desc[1].length >= 120 && desc[1].length <= 158, `Phase 80 ${slug} description must be 120..158, got ${desc?.[1]?.length}`);
  const tables = (part.match(/table:\s*\{/g) || []).length;
  const faqs = (part.match(/question:\s*"/g) || []).length;
  assert.ok(tables >= 2, `Phase 80 ${slug} must include >= 2 data tables, got ${tables}`);
  assert.equal(faqs, 5, `Phase 80 ${slug} must include 5 FAQ items, got ${faqs}`);
  totalTables += tables;
  totalFaqs += faqs;
}

// 2. Full site-wide wiring across guides/[slug], guides/page, page.tsx, llms.txt, rss.xml, public-sitemaps, and bespoke share images.
for (const rel of [
  "../src/app/guides/[slug]/page.tsx",
  "../src/app/guides/page.tsx",
  "../src/app/page.tsx",
  "../src/app/llms.txt/route.ts",
  "../src/app/rss.xml/route.ts",
  "../src/lib/public-sitemaps.ts",
]) {
  assert.ok(read(rel).includes("phase80Guides"), `${rel} must wire phase80Guides`);
}

const shareImgSrc = read("../src/lib/subject-share-image.ts");
for (const slug of expectedSlugs) {
  assert.ok(shareImgSrc.includes(`"${slug}"`), `subject-share-image.ts missing share image for ${slug}`);
}

console.log(
  `Phase 80 5 High-Intent 1406 Pillar Guides (${totalTables} tables, ${totalFaqs} FAQPage pairs, full sitemap/RSS/llms.txt/share-image wiring) tests passed.`,
);
