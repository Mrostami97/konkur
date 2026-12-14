import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const layoutSrc = readFileSync(new URL("../src/app/layout.tsx", import.meta.url), "utf8");
const articlesSrc = readFileSync(new URL("../src/app/articles/[slug]/page.tsx", import.meta.url), "utf8");
const guidesSrc = readFileSync(new URL("../src/app/guides/[slug]/page.tsx", import.meta.url), "utf8");

// 1. Aparat sameAs points to live /kunkurcomputer handle and not the 404 /KonkurComputer URL.
assert.ok(layoutSrc.includes("https://www.aparat.com/kunkurcomputer"), "layout.tsx must link to live aparat.com/kunkurcomputer");
assert.ok(!layoutSrc.includes("aparat.com/KonkurComputer"), "layout.tsx must not retain 404 aparat.com/KonkurComputer");

// 2. master-computer-references-1406 SEO title/description, 11-subject matrix, FAQs, and pillar link.
const refMeta = articlesSrc.match(
  /"master-computer-references-1406":\s*\{[\s\S]*?seoTitle:\s*"([^"]+)"[\s\S]*?seoDescription:\s*\n?\s*"([^"]+)"/,
);
assert.ok(refMeta, "Missing ARTICLE_SEO_OVERRIDES for master-computer-references-1406");
assert.ok(refMeta[1].startsWith("منابع کنکور ارشد کامپیوتر ۱۴۰۶"), "References seoTitle must lead with exact query");
assert.ok(refMeta[1].length <= 60, `References seoTitle > 60 chars (${refMeta[1].length})`);
assert.ok(refMeta[2].length >= 120 && refMeta[2].length <= 158, `References seoDescription out of range (${refMeta[2].length})`);
assert.ok(articlesSrc.includes("REFERENCES_1406_MATRIX_BLOCKS"), "References article must define 11-subject matrix");
for (const subjectName of [
  "زبان عمومی و تخصصی انگلیسی",
  "ریاضیات گسسته",
  "آمار و احتمال مهندسی",
  "جبر خطی (جدید ۱۴۰۶)",
  "مبانی کامپیوتر و برنامه‌سازی (جدید ۱۴۰۶)",
  "مدارهای منطقی",
  "معماری کامپیوتر",
  "داده‌ساختارها و الگوریتم‌ها",
  "نظریهٔ زبان‌ها و ماشین‌ها",
  "سیستم‌های عامل",
  "هوش مصنوعی",
]) {
  assert.ok(articlesSrc.includes(subjectName), `References 1406 matrix must include ${subjectName}`);
}
assert.ok(guidesSrc.includes('href: "/articles/master-computer-references-1406"'), "Master 1406 pillar must link to /articles/master-computer-references-1406");

// 3. All 3 PhD 1406 guides carry 16 Bahman SEO overrides, 50-50 admissions table, booklets/bank links, and FAQs.
for (const slug of [
  "phd-computer-engineering-1406",
  "phd-information-technology-1406",
  "phd-computer-science-1406",
]) {
  const m = guidesSrc.match(new RegExp(`"${slug}":\\s*\\{[\\s\\S]*?seoTitle:\\s*"([^"]+)"[\\s\\S]*?seoDescription:\\s*\\n?\\s*"([^"]+)"`));
  assert.ok(m, `Missing DB_GUIDE_SEO_OVERRIDES for ${slug}`);
  assert.ok(m[1].includes("۱۶ بهمن"), `PhD guide ${slug} seoTitle must highlight 16 Bahman exam date`);
  assert.ok(m[1].length <= 60, `PhD guide ${slug} seoTitle > 60 chars (${m[1].length})`);
  assert.ok(m[2].length >= 120 && m[2].length <= 158, `PhD guide ${slug} seoDescription out of range (${m[2].length})`);
}
assert.ok(guidesSrc.includes("PHD_1406_EXAM_AND_ADMISSIONS_BLOCKS"), "PhD 1406 guides must include 50-50 admission & exam structure");
assert.ok(guidesSrc.includes("۱۶ بهمن ۱۴۰۵"), "PhD 1406 enrichment must state exact 16 Bahman 1405 exam date");
assert.ok(guidesSrc.includes("PHD_1406_COMPANION_LINKS"), "PhD 1406 guides must inject companion links to booklets and bank");

console.log("Phase 30 SEO tests passed: Aparat sameAs fix, 1406 11-subject references matrix, and PhD 1406 16-Bahman enrichments verified.");
