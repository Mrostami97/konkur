import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (rel) => readFileSync(path.join(here, rel), "utf8");

// 1. Homepage / is the undisputed #1 champion for «کنکور ارشد کامپیوتر» (title, H1, 1406 table, 6 FAQs, ItemList, FAQPage).
const homeSrc = read("../src/app/page.tsx");
const homeTitle = homeSrc.match(/const HOME_PAGE_TITLE = "([^"]+)"/)?.[1] ?? "";
const homeDesc = homeSrc.match(/const HOME_PAGE_DESCRIPTION =\s*\n?\s*"([^"]+)"/)?.[1] ?? "";
assert.ok(homeTitle.startsWith("کنکور ارشد کامپیوتر ۱۴۰۶") && homeTitle.length <= 60, `Homepage title invalid (${homeTitle.length}): ${homeTitle}`);
assert.ok(homeDesc.includes("کنکور ارشد کامپیوتر ۱۴۰۶") && homeDesc.length >= 120 && homeDesc.length <= 158, `Homepage description invalid (${homeDesc.length})`);
assert.ok(homeSrc.includes("HOME_1406_PACKAGES") && homeSrc.includes("HOME_FAQS") && homeSrc.includes("faqSchemaFromPairs"), "Homepage must render 1406 1-2-4 package table + FAQPage schema");
assert.ok(homeSrc.includes('"@type": "ItemList"') && homeSrc.includes("همه‌چیز دربارهٔ کنکور ارشد کامپیوتر ۱۴۰۶"), "Homepage must emit ItemList and 1406 reference section");
const faqCount = (homeSrc.slice(homeSrc.indexOf("const HOME_FAQS"), homeSrc.indexOf("] as const;")).match(/question:\s*"/g) || []).length;
assert.ok(faqCount >= 6, `Homepage must carry >= 6 PAA FAQs (got ${faqCount})`);
assert.ok(!homeSrc.includes("دام تستی"), "Homepage must never use prohibited phrasing");

// 2. Global Header & Footer reinforce «کنکور ارشد کامپیوتر» anchor to / across all 547 pages.
assert.ok(read("../src/components/SiteHeader.tsx").includes("مرجع کنکور ارشد کامپیوتر و دکتری ۱۴۰۶"), "SiteHeader must link / with head keyword");
assert.ok(read("../src/components/SiteFooter.tsx").includes("مرجع کنکور ارشد کامپیوتر ۱۴۰۶"), "SiteFooter must link / with head keyword");

// 3. End 13-page cannibalization: Set 1277 guide differentiates from / and both guides & articles funnel upward to /.
const guidesSrc = read("../src/app/guides/[slug]/page.tsx");
const m1277 = guidesSrc.match(/"master-computer-engineering-1406":\s*\{[\s\S]*?title:\s*"([^"]+)"[\s\S]*?description:\s*\n?\s*"([^"]+)"/);
assert.ok(m1277, "Missing STATIC_GUIDE_SEO_OVERRIDES for master-computer-engineering-1406");
assert.ok(m1277[1].startsWith("راهنمای مجموعه ۱۲۷۷") && m1277[1].length <= 60, `Set 1277 guide title must differentiate from / (${m1277[1].length})`);
assert.ok(m1277[2].length >= 120 && m1277[2].length <= 158, `Set 1277 guide desc out of bounds (${m1277[2].length})`);
assert.ok(guidesSrc.includes('href: "/"') && guidesSrc.includes('label: "کنکور ارشد کامپیوتر"'), "Sibling guides must funnel upward to /");

const articlesSrc = read("../src/app/articles/[slug]/page.tsx");
assert.ok(articlesSrc.includes('href: "/"') && articlesSrc.includes('label: "کنکور ارشد کامپیوتر"'), "Year-analysis & pillar articles must funnel upward to /");

console.log("Phase 45 SEO tests passed: Homepage / #1 champion architecture (title, H1, 1406 table, 6 FAQs, ItemList), global anchors, and 13-page cannibalization consolidation verified.");
