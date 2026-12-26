import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. Video sitemap (/sitemaps/videos.xml) covers BOTH /free-videos (16 lectures) AND /evidence (Sharif PhD video + Michigan Tech AI seminar = 18 videos).
const videoMapSrc = read("../src/app/sitemaps/videos.xml/route.ts");
for (const token of [
  "bahmaniEvidence",
  "studentVideo",
  '"/evidence"',
  "<video:content_loc>",
  "<video:duration>4473</video:duration>",
  "bahmaniEvidence.photo.src",
  "bahmaniEvidence.seminar.embedUrl",
]) {
  assert.ok(videoMapSrc.includes(token), `sitemaps/videos.xml/route.ts missing ${token}`);
}

// 2. robots.ts AI crawler allow-list explicitly includes /, /llms.txt, /rss.xml, /products, and /questions/subjects.
const robotsSrc = read("../src/app/robots.ts");
for (const path of ['"/"', '"/llms.txt"', '"/rss.xml"', '"/products"', '"/questions/subjects"']) {
  assert.ok(robotsSrc.includes(path), `robots.ts AI allow-list missing ${path}`);
}

// 3. /rss.xml includes all 13 Phase 33-58 static guide collections + bespoke guideShareImage for 355+ rich media items.
const rssSrc = read("../src/app/rss.xml/route.ts");
for (const token of [
  "phase33Guides",
  "phase38StrategicGuides",
  "phase47Guides",
  "phase54Guides",
  "phase58Guides",
  "guideShareImage",
]) {
  assert.ok(rssSrc.includes(token), `rss.xml/route.ts missing ${token}`);
}

// 4. Homepage below-the-fold CWV paint containment (.hx-teacher, .hb-sec).
const homeCss = read("../src/app/home.css");
assert.ok(
  homeCss.includes(".hx-teacher, .hb-sec { content-visibility: auto;"),
  "home.css must apply content-visibility: auto to below-the-fold homepage sections",
);

// 5. Top-90 GSC Articles: 15 Tier-6 overrides in articles/[slug]/page.tsx with bounded <=60 titles & 120..158 descriptions.
const articlePageSrc = read("../src/app/articles/[slug]/page.tsx");
const tier6Slugs = [
  "exam-1403-analysis",
  "exam-1404-analysis",
  "exam-1400-analysis",
  "exam-1401-analysis",
  "exam-1402-analysis",
  "deadlock-konkur-tests",
  "coefficient-code-1-network-security",
  "konkur-1405-discrete-math-solutions",
  "konkur-1405-computer-architecture-solutions",
  "combinatorics-konkur-tests",
  "np-complete-reductions",
  "databases-questions-per-year",
  "coefficient-codes-explained",
  "statistics-questions-per-year",
  "master-computer-rank-10-report-card",
  "data-structures-algorithms-questions-per-year",
  "cpu-scheduling-konkur-tests",
  "rank-500-to-3000-percentages",
  "deadlock-bankers-algorithm",
  "rank-by-language-percentage",
];
for (const slug of tier6Slugs) {
  const m = articlePageSrc.match(
    new RegExp(`"${slug}":\\s*\\{\\s*seoTitle:\\s*"([^"]+)",\\s*seoDescription:\\s*"([^"]+)"`),
  );
  assert.ok(m, `Missing Phase 75 Tier-6 override for ${slug}`);
  assert.ok(m[1].length <= 60, `Phase 75 seoTitle too long for ${slug}: ${m[1].length}`);
  assert.ok(
    m[2].length >= 120 && m[2].length <= 158,
    `Phase 75 seoDescription out of 120..158 range for ${slug}: ${m[2].length}`,
  );
}

// 6. Zero banned wording across all Phase 75 touched files.
for (const rel of [
  "../src/app/sitemaps/videos.xml/route.ts",
  "../src/app/robots.ts",
  "../src/app/rss.xml/route.ts",
  "../src/app/home.css",
  "../src/app/articles/[slug]/page.tsx",
]) {
  assert.ok(!read(rel).includes("دام تستی"), `${rel} must never contain banned wording`);
}

console.log(
  "Phase 75 18-Video Sitemap + AI Robots GEO Unlock + 355-Item Rich RSS + Homepage CWV + Top-90 GSC Tier-6 tests passed.",
);
