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
  });
  return module.exports;
}

const guidesSrc = readFileSync(new URL("../src/app/guides/[slug]/page.tsx", import.meta.url), "utf8");
const articlesSrc = readFileSync(new URL("../src/app/articles/[slug]/page.tsx", import.meta.url), "utf8");
const editorialSrc = readFileSync(new URL("../src/content/editorial.ts", import.meta.url), "utf8");
const budgetSrc = readFileSync(new URL("../src/app/budget/page.tsx", import.meta.url), "utf8");
const bankSubjectsSrc = readFileSync(new URL("../src/app/questions/subjects/page.tsx", import.meta.url), "utf8");
const rankCalcSrc = readFileSync(new URL("../src/app/rank-calculator/master-computer-engineering/page.tsx", import.meta.url), "utf8");
const subjectPageSrc = readFileSync(new URL("../src/app/subjects/[slug]/page.tsx", import.meta.url), "utf8");

// 1. DB-published sibling guides are de-cannibalized and link upward to Master 1406 pillar.
const dbSiblingSlugs = [
  "master-computer-exam-years-guide",
  "master-computer-1406-preparation-guide",
  "master-computer-subjects-and-coefficients-guide",
  "master-computer-admissions-guide",
  "computer-engineering-master-specializations",
];
for (const slug of [...dbSiblingSlugs, "phd-computer-engineering-1406"]) {
  const m = guidesSrc.match(new RegExp(`"${slug}":\\s*\\{[\\s\\S]*?seoTitle:\\s*"([^"]+)"[\\s\\S]*?seoDescription:\\s*\\n?\\s*"([^"]+)"`));
  assert.ok(m, `Missing DB_GUIDE_SEO_OVERRIDES for ${slug}`);
  assert.ok(m[1].length <= 60, `DB guide ${slug} seoTitle > 60 chars (${m[1].length})`);
  assert.ok(m[2].length >= 120 && m[2].length <= 158, `DB guide ${slug} seoDescription out of range (${m[2].length})`);
  if (dbSiblingSlugs.includes(slug)) {
    assert.ok(!m[1].startsWith("کنکور ارشد کامپیوتر"), `Sibling guide ${slug} must not lead with head term`);
  }
}
assert.ok(guidesSrc.includes("MASTER_PILLAR_UPWARD_LINKS"), "Sibling guides must inject MASTER_PILLAR_UPWARD_LINKS");
assert.ok(guidesSrc.includes("withGuideSeoOverride(result.article)"), "DB guides must apply withGuideSeoOverride");

// 2. Year-analysis articles are de-cannibalized and link upward to Master 1406 pillar.
for (const slug of [
  "exam-1400-analysis",
  "exam-1401-analysis",
  "exam-1402-analysis",
  "exam-1403-analysis",
  "exam-1404-analysis",
  "exam-1405-analysis",
  "master-computer-orientations",
]) {
  const m = articlesSrc.match(new RegExp(`"${slug}":\\s*\\{[\\s\\S]*?seoTitle:\\s*"([^"]+)"[\\s\\S]*?seoDescription:\\s*\\n?\\s*"([^"]+)"`));
  assert.ok(m, `Missing ARTICLE_SEO_OVERRIDES for ${slug}`);
  assert.ok(m[1].length <= 60, `Article ${slug} seoTitle > 60 chars (${m[1].length})`);
  assert.ok(m[2].length >= 120 && m[2].length <= 158, `Article ${slug} seoDescription out of range (${m[2].length})`);
  assert.ok(!m[1].startsWith("کنکور ارشد کامپیوتر"), `Article ${slug} must not lead with bare head term`);
  assert.ok(articlesSrc.includes(`"${slug}"`), `MASTER_PILLAR_ARTICLE_SLUGS must include ${slug}`);
}

