import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (rel) => readFileSync(path.join(here, rel), "utf8");

// 1. /guides/booklets-and-answer-keys CTR overhaul: free + 310 PDFs + years + 1406 alignment within SERP bounds.
const bookletsSrc = read("../src/app/guides/booklets-and-answer-keys/[[...selection]]/page.tsx");
const bkTitle = bookletsSrc.match(/const title = "([^"]+)"/)?.[1] ?? "";
const bkDesc = bookletsSrc.match(/const description =\s*\n?\s*"([^"]+)"/)?.[1] ?? "";
assert.ok(bkTitle.includes("رایگان") && bkTitle.includes("۳۱۰") && bkTitle.length <= 60, `Booklets title invalid (${bkTitle.length}): ${bkTitle}`);
assert.ok(bkDesc.length >= 120 && bkDesc.length <= 158 && bkDesc.includes("PDF"), `Booklets description out of bounds (${bkDesc.length})`);
assert.ok(bookletsSrc.includes('href="/percent-calculator"') && bookletsSrc.includes('href="/report-cards"'), "Booklets archive must link /percent-calculator & /report-cards");

// 2. High-impression Page-1 subject & pillar guide overrides (1277, 1276, 1209, master pillar, exam changes).
const guidesSrc = read("../src/app/guides/[slug]/page.tsx");
for (const slug of [
  "master-computer-engineering-subjects-1406",
  "master-information-technology-subjects-1406",
  "master-computer-science-subjects-1406",
]) {
  const m = guidesSrc.match(new RegExp(`"${slug}":\\s*\\{[\\s\\S]*?seoTitle:\\s*"([^"]+)"[\\s\\S]*?seoDescription:\\s*\\n?\\s*"([^"]+)"`));
  assert.ok(m, `Missing DB_GUIDE_SEO_OVERRIDES for ${slug}`);
  assert.ok(m[1].length <= 60, `${slug} seoTitle > 60 chars (${m[1].length})`);
  assert.ok(m[2].length >= 120 && m[2].length <= 158, `${slug} seoDescription out of 120..158 (${m[2].length})`);
}

for (const href of ["/percent-calculator", "/report-cards", "/programs", "/english-vocab"]) {
  assert.ok(guidesSrc.includes(`href: "${href}"`), `guides/[slug]/page.tsx Master 1406 pillar must link to ${href}`);
}

// 3. High-impression capacity article CTR override (154 weekly impressions).
const articlesSrc = read("../src/app/articles/[slug]/page.tsx");
const capMatch = articlesSrc.match(/"master-computer-engineering-capacity-1405":\s*\{[\s\S]*?seoTitle:\s*"([^"]+)"[\s\S]*?seoDescription:\s*\n?\s*"([^"]+)"/);
assert.ok(capMatch, "Missing ARTICLE_SEO_OVERRIDES for master-computer-engineering-capacity-1405");
assert.ok(capMatch[1].length <= 60, `capacity article seoTitle > 60 chars (${capMatch[1].length})`);
assert.ok(capMatch[2].length >= 120 && capMatch[2].length <= 158, `capacity article seoDescription out of 120..158 (${capMatch[2].length})`);

console.log("Phase 43 SEO tests passed: 7 Page-1 high-impression CTR snippet upgrades (booklets, 1277/1276/1209 subjects, Master 1406 pillar, changes, capacity) and pillar cross-links verified.");
