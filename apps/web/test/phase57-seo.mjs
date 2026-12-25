import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. Verify /brilliant-talents page SEO bounds, schemas, isolated .brt- CSS, and zero banned wording.
const pageSrc = read("../src/app/brilliant-talents/page.tsx");
const clientSrc = read("../src/app/brilliant-talents/BrilliantTalentsClient.tsx");
const cssSrc = read("../src/app/brilliant-talents/brilliant-talents.css");

const title = pageSrc.match(/const TITLE = "([^"]+)"/)?.[1] ?? "";
const desc = pageSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)"/)?.[1] ?? "";
assert.ok(title.length > 15 && title.length <= 60, `/brilliant-talents TITLE invalid (${title.length}): ${title}`);
assert.ok(desc.length >= 120 && desc.length <= 158, `/brilliant-talents DESCRIPTION out of 120..158 (${desc.length}): ${desc}`);
assert.ok(cssSrc.includes(".brt-"), "/brilliant-talents CSS must use isolated .brt- classes");
assert.ok(!cssSrc.includes(".sp-") && !cssSrc.includes(".cst-"), "/brilliant-talents CSS must not collide");

for (const token of ['"@type": "WebApplication"', '"@type": "HowTo"', '"@type": "BreadcrumbList"', "faqSchemaFromPairs", "CiteDataBox"]) {
  assert.ok(pageSrc.includes(token), `brilliant-talents/page.tsx missing ${token}`);
}
assert.ok(!pageSrc.includes("دام تستی") && !clientSrc.includes("دام تستی"), "/brilliant-talents must never contain banned wording");

// 2. Unit test brilliant-talents-score.ts eligibility & scoring math
const scoreSrc = read("../src/lib/brilliant-talents-score.ts");
const { outputText: scoreJs } = ts.transpileModule(scoreSrc, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const scoreMod = { exports: {} };
vm.runInNewContext(`(function(exports, module){ ${scoreJs} })(module.exports, module);`, { module: scoreMod });
const { evaluateBrilliantTalents } = scoreMod.exports;

const strongSharif = evaluateBrilliantTalents({
  gpa: 18.2,
  sourceTier: "tier1-top3",
  cohortBand: "top5",
  creditsByTerm6: 112,
  totalDegreeCredits: 142,
  willFinishIn8Terms: true,
  hasPaper: true,
  hasOlympiadOrIcpc: true,
  isSameUniApply: true,
});
assert.equal(strongSharif.eligibleByRegulation, true);
assert.ok(strongSharif.normalizedScore >= 90);
assert.equal(strongSharif.targets[0].status, "high", "Top 5% Tier-1 with 18.2+paper+Olympiad must have high Sharif chance");

const ineligibleShortCredits = evaluateBrilliantTalents({
  gpa: 18.5,
  sourceTier: "tier1-top3",
  cohortBand: "top5",
  creditsByTerm6: 90,
  totalDegreeCredits: 142,
  willFinishIn8Terms: true,
  hasPaper: false,
  hasOlympiadOrIcpc: false,
  isSameUniApply: false,
});
assert.equal(ineligibleShortCredits.eligibleByRegulation, false, "Under 75% credits by Term 6 must fail MSRT eligibility");
assert.ok(ineligibleShortCredits.ineligibilityReasons.length >= 1);
assert.equal(ineligibleShortCredits.targets[0].status, "ineligible");

// 3. Verify 6 Phase 57 guides: unique slugs, SEO bounds, 6+ tables, 30+ FAQs, upward / links, zero banned wording.
const gSrc = read("../src/content/phase57-elite-and-career.ts");
assert.ok(!gSrc.includes("دام تستی"), "phase57-elite-and-career.ts must never use banned wording");

const slugs = [...gSrc.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]);
const seoTitles = [...gSrc.matchAll(/seoTitle:\s*"([^"]+)"/g)].map((m) => m[1]);
const descs = [...gSrc.matchAll(/description:\s*\n?\s*"([^"]+)"/g)].map((m) => m[1]);
const tables = (gSrc.match(/table:\s*\{/g) || []).length;
const faqs = (gSrc.match(/question:\s*"/g) || []).length;

assert.equal(slugs.length, 6, `Expected 6 Phase 57 guides, got ${slugs.length}`);
assert.equal(new Set(slugs).size, 6, "Phase 57 guide slugs must be unique");
assert.equal(seoTitles.length, 6);
assert.equal(descs.length, 6);
assert.ok(tables >= 6, `Expected >= 6 tables (got ${tables})`);
assert.ok(faqs >= 30, `Expected >= 30 FAQs (got ${faqs})`);

for (let i = 0; i < slugs.length; i += 1) {
  assert.ok(seoTitles[i].length <= 60, `Phase 57 ${slugs[i]} seoTitle > 60 (${seoTitles[i].length}): ${seoTitles[i]}`);
  assert.ok(descs[i].length >= 120 && descs[i].length <= 158, `Phase 57 ${slugs[i]} desc out of 120..158 (${descs[i].length})`);
}

const rootLinks = (gSrc.match(/href:\s*"\/"/g) || []).length;
assert.ok(rootLinks >= 6, `Every Phase 57 guide must funnel upward to / (got ${rootLinks})`);

// 4. Full site-wide discovery wiring & homepage head-keyword guardrail.
for (const rel of [
  "../src/app/sitemaps/pages.xml/route.ts",
  "../src/app/robots.ts",
  "../src/app/llms.txt/route.ts",
  "../src/lib/site-nav.ts",
  "../src/app/students/page.tsx",
  "../src/app/page.tsx",
]) {
  assert.ok(read(rel).includes("/brilliant-talents"), `${rel} missing /brilliant-talents`);
}
assert.ok(read("../src/lib/public-sitemaps.ts").includes('map.set("/brilliant-talents"'), "public-sitemaps.ts missing /brilliant-talents lastmod");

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
  assert.ok(read(rel).includes("phase57Guides"), `${rel} must wire phase57Guides`);
}

const homeTitle = read("../src/app/page.tsx").match(/const HOME_PAGE_TITLE = "([^"]+)"/)?.[1] ?? "";
assert.ok(homeTitle.startsWith("کنکور ارشد کامپیوتر ۱۴۰۶"), `Homepage title must stay anchored on head query: ${homeTitle}`);

console.log("Phase 57 SEO & Brilliant Talents scoring tests passed: /brilliant-talents + 6 Wave P2 elite/career guides (6 tables, 30 FAQs), full site-wide wiring & homepage focus verified.");
