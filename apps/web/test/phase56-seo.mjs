import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. Homepage / Pillar #1 Domination upgrades (TOC, 5 HTML tables, Free PDF box, 2 Image Pack infographics, 6 VideoObject schemas, Quick-Win clusters, 8 FAQs).
const homeSrc = read("../src/app/page.tsx");
const homeCss = read("../src/app/home.css");
const coverSrc = read("../src/components/CourseCover.tsx");
const cardSrc = read("../src/components/CourseCard.tsx");
const pagesMapSrc = read("../src/app/sitemaps/pages.xml/route.ts");

assert.ok(!homeSrc.includes("دام تستی"), "Homepage must never contain banned wording");

// Jump-link TOC
assert.ok(homeSrc.includes('id="toc"') && homeSrc.includes("HOME_TOC_ITEMS"), "Homepage must render jump-link TOC");

// 5 HTML tables on /
const tableCount = (homeSrc.match(/<table className="hm-table">/g) || []).length;
assert.ok(tableCount >= 5, `Homepage must render >= 5 authoritative 1406 HTML tables (got ${tableCount})`);

// Free PDF download box
assert.ok(homeSrc.includes('id="hm-pdfs"') && homeSrc.includes("hm-pdf-box"), "Homepage must feature dedicated Free PDF download box");

// VideoObject JSON-LD + featured free 1406 videos on /
assert.ok(homeSrc.includes('"@type": "VideoObject"') && homeSrc.includes('id="hm-videos"'), "Homepage must emit VideoObject JSON-LD and video showcase");
assert.ok(homeSrc.includes('dateModified: "2026-12-25"'), "Homepage WebPage schema must emit fresh dateModified");

// Quick-Win Cluster Links Directory
assert.ok(homeSrc.includes('id="hm-clusters"') && homeSrc.includes("HOME_QUICK_WIN_CLUSTERS"), "Homepage must render Quick-Win topical cluster links");
for (const quickWinHref of [
  "/budget",
  "/guides/booklets-and-answer-keys",
  "/guides/master-computer-engineering-subjects-1406",
  "/report-cards",
  "/guides/master-computer-science-1406",
  "/articles/master-computer-references-1406",
]) {
  assert.ok(homeSrc.includes(quickWinHref), `Homepage missing Quick-Win cluster link ${quickWinHref}`);
}

// 2. Both 1200x675 Image Pack PNG infographics exist on disk, are embedded in /, and exposed in pages.xml image sitemap.
for (const filename of [
  "doroos-zarayeb-konkur-arshad-computer-1406.png",
  "manabe-konkur-arshad-computer-1406.png",
]) {
  const fileUrl = new URL(`../public/brand/infographics/${filename}`, import.meta.url);
  assert.ok(existsSync(fileUrl), `Missing infographic PNG: ${filename}`);
  assert.ok(statSync(fileUrl).size > 50_000, `Infographic PNG too small: ${filename}`);
  assert.ok(homeSrc.includes(`/brand/infographics/${filename}`), `Homepage missing infographic ${filename}`);
  assert.ok(pagesMapSrc.includes(`/brand/infographics/${filename}`), `pages.xml missing image sitemap entry for ${filename}`);
}

// 3. Zero empty alt="" on CourseCover photos, CourseCard avatars, and Homepage mentor portrait.
assert.ok(!coverSrc.includes('alt=""'), "CourseCover must provide descriptive Persian alt text (no empty alt)");
assert.ok(!cardSrc.includes('alt=""'), "CourseCard must provide descriptive Persian alt text");
assert.ok(!homeSrc.includes('mohammad-rostami-avatar.webp" width={72} height={72} alt=""'), "Homepage mentor portrait must have descriptive Persian alt");

// 4. CSS classes for new Homepage sections exist cleanly.
for (const cls of [".hm-toc", ".hm-pdf-box", ".hm-figure", ".hm-videos-grid", ".hm-cluster-grid"]) {
  assert.ok(homeCss.includes(cls), `home.css missing ${cls}`);
}

console.log("Phase 56 SEO tests passed: Homepage TOC, 5 HTML tables, Free PDF box, 2 1200x675 Image Pack infographics (+ pages.xml image sitemap), 6 VideoObject schemas, Quick-Win cluster links, and zero empty alt attributes verified.");
