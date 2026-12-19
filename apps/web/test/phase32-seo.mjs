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

const availability = loadTs("../src/lib/availability.ts", {
  react: { useEffect: () => {}, useState: () => [null, () => {}] },
  "./api": { apiFetch: async () => null },
});
const channelVideos = loadTs("../src/content/channel-videos.ts");

const reportCardsSrc = readFileSync(new URL("../src/app/report-cards/page.tsx", import.meta.url), "utf8");
const bookletsSrc = readFileSync(
  new URL("../src/app/guides/booklets-and-answer-keys/[[...selection]]/page.tsx", import.meta.url),
  "utf8",
);
const homeSrc = readFileSync(new URL("../src/app/page.tsx", import.meta.url), "utf8");
const llmsSrc = readFileSync(new URL("../src/app/llms.txt/route.ts", import.meta.url), "utf8");
const regNoticeSrc = readFileSync(new URL("../src/components/reading/RegistrationNotice.tsx", import.meta.url), "utf8");
const rankCalcSrc = readFileSync(
  new URL("../src/app/rank-calculator/master-computer-engineering/page.tsx", import.meta.url),
  "utf8",
);
const budgetSrc = readFileSync(new URL("../src/app/budget/page.tsx", import.meta.url), "utf8");

// 1. /free-videos is NEVER marked coming-soon even when DB freeVideos === 0, and all 7 YouTube 1406 IDs are wired.
const soonZero = availability.comingSoonPaths({
  smsLogin: true,
  otpLogin: true,
  courses: 1,
  paidCourses: 1,
  questions: 8000,
  exams: 1,
  freeVideos: 0,
  resources: 1,
  consultations: 1,
  instructors: 1,
  results: 0,
  reportCards: 0,
  programs: 1,
});
assert.equal(soonZero.has("/free-videos"), false, "/free-videos must never be marked coming soon");

const ytIds = channelVideos.OFFICIAL_CHANNEL_VIDEOS.map((v) => v.youtubeId).filter(Boolean);
for (const expectedId of [
  "xHGpSqJyxGQ",
  "TC17YkFvxzQ",
  "6-ZSLbL7T48",
  "HwcVDyNVjK0",
  "FXZdSsFeEN4",
  "SDQS6j7GjRY",
  "28Vz-4sILRU",
]) {
  assert.ok(ytIds.includes(expectedId), `Missing live YouTube video ID ${expectedId} in channel-videos.ts`);
}
assert.equal(ytIds.length, 7, "All 7 published 1406 YouTube videos must be mapped in channel-videos.ts");

// 2. /report-cards renders 1405 + 1404 aggregate tables, 28 university admissions, FAQPage, Dataset, and is indexable on base path.
const rcTitle = reportCardsSrc.match(/const REPORT_CARDS_TITLE = "([^"]+)";/)?.[1] ?? "";
const rcDesc = reportCardsSrc.match(/const REPORT_CARDS_DESCRIPTION =\s*\n?\s*"([^"]+)";/)?.[1] ?? "";
assert.ok(rcTitle.length > 0 && rcTitle.length <= 60, `REPORT_CARDS_TITLE must be <= 60 chars (got ${rcTitle.length})`);
assert.ok(rcDesc.length >= 120 && rcDesc.length <= 158, `REPORT_CARDS_DESCRIPTION out of bounds (${rcDesc.length})`);
assert.ok(reportCardsSrc.includes("noIndex: hasQuery,"), "Base /report-cards must be indexable while filtered views stay noindex");
assert.ok(reportCardsSrc.includes('id="report-cards-1405-title"'), "/report-cards must render 1405 rank-band table");
assert.ok(reportCardsSrc.includes('id="report-cards-1404-title"'), "/report-cards must render 1404 rank-band table");
assert.ok(reportCardsSrc.includes('id="admitted-ranks-table-title"'), "/report-cards must render 28 university-program admission table");
assert.ok(reportCardsSrc.includes("faqSchemaFromPairs"), "/report-cards must emit FAQPage JSON-LD");
assert.ok(reportCardsSrc.includes("/articles/master-computer-rank-20-report-card"), "/report-cards must link rank-band articles for crawl boost");
assert.ok(reportCardsSrc.includes("CiteDataBox"), "/report-cards must include CiteDataBox");

// 3. /guides/booklets-and-answer-keys renders the 1406 syllabus alignment table covering kept, removed, and added subjects.
assert.ok(bookletsSrc.includes('id="ba-1406-map"'), "Booklets hub must render 1406 alignment table");
assert.ok(bookletsSrc.includes("/questions/subjects/linear-algebra"), "Booklets 1406 alignment table must link to linear-algebra");
assert.ok(
  bookletsSrc.includes("/questions/subjects/programming-fundamentals"),
  "Booklets 1406 alignment table must link to programming-fundamentals",
);
assert.ok(bookletsSrc.includes("الکترونیک دیجیتال"), "Booklets 1406 alignment table must note removed Digital Electronics");

// 4. Homepage, /rank-calculator, /budget, /llms.txt, and RegistrationNotice live countdown are all wired.
assert.ok(homeSrc.includes("۸٬۱۰۰"), "Homepage must reflect 8,100+ questions");
assert.ok(homeSrc.includes("۱٬۹۸۲"), "Homepage must reflect 1,982 scorecards");
assert.ok(homeSrc.includes('href: "/report-cards"'), "Homepage TOOLS must link to /report-cards");
assert.ok(homeSrc.includes('href: "/questions/authored"'), "Homepage TOOLS must link to /questions/authored");
assert.ok(homeSrc.includes('href: "/consultations"'), "Homepage TOOLS must link to /consultations");

assert.ok(rankCalcSrc.includes('href="/report-cards"'), "/rank-calculator must link to /report-cards");
assert.ok(budgetSrc.includes('href="/report-cards"'), "/budget must link to /report-cards");

assert.ok(llmsSrc.includes('absoluteUrl("/report-cards")'), "llms.txt must list /report-cards");
assert.ok(llmsSrc.includes('absoluteUrl("/questions/authored")'), "llms.txt must list /questions/authored");
assert.ok(llmsSrc.includes('absoluteUrl("/consultations")'), "llms.txt must list /consultations");
assert.ok(llmsSrc.includes('absoluteUrl("/free-videos")'), "llms.txt must list /free-videos");
assert.ok(llmsSrc.includes("OFFICIAL_YOUTUBE_CHANNEL_URL"), "llms.txt must list official YouTube channel");

assert.ok(regNoticeSrc.includes("daysUntil(EXAM_DATES.master1406.iso)"), "RegistrationNotice must render live Master 1406 countdown");
assert.ok(regNoticeSrc.includes("daysUntil(EXAM_DATES.phd1406.iso)"), "RegistrationNotice must render live PhD 1406 countdown");

console.log(
  "Phase 32 SEO tests passed: indexable 1,982-card /report-cards hub, 1406 booklet syllabus map, 7 YouTube IDs + /free-videos availability fix, homepage/llms.txt upgrades, and live countdown verified.",
);
