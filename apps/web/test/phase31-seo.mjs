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

const layoutSrc = readFileSync(new URL("../src/app/layout.tsx", import.meta.url), "utf8");
const freeVideosSrc = readFileSync(new URL("../src/app/free-videos/page.tsx", import.meta.url), "utf8");
const rankCalcSrc = readFileSync(new URL("../src/app/rank-calculator/master-computer-engineering/page.tsx", import.meta.url), "utf8");
const articlesSrc = readFileSync(new URL("../src/app/articles/[slug]/page.tsx", import.meta.url), "utf8");
const sessionSrc = readFileSync(new URL("../src/lib/session.ts", import.meta.url), "utf8");
const channelVideos = loadTs("../src/content/channel-videos.ts");

// 1. YouTube Brand Channel registered in EducationalOrganization.sameAs.
assert.ok(
  layoutSrc.includes("https://www.youtube.com/@kunkurcomputer"),
  "layout.tsx EducationalOrganization.sameAs must include https://www.youtube.com/@kunkurcomputer",
);

// 2. All 16 official Aparat videos + 3 live YouTube videos carry valid VideoObject fields.
assert.equal(channelVideos.OFFICIAL_CHANNEL_VIDEOS.length, 16, "Expected 16 verified Aparat channel videos");
const youtubeIds = channelVideos.OFFICIAL_CHANNEL_VIDEOS.map((v) => v.youtubeId).filter(Boolean);
for (const ytId of ["xHGpSqJyxGQ", "TC17YkFvxzQ", "6-ZSLbL7T48"]) {
  assert.ok(youtubeIds.includes(ytId), `channel-videos.ts must include live YouTube video ${ytId}`);
}
for (const video of channelVideos.OFFICIAL_CHANNEL_VIDEOS) {
  assert.ok(video.aparatUid.length >= 5, `Invalid Aparat UID for ${video.id}`);
  assert.ok(video.durationSeconds > 60, `Duration too short for ${video.id}`);
  assert.match(video.uploadDate, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\+03:30$/, `VideoObject uploadDate must carry ISO timezone for ${video.id}`);
  assert.match(channelVideos.isoDurationFromSeconds(video.durationSeconds), /^PT(\d+H)?(\d+M)?(\d+S)?$/, `Invalid ISO 8601 duration for ${video.id}`);
}
assert.ok(freeVideosSrc.includes('"@type": "VideoObject"'), "/free-videos must emit VideoObject JSON-LD");
assert.ok(freeVideosSrc.includes("OFFICIAL_APARAT_CHANNEL_URL"), "/free-videos must link to official Aparat channel");
assert.ok(freeVideosSrc.includes("OFFICIAL_YOUTUBE_CHANNEL_URL"), "/free-videos must link to official YouTube channel");

// 3. Zero public-page 401 on mount: public widgets check /auth/session via getPublicSession() before /me/*.
assert.ok(sessionSrc.includes('"/auth/session"'), "session.ts must query /auth/session (200 for guests)");
for (const relPath of [
  "../src/components/CourseProgressPanel.tsx",
  "../src/components/ResourceStudyActions.tsx",
  "../src/app/exams/ExamCatalog.tsx",
  "../src/app/programs/ChoiceFinder.tsx",
  "../src/app/rank-estimate/RankEstimate.tsx",
]) {
  const src = readFileSync(new URL(relPath, import.meta.url), "utf8");
  assert.ok(src.includes("getPublicSession()"), `${relPath} must gate mount /me/* fetch behind getPublicSession()`);
}

// 4. /rank-calculator renders visible 1404 real-scorecard rank-band medians table and links /budget + /consultations.
assert.ok(rankCalcSrc.includes("budget-data.json"), "/rank-calculator must load budget-data.json medians");
assert.ok(rankCalcSrc.includes('id="rc-medians"'), "/rank-calculator must render visible rank-band medians section");
assert.ok(rankCalcSrc.includes("رتبهٔ ۱ تا ۳۰") && rankCalcSrc.includes("رتبهٔ ۱۰۰۱ تا ۳۰۰۰"), "/rank-calculator must cover all 5 rank bands");
assert.ok(rankCalcSrc.includes('href="/budget"'), "/rank-calculator must link to /budget");
assert.ok(rankCalcSrc.includes('href="/consultations"'), "/rank-calculator must link to /consultations");

// 5. Zero-click Page-1 CTR overrides adhere to length bounds (<= 60 title, 120..158 description).
for (const slug of [
  "night-course-admission-ranks",
  "night-and-parallel-admissions-report-cards",
  "master-ai-admission-ranks",
  "master-computer-sharif-admission",
]) {
  const m = articlesSrc.match(
    new RegExp(`"${slug}":\\s*\\{[\\s\\S]*?seoTitle:\\s*"([^"]+)"[\\s\\S]*?seoDescription:\\s*\\n?\\s*"([^"]+)"`),
  );
  assert.ok(m, `Missing ARTICLE_SEO_OVERRIDES for ${slug}`);
  assert.ok(m[1].length <= 60, `Article ${slug} seoTitle > 60 chars (${m[1].length})`);
  assert.ok(m[2].length >= 120 && m[2].length <= 158, `Article ${slug} seoDescription out of range (${m[2].length})`);
}

console.log("Phase 31 SEO tests passed: YouTube sameAs, 16 VideoObject archive, zero-401 public session gating, rank-band medians table, and 4 CTR upgrades verified.");
