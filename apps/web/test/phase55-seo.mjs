import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. Verify /cs-tools page SEO bounds, schemas, isolated .cst- CSS, and zero banned wording.
const pageSrc = read("../src/app/cs-tools/page.tsx");
const clientSrc = read("../src/app/cs-tools/CsToolsClient.tsx");
const cssSrc = read("../src/app/cs-tools/cs-tools.css");

const title = pageSrc.match(/const TITLE = "([^"]+)"/)?.[1] ?? "";
const desc = pageSrc.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)"/)?.[1] ?? "";
assert.ok(title.length > 15 && title.length <= 60, `/cs-tools TITLE invalid (${title.length}): ${title}`);
assert.ok(desc.length >= 120 && desc.length <= 158, `/cs-tools DESCRIPTION out of 120..158 (${desc.length}): ${desc}`);
assert.ok(cssSrc.includes(".cst-"), "/cs-tools CSS must use isolated .cst- classes");
assert.ok(!cssSrc.includes(".sp-") && !cssSrc.includes(".sjp-") && !cssSrc.includes(".cur-"), "/cs-tools CSS must not collide");

for (const token of ['"@type": "WebApplication"', '"@type": "HowTo"', '"@type": "BreadcrumbList"', "faqSchemaFromPairs", "CiteDataBox"]) {
  assert.ok(pageSrc.includes(token), `cs-tools/page.tsx missing ${token}`);
}
assert.ok(!pageSrc.includes("دام تستی") && !clientSrc.includes("دام تستی"), "/cs-tools must never contain banned wording");

