import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

function loadTs(path, imports = {}) {
  const source = readFileSync(new URL(path, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const module = { exports: {} };
  const require = (name) => {
    assert.ok(Object.hasOwn(imports, name), `Unexpected dependency in ${path}: ${name}`);
    return imports[name];
  };
  vm.runInNewContext(`(function (exports, module, require) { ${outputText}\n})(module.exports, module, require);`, {
    module,
    require,
    process: { env: { NEXT_PUBLIC_SITE_URL: "https://kunkurcomputer.ir" } },
  });
  return module.exports;
}

function extractConstString(src, name) {
  const m = src.match(new RegExp(`const\\s+${name}\\s*=\\s*\\n?\\s*"([^"]+)"`));
  assert.ok(m, `Expected string constant ${name}`);
  return m[1];
}

// 1. /budget Dataset.license + high-CTR SERP title & description + internal authority links.
const budgetSrc = readFileSync(new URL("../src/app/budget/page.tsx", import.meta.url), "utf8");
const budgetTitle = extractConstString(budgetSrc, "BUDGET_PAGE_TITLE");
const budgetDesc = extractConstString(budgetSrc, "BUDGET_PAGE_DESCRIPTION");
assert.ok(budgetTitle.startsWith("بودجه‌بندی کنکور ارشد کامپیوتر"), `Budget title must lead with target query: ${budgetTitle}`);
assert.ok(budgetTitle.length <= 60, `Budget title must stay <= 60 chars (got ${budgetTitle.length})`);
assert.ok(budgetDesc.length >= 120 && budgetDesc.length <= 158, `Budget description out of range (${budgetDesc.length})`);
assert.ok(budgetSrc.includes('license: absoluteUrl("/source-policy")'), "/budget Dataset JSON-LD must declare license URL");
assert.ok(budgetSrc.includes('href="/guides/master-computer-engineering-1406"'), "/budget must link to Master 1406 pillar guide");
assert.ok(budgetSrc.includes('href="/articles/exam-1405-analysis"'), "/budget must link to exam-1405-analysis");

// Keep the dated summary in the snippet tied to the published exam series.
const { tracks: { ce } } = JSON.parse(readFileSync(new URL("../src/content/budget-data.json", import.meta.url), "utf8"));
const faDigits = (value) => String(value).replace(/[0-9]/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
const reference = ce.years.indexOf(1405);
assert.ok(reference >= 0);
const common = ce.subjects.filter((subject) => subject.in1406);
const sharedCount = common.reduce((sum, subject) => sum + subject.counts[reference], 0);
assert.ok(budgetTitle.includes(`${faDigits(ce.years.length)} سال`));
assert.ok(budgetDesc.includes(`از ${faDigits(ce.totals[reference])} سؤال مهندسی کامپیوتر، ${faDigits(sharedCount)} سؤال`));
assert.match(budgetSrc, /"@type": "DataDownload"/);
assert.ok(budgetSrc.includes("budget-ce-1277-1389-1405.csv"));
assert.deepEqual(
  common.map((s) => s.article?.match(/^\/articles\/([a-z-]+)-questions-per-year$/)?.[1]).sort(),
  ["artificial-intelligence", "automata", "computer-architecture", "data-structures-algorithms",
    "digital-logic", "discrete-math", "english", "operating-systems", "statistics"],
  "Recheck published 1405 solutions when the shared subjects or slugs change",
);

// 2. Homepage / exact-match lead keyword + bounded SERP title/description + direct Master 1406 pillar link.
const homeSrc = readFileSync(new URL("../src/app/page.tsx", import.meta.url), "utf8");
const homeTitle = extractConstString(homeSrc, "HOME_PAGE_TITLE");
const homeDesc = extractConstString(homeSrc, "HOME_PAGE_DESCRIPTION");
assert.ok(homeTitle.startsWith("کنکور ارشد کامپیوتر"), `Homepage title must lead with exact head query: ${homeTitle}`);
assert.ok(homeTitle.length <= 60, `Homepage title must stay <= 60 chars (got ${homeTitle.length})`);
assert.ok(homeDesc.length >= 120 && homeDesc.length <= 158, `Homepage description out of range (${homeDesc.length})`);
assert.ok(homeSrc.includes('href: "/guides/master-computer-engineering-1406"'), "Homepage must link directly to Master 1406 pillar guide");

// 3. Site-wide navigation anchor labels consolidate head-keyword signals across all pages.
const siteNav = loadTs("../src/lib/site-nav.ts");
const allGuideNavLinks = siteNav.GUIDES_MENU.columns.flatMap((col) => col.links);
assert.equal(
  allGuideNavLinks.find((l) => l.href === "/guides/master-computer-engineering-1406")?.label,
  "راهنمای مجموعهٔ ۱۲۷۷ (مهندسی کامپیوتر)",
);
assert.equal(
  allGuideNavLinks.find((l) => l.href === "/guides/master-exam-changes-1406")?.label,
  "تغییرات کنکور ارشد کامپیوتر ۱۴۰۶",
);
assert.equal(
  allGuideNavLinks.find((l) => l.href === "/budget")?.label,
  "بودجه‌بندی کنکور ارشد کامپیوتر",
);

// 4. Static guide SEO overrides (Master 1406 & Exam Changes 1406) and exam-1405-analysis article override stay <= 60 / <= 158 chars.
const guidesPageSrc = readFileSync(new URL("../src/app/guides/[slug]/page.tsx", import.meta.url), "utf8");
for (const slug of ["master-computer-engineering-1406", "master-exam-changes-1406"]) {
  const block = guidesPageSrc.match(new RegExp(`"${slug}":\\s*\\{[\\s\\S]*?title:\\s*"([^"]+)"[\\s\\S]*?description:\\s*\\n?\\s*"([^"]+)"`));
  assert.ok(block, `Missing STATIC_GUIDE_SEO_OVERRIDES entry for ${slug}`);
  assert.ok(block[1].length <= 60, `${slug} title > 60 chars (${block[1].length})`);
  assert.ok(block[2].length >= 120 && block[2].length <= 158, `${slug} description out of range (${block[2].length})`);
}
assert.ok(guidesPageSrc.includes('href: "/articles/exam-1405-analysis"'), "Master 1406 guide must cross-link exam-1405-analysis");

const articlesPageSrc = readFileSync(new URL("../src/app/articles/[slug]/page.tsx", import.meta.url), "utf8");
const exam1405Block = articlesPageSrc.match(/"exam-1405-analysis":\s*\{[\s\S]*?seoTitle:\s*"([^"]+)"[\s\S]*?seoDescription:\s*\n?\s*"([^"]+)"/);
assert.ok(exam1405Block, "Missing ARTICLE_SEO_OVERRIDES entry for exam-1405-analysis");
assert.ok(exam1405Block[1].startsWith("تحلیل کنکور ارشد کامپیوتر ۱۴۰۵"), "exam-1405-analysis seoTitle must lead with 1405 exam analysis");
assert.ok(exam1405Block[1].length <= 60, `exam-1405-analysis seoTitle > 60 chars (${exam1405Block[1].length})`);
assert.ok(exam1405Block[2].length >= 120 && exam1405Block[2].length <= 158, `exam-1405-analysis seoDescription out of range (${exam1405Block[2].length})`);

console.log("Phase 22 SEO tests passed: /budget Dataset.license, top-5 GSC high-impression CTR titles/descriptions, and site-wide anchor signals verified.");
