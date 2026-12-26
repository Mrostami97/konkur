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
    assert.ok(Object.hasOwn(imports, name), `Unexpected dependency: ${name}`);
    return imports[name];
  };
  vm.runInNewContext(`(function (exports, module, require) { ${outputText}\n})(module.exports, module, require);`, {
    module, require, Response, process: { env: { NEXT_PUBLIC_SITE_URL: "https://kunkurcomputer.ir" } },
  });
  return module.exports;
}

const seo = loadTs("../src/lib/seo.ts");
const robots = loadTs("../src/app/robots.ts", { "../lib/seo": seo }).default();
for (const rule of robots.rules) {
  assert.ok(rule.disallow.includes("/account"));
  assert.ok(rule.disallow.includes("/admin"));
  assert.ok(rule.disallow.includes("/instructor"));
  // Our rules are literal prefixes. The most specific matching rule wins.
  const crawlable = (path) => {
    const longest = (paths) => Math.max(0, ...[paths].flat().filter((p) => path.startsWith(p)).map((p) => p.length));
    return longest(rule.allow) >= longest(rule.disallow);
  };
  assert.ok(crawlable("/instructors"), "the public instructor directory in pages.xml must be crawlable");
  assert.ok(!crawlable("/instructor"));
  assert.ok(!crawlable("/instructor/students/example"));
  assert.ok(rule.disallow.includes("/attempts"));
  assert.ok(!rule.disallow.includes("/login"), "the public login form must be crawlable so its noindex can be read");
}
const login = loadTs("../src/app/login/layout.tsx", { "../../lib/seo": seo });
assert.equal(login.metadata.robots.index, false, "crawl access must not make login indexable");
assert.equal(login.metadata.robots.follow, false);

let topics = { complete: true, entries: [] };
let availability = { reportCards: 0 };
let topicsFail = false;
let availabilityFail = false;
const route = loadTs("../src/app/sitemap.xml/route.ts", {
  "../../lib/seo": seo,
  "../../lib/public-sitemaps": {
    staticSitemapIndexLastmod: (p) =>
      ["/sitemaps/guides.xml", "/sitemaps/pages.xml", "/sitemaps/report-cards.xml"].includes(p)
        ? "2026-12-20T00:00:00.000Z"
        : undefined,
    topicSitemapEntries: async () => {
      if (topicsFail) throw new Error("Topics unavailable");
      return topics;
    },
  },
  "../../lib/api": {
    apiGetPublic: async (path) => {
      assert.equal(path, "/site/availability");
      if (availabilityFail) throw new Error("Availability unavailable");
      return availability;
    },
  },
});
assert.equal(route.dynamic, "force-dynamic", "newly published content must not be hidden by a build-time index");

