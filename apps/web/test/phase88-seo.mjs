import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. Validate all 5 new Phase 88 MSc life/rules & CS-1209 guides.
const src = read("../src/content/phase88-msc-life-and-cs1209-guides.ts");
const expectedSlugs = [
  "master-computer-dormitory-scholarship-and-living-costs-tehran-1406",
  "master-computer-working-while-studying-and-class-schedules-1406",
  "master-computer-changing-orientation-and-transfer-rules-1406",
  "computer-science-1209-mathematical-logic-and-computability-1406",
  "master-computer-interview-and-portfolio-for-ta-and-labs-1406",
];

assert.ok(!src.includes("دام تستی"), "phase88-msc-life-and-cs1209-guides.ts must never contain banned wording");
const parts = src.split(/\n  \{\s*\n    slug:\s*"/).slice(1);
assert.equal(parts.length, 5, `Expected 5 Phase 88 guides, got ${parts.length}`);

let totalTables = 0;
let totalFaqs = 0;
for (const slug of expectedSlugs) {
  const part = parts.find((p) => p.startsWith(`${slug}"`));
  assert.ok(part, `Missing Phase 88 guide: ${slug}`);
  const st = part.match(/seoTitle:\s*"([^"]+)"/);
  const desc = part.match(/description:\s*\n?\s*"([^"]+)"/);
  assert.ok(st && st[1].length <= 60, `Phase 88 ${slug} seoTitle must be <= 60, got ${st?.[1]?.length}`);
  assert.ok(desc && desc[1].length >= 120 && desc[1].length <= 158, `Phase 88 ${slug} description must be 120..158, got ${desc?.[1]?.length}`);
  const tables = (part.match(/table:\s*\{/g) || []).length;
  const faqs = (part.match(/question:\s*"/g) || []).length;
  assert.ok(tables >= 2, `Phase 88 ${slug} must include >= 2 data tables, got ${tables}`);
  assert.equal(faqs, 5, `Phase 88 ${slug} must include 5 FAQ items, got ${faqs}`);
  totalTables += tables;
  totalFaqs += faqs;
}

// 2. Full site-wide wiring across guides/[slug], guides/page, page.tsx, llms.txt, rss.xml, public-sitemaps, share images, and topicSeoDescription 120-char floor.
for (const rel of [
  "../src/app/guides/[slug]/page.tsx",
  "../src/app/guides/page.tsx",
  "../src/app/page.tsx",
  "../src/app/llms.txt/route.ts",
  "../src/app/rss.xml/route.ts",
  "../src/lib/public-sitemaps.ts",
]) {
  assert.ok(read(rel).includes("phase88Guides"), `${rel} must wire phase88Guides`);
}

const shareImgSrc = read("../src/lib/subject-share-image.ts");
for (const slug of expectedSlugs) {
  assert.ok(shareImgSrc.includes(`"${slug}"`), `subject-share-image.ts missing share image for ${slug}`);
}

assert.ok(
  read("../src/lib/topic-hub.ts").includes("if (full.length < 120)"),
  "topic-hub.ts must enforce >= 120 char floor for short topic descriptions",
);

console.log(
  `Phase 88 5 MSc Life/Rules & CS-1209 Guides (${totalTables} tables, ${totalFaqs} FAQPage pairs) + Topic 120-char floor tests passed.`,
);