// 3. Master 1406 pillar enrichment in guides/[slug]/page.tsx adds 11-subject table, money-page links, and 3 extra FAQs (5 + 3 = 8 total).
const baseStart = editorialSrc.indexOf('slug: "master-computer-engineering-1406"');
const baseEnd = editorialSrc.indexOf('slug: "master-information-technology-1406"');
assert.ok(baseStart > 0 && baseEnd > baseStart);
const baseFaqCount = (editorialSrc.slice(baseStart, baseEnd).match(/question:\s*"/g) || []).length;
const extraFaqCount = (guidesSrc.slice(guidesSrc.indexOf("MASTER_1406_EXTRA_FAQS"), guidesSrc.indexOf("withMaster1406PillarEnrichment")).match(/question:\s*"/g) || []).length;
assert.ok(baseFaqCount + extraFaqCount >= 8, `Master 1406 pillar must carry >= 8 FAQs total (got ${baseFaqCount} + ${extraFaqCount})`);
const enrichmentChunk = guidesSrc.slice(guidesSrc.indexOf("MASTER_1406_SUBJECTS_SECTION"), guidesSrc.indexOf("withMaster1406PillarEnrichment"));
for (const href of [
  "/questions/subjects",
  "/rank-calculator/master-computer-engineering",
  "/budget",
  "/admissions",
  "/lesson-notes",
  "/products",
]) {
  assert.ok(enrichmentChunk.includes(`href: "${href}"`), `Master 1406 pillar enrichment must link to ${href}`);
}

// 4. Money pages: /budget 1406 title + chapter priorities, /questions/subjects FAQPage, /rank-calculator title, registration notice.
assert.ok(budgetSrc.includes("بودجه‌بندی کنکور ارشد کامپیوتر ۱۴۰۶"), "/budget title must include 1406");
assert.ok(budgetSrc.includes('href="/topics/os-sync-monitors"'), "/budget must boost /topics/os-sync-monitors");
assert.ok(budgetSrc.includes('href="/articles/informed-search-konkur-tests"'), "/budget must boost /articles/informed-search-konkur-tests");
assert.ok(bankSubjectsSrc.includes('"@type": "FAQPage"'), "/questions/subjects must emit FAQPage JSON-LD");
assert.ok(bankSubjectsSrc.includes('className="sb-faq"'), "/questions/subjects must render visible FAQ block");
assert.ok(rankCalcSrc.includes("تخمین رتبه کنکور ارشد کامپیوتر ۱۴۰۶"), "/rank-calculator title must match exact target query");

const regNotice = loadTs("../src/lib/registration-notice.ts").REGISTRATION_NOTICE;
assert.ok(regNotice.title.startsWith("تاریخ ثبت‌نام کنکور ارشد ۱۴۰۶"), "Registration notice must lead with exact query");
assert.ok(regNotice.title.length <= 60, `Registration title > 60 chars (${regNotice.title.length})`);
assert.ok(regNotice.description.includes(regNotice.period), "Registration description must carry official period");

// 5. Crawled-not-indexed fixes: solved-practice tag included in lesson notes + effective taxonomy in subject hubs + nofollow login CTAs.
const lessonNotes = loadTs("../src/lib/lesson-notes.ts");
assert.ok(lessonNotes.LESSON_NOTE_TAGS.includes("تمرین تشریحی"), "LESSON_NOTE_TAGS must include تمرین تشریحی");
assert.equal(lessonNotes.isLessonNote({ contentType: "ARTICLE", taxonomyTags: ["ساختمان داده", "تمرین تشریحی"] }), true);
assert.ok(subjectPageSrc.includes("withEffectiveArticleTaxonomy(item)"), "Subject hub must enrich article taxonomy before subjectStudyLinks");

for (const relPath of [
  "../src/app/questions/BankTrial.tsx",
  "../src/app/programs/ChoiceFinder.tsx",
  "../src/components/ResourceAccess.tsx",
]) {
  const src = readFileSync(new URL(relPath, import.meta.url), "utf8");
  assert.ok(src.includes('rel="nofollow"'), `${relPath} must mark public /login?next= CTA as rel="nofollow"`);
}

console.log("Phase 24 SEO tests passed: 14-URL cannibalization fix, money-page upgrades, and crawled-not-indexed remedies verified.");