async function indexPaths() {
  const response = await route.GET();
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Cache-Control"), "no-store");
  assert.match(response.headers.get("Content-Type"), /application\/xml/);
  const body = await response.text();
  assert.match(body, /<sitemapindex/);
  return [...body.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
}

const corePaths = [
  "/sitemaps/pages.xml", "/sitemaps/guides.xml", "/sitemaps/articles.xml",
  "/sitemaps/subjects.xml", "/sitemaps/courses.xml", "/sitemaps/resources.xml",
  "/sitemaps/report-cards.xml", "/sitemaps/admissions.xml", "/sitemaps/videos.xml",
];
assert.deepEqual(await indexPaths(), corePaths, "confirmed-empty maps must be omitted without dropping always-populated sections like /report-cards");
topics = { complete: true, entries: [{ loc: "https://kunkurcomputer.ir/topics/graphs" }] };
assert.ok((await indexPaths()).includes("/sitemaps/topics.xml"), "publishing the first topic must restore its map automatically");
availability = { reportCards: 1 };
const populated = await indexPaths();
assert.equal(populated.length, 10);
assert.ok(populated.includes("/sitemaps/report-cards.xml"));
assert.ok(populated.includes("/sitemaps/videos.xml"));
assert.equal(new Set(populated).size, populated.length);
topics = { complete: true, entries: [] };
const onlyCards = await indexPaths();
assert.equal(onlyCards.length, 9);
assert.ok(onlyCards.includes("/sitemaps/report-cards.xml"));
assert.ok(!onlyCards.includes("/sitemaps/topics.xml"));
availability = { reportCards: 0, courses: 0 };
const noCourses = await indexPaths();
assert.ok(!noCourses.includes("/sitemaps/courses.xml"), "empty courses sitemap must be omitted from the sitemap index");
availability = { reportCards: 0 };

async function mustRetry() {
  const response = await route.GET();
  assert.equal(response.status, 503, "an outage must not be accepted as an empty content collection");
  assert.equal(response.headers.get("Retry-After"), "300");
  assert.equal(response.headers.get("Cache-Control"), "no-store");
}
topics = { complete: false, entries: [] };
await mustRetry();
topics = { complete: true, entries: [] };
topicsFail = true;
await mustRetry();
topicsFail = false;
availabilityFail = true;
await mustRetry();
availabilityFail = false;
for (const malformed of [null, {}, { reportCards: "0" }]) {
  availability = malformed;
  await mustRetry();
}

// Custom share image support in pageMetadata (Google Discover / OG per-article charts)
const defaultMeta = seo.pageMetadata({ title: "آزمون", description: "توضیح", path: "/articles/sample", type: "article" });
assert.equal(defaultMeta.openGraph.images[0].url, "https://kunkurcomputer.ir/brand/og-image.jpg");
const customMeta = seo.pageMetadata({
  title: "نمودار",
  description: "توضیح",
  path: "/articles/sample-chart",
  type: "article",
  image: { url: "https://kunkurcomputer.ir/api/media/abc123", alt: "نمودار نمونه", width: 1200, height: 675 },
});
assert.equal(customMeta.openGraph.images[0].url, "https://kunkurcomputer.ir/api/media/abc123");
assert.equal(customMeta.openGraph.images[0].width, 1200);
assert.equal(customMeta.openGraph.images[0].height, 675);
assert.equal(customMeta.twitter.images[0], "https://kunkurcomputer.ir/api/media/abc123");

const subjectShareImage = loadTs("../src/lib/subject-share-image.ts", {
  react: { cache: (fn) => fn },
  "./api": { PUBLIC_PAGE_REVALIDATE: 60, apiGetPublic: async () => [] },
  "./seo": seo,
});

// Image sitemap XML extension (only emitted when entries contain editorial images)
const stubTopicHub = {
  indexableSubjectTopics: () => [],
  effectiveArticleSubjectCodes: (article) => article.subjectCodes ?? [],
};
const registration = loadTs("../src/lib/registration-notice.ts");
const obsoleteChart = "71e74abbf1bf44b6096553858e38831853f68a47a865912d40ca56cdb7a1ab4a";
const currentChart = "b".repeat(64);
const calendar = {
  slug: "registration-calendar-1406", title: "تقویم", summary: "ثبت‌نام", contentType: "GUIDE",
  contentBlocks: [{ type: "image", media_key: "chart-registration-calendar-1406" }],
  assets: [{ media_key: "chart-registration-calendar-1406", checksum: "sha256:" + obsoleteChart, width: 1200, height: 675 }],
};
const calendarApi = { apiGetPublic: async () => [calendar] };
const publicSitemaps = loadTs("../src/lib/public-sitemaps.ts", {
  "./registration-notice": registration,
  "../content/editorial": { articles: [], editorialDateIso: () => "", guides: [], subjects: [] },
  "../content/phase11": { phase11DateIso: () => "", phase11SubjectContent: {} },
  "../content/phase12": { phase12EditorialPages: [] },
  "../content/phase33-guides": { phase33Guides: [] },
  "../content/phase35-phd-guides": { phase35PhdGuides: [] },
  "../content/phase36-guides": { phase36Guides: [] },
  "../content/phase37-university-guides": { phase37UniversityGuides: [] },
  "../content/phase38-strategic-guides": { phase38StrategicGuides: [] },
  "../content/phase41-textbooks-and-blueprints": { phase41Guides: [] },
  "../content/phase47-conceptual-and-decisions": { phase47Guides: [] },
  "../content/phase51-final-gaps": { phase51Guides: [] },
  "../content/phase52-roi-and-registration": { phase52Guides: [] },
  "../content/phase54-student-hub": { phase54Guides: [] },
  "../content/phase55-exam-night-and-labs": { phase55Guides: [] },
  "../content/phase57-elite-and-career": { phase57Guides: [] },
  "../content/phase58-postgrad-and-apply": { phase58Guides: [] },
  "../content/phase80-high-intent-guides": { phase80Guides: [] },
  "../content/phase81-subject-mastery-guides": { phase81Guides: [] },
  "../content/phase82-remaining-subjects-guides": { phase82Guides: [] },
  "../content/phase84-seasonal-and-it-mastery-guides": { phase84Guides: [] },
  "../content/phase86-advanced-chapters-guides": { phase86Guides: [] },
  "../content/phase88-msc-life-and-cs1209-guides": { phase88Guides: [] },
  "./merged-pages": { isMergedArticle: () => false, isMergedGuide: () => false, withoutMergedArticles: (x) => x, withoutMergedGuides: (x) => x },
  "./api": calendarApi,
  "./seo": seo,
  "./subject-share-image": subjectShareImage,
  "./lesson-notes": { isLessonNote: () => false, LESSON_NOTES_PATH: "/lesson-notes" },
  "./syllabus": { SYLLABUS: {} },
  "./topic-hub": stubTopicHub,
  "./booklet-archive-routes": { BOOKLET_ARCHIVE_PATH: "/guides/booklets-and-answer-keys", indexableBookletArchiveSubpages: () => [], isBookletArchiveResource: () => false },
});
const rss = loadTs("../src/app/rss.xml/route.ts", {
  "../../lib/registration-notice": registration,
  "../../content/editorial": { articles: [], editorialDateIso: () => "", guides: [], subjects: [] },
  "../../content/phase12": { phase12EditorialPages: [] },
  "../../content/phase33-guides": { phase33Guides: [] },
  "../../content/phase35-phd-guides": { phase35PhdGuides: [] },
  "../../content/phase36-guides": { phase36Guides: [] },
  "../../content/phase37-university-guides": { phase37UniversityGuides: [] },
  "../../content/phase38-strategic-guides": { phase38StrategicGuides: [] },
  "../../content/phase41-textbooks-and-blueprints": { phase41Guides: [] },
  "../../content/phase47-conceptual-and-decisions": { phase47Guides: [] },
  "../../content/phase51-final-gaps": { phase51Guides: [] },
  "../../content/phase52-roi-and-registration": { phase52Guides: [] },
  "../../content/phase54-student-hub": { phase54Guides: [] },
  "../../content/phase55-exam-night-and-labs": { phase55Guides: [] },
  "../../content/phase57-elite-and-career": { phase57Guides: [] },
  "../../content/phase58-postgrad-and-apply": { phase58Guides: [] },
  "../../content/phase80-high-intent-guides": { phase80Guides: [] },
  "../../content/phase81-subject-mastery-guides": { phase81Guides: [] },
  "../../content/phase82-remaining-subjects-guides": { phase82Guides: [] },
  "../../content/phase84-seasonal-and-it-mastery-guides": { phase84Guides: [] },
  "../../content/phase86-advanced-chapters-guides": { phase86Guides: [] },
  "../../content/phase88-msc-life-and-cs1209-guides": { phase88Guides: [] },
  "../../lib/merged-pages": { isMergedArticle: () => false, isMergedGuide: () => false, withoutMergedArticles: (x) => x, withoutMergedGuides: (x) => x },
  "../../lib/api": calendarApi,
  "../../lib/seo": seo,
  "../../lib/subject-share-image": subjectShareImage,
  "../../lib/topic-hub": stubTopicHub,
  "../../components/PublicContent": {
    articleShareImage: ({ assets }) => assets.length ? { url: seo.absoluteUrl("/api/media/" + assets[0].checksum.replace("sha256:", "")) } : undefined,
  },
});
for (const checksum of [obsoleteChart, currentChart]) {
  calendar.assets[0].checksum = "sha256:" + checksum;
  const guideXml = publicSitemaps.sitemapXml((await publicSitemaps.guideSitemapEntries()).entries);
  for (const xml of [guideXml, await (await rss.GET()).text()]) {
    assert.ok(xml.includes("/guides/registration-calendar-1406"), "keep the guide itself discoverable");
    assert.ok(!xml.includes(obsoleteChart), "do not promote the superseded timetable in feeds");
    assert.equal(xml.includes("/api/media/" + currentChart), checksum === currentChart, "allow replacement charts using the same media key");
  }
}
const plainXml = publicSitemaps.sitemapXml([{ loc: "https://kunkurcomputer.ir/articles/plain", lastmod: "2026-11-24T00:00:00.000Z" }]);
assert.doesNotMatch(plainXml, /xmlns:image/, "plain sitemaps without images must omit the image namespace");
const imageXml = publicSitemaps.sitemapXml([
  {
    loc: "https://kunkurcomputer.ir/articles/with-chart",
    lastmod: "2026-11-25T00:00:00.000Z",
    images: [{ loc: "https://kunkurcomputer.ir/api/media/abc123", title: "نمودار <تست & نمونه>" }],
  },
]);
assert.match(imageXml, /xmlns:image="http:\/\/www\.google\.com\/schemas\/sitemap-image\/1\.1"/, "image sitemaps must declare the Google image namespace");
assert.match(imageXml, /<image:image><image:loc>https:\/\/kunkurcomputer\.ir\/api\/media\/abc123<\/image:loc><image:title>نمودار &lt;تست &amp; نمونه&gt;<\/image:title><\/image:image>/, "image sitemap entries must escape XML titles");

// Canonical link rewriting: noindex /questions & /questions?subject=<1406-slug> resolve to indexable subject banks.
const mergedPages = loadTs("../src/lib/merged-pages.ts", {
  "../content/merged-pages.json": { default: JSON.parse(readFileSync(new URL("../src/content/merged-pages.json", import.meta.url), "utf8")) },
  "../content/syllabus-tree.json": { default: JSON.parse(readFileSync(new URL("../src/content/syllabus-tree.json", import.meta.url), "utf8")) },
});
assert.equal(mergedPages.canonicalHref("/questions"), "/questions/subjects", "bare /questions links must point to the indexable subject bank");
assert.equal(
  mergedPages.canonicalHref("/questions?subject=data-structures-algorithms"),
  "/questions/subjects/data-structures-algorithms",
  "single-subject /questions?subject links must point to the indexable chapter bank",
);
assert.equal(
  mergedPages.canonicalHref("/questions?sample=1"),
  "/questions?sample=1",
  "interactive sample filter links must remain untouched",
);
assert.equal(
  mergedPages.canonicalHref("/questions?subject=data-structures-algorithms&chapter=dsa-basics"),
  "/questions?subject=data-structures-algorithms&chapter=dsa-basics",
  "multi-param chapter filter links must remain untouched",
);
assert.equal(
  mergedPages.canonicalHref("/questions?subject=nonexistent-subject"),
  "/questions?subject=nonexistent-subject",
  "unknown subject query links must not rewrite to a 404 bank URL",
);

// Hub lastmod derivation in articleSitemapEntries uses genuine max timestamps from child entries.
const hubSitemaps = loadTs("../src/lib/public-sitemaps.ts", {
  "./registration-notice": registration,
  "../content/editorial": {
    articles: [],
    editorialDateIso: () => "2026-11-10",
    guides: [{ slug: "master-computer-engineering-1406", title: "ارشد مهندسی کامپیوتر ۱۴۰۶", publishedAt: "1405-08-19", reviewedAt: "1405-08-19" }],
    subjects: [{ slug: "automata", title: "نظریه" }, { slug: "data-structures-algorithms", title: "داده‌ساختارها و الگوریتم‌ها" }],
  },
  "../content/phase11": { phase11DateIso: () => "2026-09-10", phase11SubjectContent: { automata: { reviewedAt: "۱۴۰۵/۰۶/۱۹" } } },
  "../content/phase12": { phase12EditorialPages: [] },
  "../content/phase33-guides": { phase33Guides: [] },
  "../content/phase35-phd-guides": { phase35PhdGuides: [] },
  "../content/phase36-guides": { phase36Guides: [] },
  "../content/phase37-university-guides": { phase37UniversityGuides: [] },
  "../content/phase38-strategic-guides": { phase38StrategicGuides: [] },
  "../content/phase41-textbooks-and-blueprints": { phase41Guides: [] },
  "../content/phase47-conceptual-and-decisions": { phase47Guides: [] },
  "../content/phase51-final-gaps": { phase51Guides: [] },
  "../content/phase52-roi-and-registration": { phase52Guides: [] },
  "../content/phase54-student-hub": { phase54Guides: [] },
  "../content/phase55-exam-night-and-labs": { phase55Guides: [] },
  "../content/phase57-elite-and-career": { phase57Guides: [] },
  "../content/phase58-postgrad-and-apply": { phase58Guides: [] },
  "../content/phase80-high-intent-guides": { phase80Guides: [] },
  "../content/phase81-subject-mastery-guides": { phase81Guides: [] },
  "../content/phase82-remaining-subjects-guides": { phase82Guides: [] },
  "../content/phase84-seasonal-and-it-mastery-guides": { phase84Guides: [] },
  "../content/phase86-advanced-chapters-guides": { phase86Guides: [] },
  "../content/phase88-msc-life-and-cs1209-guides": { phase88Guides: [] },
  "./merged-pages": { isMergedArticle: () => false, isMergedGuide: () => false, withoutMergedArticles: (x) => x, withoutMergedGuides: (x) => x },
  "./api": {
    apiGetPublic: async (path) => {
      if (path.startsWith("/articles")) {
        return [
          { slug: "a1", contentType: "ARTICLE", publishedAt: "2026-10-01T00:00:00.000Z", reviewedAt: "2026-11-10T00:00:00.000Z", authorProfile: { slug: "mohammad-rostami" } },
          { slug: "a2", contentType: "ARTICLE", publishedAt: "2026-11-20T00:00:00.000Z", reviewedAt: null, authorProfile: { slug: "mohammad-rostami" } },
          {
            slug: "automata-questions-per-year",
            contentType: "ARTICLE",
            publishedAt: "2026-11-15T00:00:00.000Z",
            reviewedAt: null,
            assets: [{ media_key: "chart", checksum: "sha256:bbbb", width: 1200, height: 675 }],
          },
          {
            slug: "data-structures-algorithms-questions-per-year",
            contentType: "ARTICLE",
            publishedAt: "2026-11-16T00:00:00.000Z",
            reviewedAt: null,
            assets: [{ media_key: "chart", checksum: "sha256:cccc", width: 1200, height: 675 }],
          },
        ];
      }
      if (path === "/courses") {
        return [{ slug: "data-structures-algorithms", title: "دوره ساختمان داده", coverUrl: "/media/cover123", previewCount: 2, updatedAt: "2026-11-25T00:00:00.000Z" }];
      }
      if (path === "/resources") {
        return [
          { slug: "ds-da-handouts", title: "جزوه ساختمان داده", kind: "NOTE", subjectCodes: [], publishedAt: "2026-11-21T00:00:00.000Z" },
          { slug: "automata-theory-handouts", title: "جزوه نظریه", kind: "NOTE", subjectCodes: [], publishedAt: "2026-11-22T00:00:00.000Z" },
        ];
      }
      if (path === "/subjects") {
        return [{ slug: "automata", updatedAt: "2026-11-18T00:00:00.000Z" }];
      }
      if (path === "/questions/chapter-stats?subjectCode=automata") {
        return {
          years: [1403, 1404, 1405],
          latestYear: 1405,
          topics: {
            "aut-fa-dfa": { n: 42, solved: 35, byYear: { "1403": 3, "1404": 4, "1405": 5 } },
            "aut-fa-tiny": { n: 4, solved: 2, byYear: { "1405": 4 } },
          },
        };
      }
      return [];
    },
  },
  "./seo": seo,
  "./subject-share-image": subjectShareImage,
  "./lesson-notes": { isLessonNote: () => false, LESSON_NOTES_PATH: "/lesson-notes" },
  "./syllabus": {
    SYLLABUS: {
      automata: [
        {
          code: "a1",
          title: "فصل ۱",
          topics: [
            { code: "aut-fa-dfa", title: "ماشین‌های متناهی قطعی" },
            { code: "aut-fa-tiny", title: "مبحث کم‌سؤال" },
          ],
        },
      ],
    },
  },
  "./topic-hub": {
    indexableSubjectTopics: (subjectCode, stats) =>
      subjectCode === "automata" && stats?.topics?.["aut-fa-dfa"]?.n >= 10
        ? [{ code: "aut-fa-dfa", slug: "aut-fa-dfa", title: "ماشین‌های متناهی قطعی", chapterTitle: "فصل ۱", count: 42, solved: 35, recent: 12 }]
        : [],
    effectiveArticleSubjectCodes: (article) => article.subjectCodes ?? [],
  },
  "./booklet-archive-routes": { BOOKLET_ARCHIVE_PATH: "/guides/booklets-and-answer-keys", indexableBookletArchiveSubpages: () => [], isBookletArchiveResource: () => false },
});
const articleHub = await hubSitemaps.articleSitemapEntries();
const hubEntry = articleHub.entries.find((entry) => entry.loc === "https://kunkurcomputer.ir/articles");
const authorEntry = articleHub.entries.find((entry) => entry.loc === "https://kunkurcomputer.ir/authors/mohammad-rostami");
assert.equal(hubEntry?.lastmod, "2026-11-20T00:00:00.000Z", "/articles hub must derive its lastmod from the newest article");
assert.equal(authorEntry?.lastmod, "2026-11-20T00:00:00.000Z", "/authors/<slug> must derive its lastmod from the author's newest content");

const courseMap = await hubSitemaps.courseSitemapEntries();
const dsaCourseEntry = courseMap.entries.find((entry) => entry.loc === "https://kunkurcomputer.ir/courses/data-structures-algorithms");
assert.equal(
  dsaCourseEntry?.images?.[0]?.loc,
  "https://kunkurcomputer.ir/api/media/cover123",
  "courses.xml must rewrite API-relative /media/<sha> coverUrl to /api/media/<sha>",
);

const resourceMap = await hubSitemaps.resourceSitemapEntries();
const freeVideosEntry = resourceMap.entries.find((entry) => entry.loc === "https://kunkurcomputer.ir/free-videos");
assert.equal(freeVideosEntry?.lastmod, "2026-11-25T00:00:00.000Z", "/free-videos must appear in resources.xml when published courses expose free preview sessions");
const dsaHandoutEntry = resourceMap.entries.find((entry) => entry.loc === "https://kunkurcomputer.ir/resources/ds-da-handouts");
const automataHandoutEntry = resourceMap.entries.find((entry) => entry.loc === "https://kunkurcomputer.ir/resources/automata-theory-handouts");
assert.equal(dsaHandoutEntry?.images?.[0]?.loc, "https://kunkurcomputer.ir/api/media/cover123", "resources.xml must attach course cover to linked handout");
assert.equal(automataHandoutEntry?.images?.[0]?.loc, "https://kunkurcomputer.ir/api/media/bbbb", "resources.xml must attach subject budget chart when course cover is absent");

const subjectMap = await hubSitemaps.subjectSitemapEntries();
const automataSubjectEntry = subjectMap.entries.find((entry) => entry.loc === "https://kunkurcomputer.ir/subjects/automata");
const bankIndexEntry = subjectMap.entries.find((entry) => entry.loc === "https://kunkurcomputer.ir/questions/subjects");
const bankAutomataEntry = subjectMap.entries.find((entry) => entry.loc === "https://kunkurcomputer.ir/questions/subjects/automata");
assert.equal(bankIndexEntry?.lastmod, "2026-11-18T00:00:00.000Z", "/questions/subjects must carry data-driven lastmod");
assert.equal(bankAutomataEntry?.lastmod, "2026-11-18T00:00:00.000Z", "/questions/subjects/<slug> must carry its subject lastmod");
assert.equal(automataSubjectEntry?.images?.[0]?.loc, "https://kunkurcomputer.ir/api/media/bbbb", "/subjects/<slug> must attach its bespoke budget chart in subjects.xml");
assert.equal(bankAutomataEntry?.images?.[0]?.loc, "https://kunkurcomputer.ir/api/media/bbbb", "/questions/subjects/<slug> must attach its bespoke budget chart in subjects.xml");

const guideMap = await hubSitemaps.guideSitemapEntries();
const ceGuideEntry = guideMap.entries.find((entry) => entry.loc === "https://kunkurcomputer.ir/guides/master-computer-engineering-1406");
assert.equal(ceGuideEntry?.images?.[0]?.loc, "https://kunkurcomputer.ir/api/media/cccc", "static track guides must attach their representative budget chart in guides.xml");

const pagesLastmods = await hubSitemaps.pagesSitemapLastmods();
assert.equal(pagesLastmods.get("/"), "2026-12-26T10:00:00.000Z", "pages.xml homepage lastmod must track newest article/course or static homepage edition");
assert.equal(pagesLastmods.get("/courses"), "2026-12-26T10:00:00.000Z", "pages.xml /courses lastmod must track newest course update");

const topicMap = await hubSitemaps.topicSitemapEntries();
assert.equal(topicMap.complete, true, "topicSitemapEntries must report complete=true when /topics responds");
assert.ok(
  topicMap.entries.some((entry) => entry.loc === "https://kunkurcomputer.ir/topics/aut-fa-dfa"),
  "topics.xml must include high-volume (>=10 Qs) syllabus topics",
);
assert.ok(
  !topicMap.entries.some((entry) => entry.loc === "https://kunkurcomputer.ir/topics/aut-fa-tiny"),
  "topics.xml must omit low-volume (<10 Qs) syllabus topics",
);

console.log("Sitemap index availability, image sitemap XML, hub lastmod, topic sitemap, canonicalHref, share-image metadata, and login crawl-policy tests passed.");