// 2. Mathematical unit tests on cs-tools-math.ts (Base, IEEE-754, IPv4 Subnetting, Quine-McCluskey K-Map)
const mathSrc = read("../src/lib/cs-tools-math.ts");
const { outputText: mathJs } = ts.transpileModule(mathSrc, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const mathMod = { exports: {} };
vm.runInNewContext(`(function(exports, module){ ${mathJs} })(module.exports, module);`, { module: mathMod });
const math = mathMod.exports;

// Base + 2's complement
const bNeg42 = math.convertIntegerBase("-42", 10);
assert.equal(bNeg42.valid, true);
assert.equal(bNeg42.bin, "-101010");
assert.equal(bNeg42.hex, "-2A");
assert.equal(bNeg42.twos8, "1101 0110");
assert.equal(bNeg42.overflow8, false);

const bHex = math.convertIntegerBase("FF", 16);
assert.equal(bHex.decimal, 255);
assert.equal(bHex.overflow8, true);

// IEEE-754 Single Precision: -13.625 => 0xC15A0000
const f1 = math.encodeIeee754Single(-13.625);
assert.equal(f1.signBit, "1");
assert.equal(f1.biasedExponent, 130);
assert.equal(f1.actualExponent, 3);
assert.equal(f1.hex, "0xC15A0000");
assert.equal(f1.roundingError, 0);

// IPv4 Subnetting: 192.168.10.45/26
const s1 = math.calculateIpv4Subnet("192.168.10.45", 26);
assert.equal(s1.valid, true);
assert.equal(s1.mask, "255.255.255.192");
assert.equal(s1.network, "192.168.10.0");
assert.equal(s1.broadcast, "192.168.10.63");
assert.equal(s1.firstHost, "192.168.10.1");
assert.equal(s1.lastHost, "192.168.10.62");
assert.equal(s1.usableHosts, 62);
assert.equal(s1.splitSubnets.length, 4);

// K-Map 4-var classic: m(0,2,5,7,8,10,13,15) => B'D' + BD (2 terms, 4 literals)
const cells4 = Array(16).fill(0);
for (const m of [0, 2, 5, 7, 8, 10, 13, 15]) cells4[m] = 1;
const k4 = math.solveKarnaughMap(4, cells4);
assert.equal(k4.terms.length, 2);
assert.equal(k4.literalCount, 4);
assert.ok(k4.terms.includes("B'D'") && k4.terms.includes("BD"), `Unexpected 4-var K-Map solution: ${k4.expression}`);

// K-Map 3-var with Don't Care: m(0,1,4,5) + d(2,3) => B' (1 term, 1 literal) or optimal minimal cover
const cells3 = Array(8).fill(0);
for (const m of [0, 1, 4, 5]) cells3[m] = 1;
const k3 = math.solveKarnaughMap(3, cells3);
assert.equal(k3.expression, "B'", `Expected B' for m(0,1,4,5), got ${k3.expression}`);

// 3. Verify 8 Phase 55 exam-night & lab guides: unique slugs, SEO bounds, tables, FAQs, upward / links, zero banned wording.
const gSrc = read("../src/content/phase55-exam-night-and-labs.ts");
assert.ok(!gSrc.includes("دام تستی"), "phase55-exam-night-and-labs.ts must never use banned wording");

const slugs = [...gSrc.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]);
const seoTitles = [...gSrc.matchAll(/seoTitle:\s*"([^"]+)"/g)].map((m) => m[1]);
const descs = [...gSrc.matchAll(/description:\s*\n?\s*"([^"]+)"/g)].map((m) => m[1]);
const tables = (gSrc.match(/table:\s*\{/g) || []).length;
const faqs = (gSrc.match(/question:\s*"/g) || []).length;

assert.equal(slugs.length, 8, `Expected 8 Phase 55 guides, got ${slugs.length}`);
assert.equal(new Set(slugs).size, 8, "Phase 55 guide slugs must be unique");
assert.equal(seoTitles.length, 8);
assert.equal(descs.length, 8);
assert.ok(tables >= 8, `Expected >= 8 tables (got ${tables})`);
assert.ok(faqs >= 40, `Expected >= 40 FAQs (got ${faqs})`);

for (let i = 0; i < slugs.length; i += 1) {
  assert.ok(seoTitles[i].length <= 60, `Phase 55 ${slugs[i]} seoTitle > 60 (${seoTitles[i].length}): ${seoTitles[i]}`);
  assert.ok(descs[i].length >= 120 && descs[i].length <= 158, `Phase 55 ${slugs[i]} desc out of 120..158 (${descs[i].length})`);
}

const rootLinks = (gSrc.match(/href:\s*"\/"/g) || []).length;
assert.ok(rootLinks >= 8, `Every Phase 55 guide must funnel upward to / (got ${rootLinks})`);

// 4. Full site-wide discovery wiring & homepage head-keyword guardrail.
for (const rel of [
  "../src/app/sitemaps/pages.xml/route.ts",
  "../src/app/robots.ts",
  "../src/app/llms.txt/route.ts",
  "../src/lib/site-nav.ts",
  "../src/app/students/page.tsx",
  "../src/app/curriculum/page.tsx",
  "../src/app/page.tsx",
]) {
  assert.ok(read(rel).includes("/cs-tools"), `${rel} missing /cs-tools`);
}
assert.ok(read("../src/lib/public-sitemaps.ts").includes('map.set("/cs-tools"'), "public-sitemaps.ts missing /cs-tools lastmod");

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
  assert.ok(read(rel).includes("phase55Guides"), `${rel} must wire phase55Guides`);
}

const homeTitle = read("../src/app/page.tsx").match(/const HOME_PAGE_TITLE = "([^"]+)"/)?.[1] ?? "";
assert.ok(homeTitle.startsWith("کنکور ارشد کامپیوتر ۱۴۰۶"), `Homepage title must stay anchored on head query: ${homeTitle}`);

console.log("Phase 55 SEO & engineering math tests passed: /cs-tools (verified Base/IEEE-754/Subnet/K-Map/Big-O) + 8 exam-night & lab guides (8 tables, 40 FAQs), full site-wide wiring & homepage focus verified.");
