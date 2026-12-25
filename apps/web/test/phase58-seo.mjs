import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. Verify /apply page SEO bounds, schemas, isolated .apl- CSS, and zero banned wording.
const pageSrc = read("../src/app/apply/page.tsx");
const clientSrc = read("../src/app/apply/ApplyHubClient.tsx");
const cssSrc = read("../src/app/apply/apply.css");

const title = pageSrc.match(/const TITLE = "([^"]+)"/)?.[1] ?? "";
const desc = pageSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)"/)?.[1] ?? "";
assert.ok(title.length > 15 && title.length <= 60, `/apply TITLE invalid (${title.length}): ${title}`);
assert.ok(desc.length >= 120 && desc.length <= 158, `/apply DESCRIPTION out of 120..158 (${desc.length}): ${desc}`);
assert.ok(cssSrc.includes(".apl-"), "/apply CSS must use isolated .apl- classes");
assert.ok(!cssSrc.includes(".brt-") && !cssSrc.includes(".cst-"), "/apply CSS must not collide");

for (const token of ['"@type": "Dataset"', '"@type": "WebApplication"', '"@type": "HowTo"', '"@type": "BreadcrumbList"', "faqSchemaFromPairs", "CiteDataBox"]) {
  assert.ok(pageSrc.includes(token), `apply/page.tsx missing ${token}`);
}
assert.ok(!pageSrc.includes("دام تستی") && !clientSrc.includes("دام تستی"), "/apply must never contain banned wording");

// 2. Strict privacy & statistical integrity verification on apply-dataset.json.
const rawJson = read("../src/content/apply-dataset.json");
assert.ok(!rawJson.includes("@"), "apply-dataset.json MUST NOT contain any email or @handle");
assert.ok(!rawJson.includes("t.me/"), "apply-dataset.json MUST NOT contain any Telegram handles/URLs");
assert.ok(!rawJson.includes("scholar.google"), "apply-dataset.json MUST NOT contain personal Scholar URLs");
const dataset = JSON.parse(rawJson);

assert.ok(dataset.summary.totalProfiles >= 150, `Expected >= 150 profiles (got ${dataset.summary.totalProfiles})`);
assert.ok(dataset.summary.totalDecisions >= 1000, `Expected >= 1000 decisions (got ${dataset.summary.totalDecisions})`);
assert.ok(dataset.summary.totalAccepted >= 400, `Expected >= 400 accepted decisions (got ${dataset.summary.totalAccepted})`);
assert.ok(dataset.topUniversities.length >= 45, `Expected >= 45 destination universities (got ${dataset.topUniversities.length})`);
assert.equal(dataset.profiles.length, dataset.summary.totalProfiles, "profiles.length must equal summary.totalProfiles");

for (const uni of dataset.topUniversities) {
  assert.ok(uni.university && uni.applied > 0, `Invalid university stat entry: ${JSON.stringify(uni)}`);
  assert.ok(uni.accepted <= uni.applied, `${uni.university}: accepted (${uni.accepted}) > applied (${uni.applied})`);
  assert.ok(uni.funded <= uni.accepted, `${uni.university}: funded (${uni.funded}) > accepted (${uni.accepted})`);
}
for (const p of dataset.profiles) {
  for (const forbidden of ["name", "email", "phone", "telegram", "handle", "scholar"]) {
    assert.equal(Object.hasOwn(p, forbidden), false, `Profile ${p.id} must not expose PII key '${forbidden}'`);
  }
}

// 3. Verify 4 Phase 58 Wave P3 guides: unique slugs, SEO bounds, 4+ tables, 20+ FAQs, upward / links, zero banned wording.
const gSrc = read("../src/content/phase58-postgrad-and-apply.ts");
assert.ok(!gSrc.includes("دام تستی"), "phase58-postgrad-and-apply.ts must never use banned wording");

const slugs = [...gSrc.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]);
const seoTitles = [...gSrc.matchAll(/seoTitle:\s*"([^"]+)"/g)].map((m) => m[1]);
const descs = [...gSrc.matchAll(/description:\s*\n?\s*"([^"]+)"/g)].map((m) => m[1]);
const tables = (gSrc.match(/table:\s*\{/g) || []).length;
const faqs = (gSrc.match(/question:\s*"/g) || []).length;

assert.equal(slugs.length, 4, `Expected 4 Phase 58 guides, got ${slugs.length}`);
assert.equal(new Set(slugs).size, 4, "Phase 58 guide slugs must be unique");
assert.equal(seoTitles.length, 4);
assert.equal(descs.length, 4);
assert.ok(tables >= 4, `Expected >= 4 tables (got ${tables})`);
assert.ok(faqs >= 20, `Expected >= 20 FAQs (got ${faqs})`);

for (let i = 0; i < slugs.length; i += 1) {
  assert.ok(seoTitles[i].length <= 60, `Phase 58 ${slugs[i]} seoTitle > 60 (${seoTitles[i].length}): ${seoTitles[i]}`);
  assert.ok(descs[i].length >= 120 && descs[i].length <= 158, `Phase 58 ${slugs[i]} desc out of 120..158 (${descs[i].length})`);
  assert.ok(pageSrc.includes(`/guides/${slugs[i]}`), `/apply/page.tsx must cross-link to /guides/${slugs[i]}`);
}

const rootLinks = (gSrc.match(/href:\s*"\/"/g) || []).length;
assert.ok(rootLinks >= 4, `Every Phase 58 guide must funnel upward to / (got ${rootLinks})`);

// 4. Full site-wide discovery wiring & homepage head-keyword guardrail.
for (const rel of [
  "../src/app/sitemaps/pages.xml/route.ts",
  "../src/app/robots.ts",
  "../src/app/llms.txt/route.ts",
  "../src/lib/site-nav.ts",
  "../src/app/students/page.tsx",
  "../src/app/page.tsx",
  "../src/app/gpa-convert/GpaConvertClient.tsx",
]) {
  assert.ok(read(rel).includes("/apply"), `${rel} missing /apply`);
}
assert.ok(read("../src/lib/public-sitemaps.ts").includes('map.set("/apply"'), "public-sitemaps.ts missing /apply lastmod");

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
  "../src/app/students/page.tsx",
]) {
  assert.ok(read(rel).includes("phase58Guides"), `${rel} must wire phase58Guides`);
}

const homeTitle = read("../src/app/page.tsx").match(/const HOME_PAGE_TITLE = "([^"]+)"/)?.[1] ?? "";
assert.ok(homeTitle.startsWith("کنکور ارشد کامپیوتر ۱۴۰۶"), `Homepage title must stay anchored on head query: ${homeTitle}`);

console.log(`Phase 58 SEO & Apply Hub tests passed: /apply (${dataset.summary.totalDecisions} decisions, ${dataset.summary.totalProfiles} anonymized profiles, ${dataset.topUniversities.length} universities, zero PII) + 4 Wave P3 guides (${tables} tables, ${faqs} FAQs), full site-wide wiring & homepage focus verified.`);
