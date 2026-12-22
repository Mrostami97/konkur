import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (rel) => readFileSync(path.join(here, rel), "utf8");

const src = read("../src/content/phase47-conceptual-and-decisions.ts");
assert.ok(!src.includes("دام تستی"), "phase47 guides must never use prohibited phrasing");

const slugs = [...src.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]);
const seoTitles = [...src.matchAll(/seoTitle:\s*"([^"]+)"/g)].map((m) => m[1]);
const descs = [...src.matchAll(/description:\s*\n?\s*"([^"]+)"/g)].map((m) => m[1]);
const tables = (src.match(/table:\s*\{/g) || []).length;
const faqs = (src.match(/question:\s*"/g) || []).length;

assert.equal(slugs.length, 12, `Expected 12 Phase 47 guides, got ${slugs.length}`);
assert.equal(new Set(slugs).size, 12, "Phase 47 guide slugs must be unique");
assert.equal(seoTitles.length, 12);
assert.equal(descs.length, 12);
assert.ok(tables >= 12, `Expected >= 12 data tables (got ${tables})`);
assert.ok(faqs >= 60, `Expected >= 60 FAQ pairs (got ${faqs})`);

for (let i = 0; i < slugs.length; i += 1) {
  assert.ok(seoTitles[i].length <= 60, `Phase 47 ${slugs[i]} seoTitle > 60 (${seoTitles[i].length}): ${seoTitles[i]}`);
  assert.ok(descs[i].length >= 120 && descs[i].length <= 158, `Phase 47 ${slugs[i]} desc out of 120..158 (${descs[i].length})`);
}

// Upward anchor to Homepage / across all 12 guides
const rootLinks = (src.match(/href:\s*"\/"/g) || []).length;
assert.equal(rootLinks, 12, `Every Phase 47 guide must funnel upward to / (got ${rootLinks})`);

// Share image mapping & discovery wiring
const shareSrc = read("../src/lib/subject-share-image.ts");
for (const slug of slugs) {
  assert.ok(shareSrc.includes(`"${slug}"`), `subject-share-image.ts missing bespoke mapping for ${slug}`);
}
for (const rel of [
  "../src/app/guides/[slug]/page.tsx",
  "../src/app/guides/page.tsx",
  "../src/lib/public-sitemaps.ts",
  "../src/app/llms.txt/route.ts",
  "../src/app/page.tsx",
]) {
  assert.ok(read(rel).includes("phase47Guides"), `${rel} must wire phase47Guides`);
}

console.log("Phase 47 SEO tests passed: 12 conceptual/comparison/strategy guides (12 tables, 60 FAQs), upward / links, bespoke share images, and full discovery wiring verified.");
