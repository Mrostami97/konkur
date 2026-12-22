import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";

// The production web build is exercised against a loopback-only fixture API.
// This test does not start the real API, open a database, or use account data.
const require = createRequire(import.meta.url);
const appDir = fileURLToPath(new URL("..", import.meta.url));
const canonical = "https://kunkurcomputer.ir";
let title = "نمونهٔ آزمایش مهاجرت";
let articlesAvailable = true;
let topicsAvailable = true;
let availabilityAvailable = true;
let topics = [];
let reportCards = 0;
let checks = 0;
const record = (contentType = "ARTICLE") => ({
  slug: contentType === "GUIDE" ? "dependency-guide" : "dependency-smoke",
  title, summary: "محتوای مصنوعی و محلی برای بررسی مهاجرت فنی", contentType,
  quickAnswer: null, contentBlocks: [{ type: "text", text: title }], assets: [],
  taxonomyMajor: [], taxonomyTags: [], taxonomyDegrees: [], taxonomyFields: [],
  subjectCodes: [], topicCodes: [], seoTitle: null, seoDescription: null,
  validForYear: null, sourceValidatedAt: null, reviewDueAt: null,
  reviewedAt: "2026-10-01T00:00:00.000Z", publishedAt: "2026-10-01T00:00:00.000Z",
  updatedAt: "2026-10-01T00:00:00.000Z", sources: [], authorProfile: null, reviewerProfile: null,
});
const course = {
  id: "fixture-course", slug: "dependency-course", title: "دورهٔ آزمایش محلی",
  description: "این دوره فقط در محیط آزمایش وجود دارد.", accessMode: "PUBLIC", updatedAt: "2026-10-01T00:00:00.000Z",
  subject: { code: "automata", title: "نظریه زبان‌ها و ماشین‌ها" },
  modules: [{ id: "fixture-module", title: "فصل آزمایش: ماشین متناهی؛ زبان منظم", order: 1, lessons: [{ id: "fixture-lesson", title: "درس آزمایش", order: 1, isPreview: true }] }],
};
const courseWithCover = {
  ...course,
  id: "fixture-course-cover",
  slug: "dependency-course-cover",
  coverUrl: "/media/fixturecover123",
};
const listPaths = new Set(["/subjects", "/topics", "/resources", "/programs", "/universities", "/products", "/instructors", "/consultations", "/exams", "/achievements"]);
const fixture = createServer((request, response) => {
  const url = new URL(request.url, "http://127.0.0.1");
  let data;
  let status = 200;
  if (url.pathname === "/articles") { data = [record(), record("GUIDE")]; if (!articlesAvailable) status = 503; }
  else if (url.pathname === "/article-kinds") data = [{ slug: "dependency-smoke", contentType: "ARTICLE" }, { slug: "dependency-guide", contentType: "GUIDE" }];
  else if (url.pathname === "/articles/dependency-smoke") data = record();
  else if (url.pathname === "/articles/dependency-guide") data = record("GUIDE");
  else if (url.pathname === "/courses") data = [course, courseWithCover];
  else if (url.pathname === "/courses/dependency-course") data = course;
  else if (url.pathname === "/courses/dependency-course-cover") data = courseWithCover;
  else if (url.pathname === "/topics") { data = topics; if (!topicsAvailable) status = 503; }
  else if (url.pathname === "/site/availability") {
    data = { courses: 1, paidCourses: 0, questions: 0, exams: 0, freeVideos: 0, resources: 0, consultations: 0, instructors: 0, results: 0, reportCards, programs: 0, smsLogin: false, otpLogin: false };
    if (!availabilityAvailable) status = 503;
  }
  else if (url.pathname === "/achievements/summary") data = { total: 0, years: [] };
  else if (url.pathname === "/report-cards") data = { items: [], page: 1, limit: 12, total: 0, totalPages: 0, cohort: { sampleSize: 0, minimumSampleSize: 5, dataYears: [], aggregate: null, limitations: [] } };
  else if (url.pathname === "/content/search") data = { items: [], page: 1, limit: 12, total: 0, totalPages: 0 };
  else if (listPaths.has(url.pathname)) data = [];
  else { status = 404; data = { message: "Fixture route not found" }; }
  response.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  response.end(JSON.stringify(data));
});
await new Promise((resolve) => fixture.listen(0, "127.0.0.1", resolve));
const fixtureOrigin = `http://127.0.0.1:${fixture.address().port}`;
const reservation = createServer();
await new Promise((resolve) => reservation.listen(0, "127.0.0.1", resolve));
const port = reservation.address().port;
await new Promise((resolve) => reservation.close(resolve));
const base = `http://127.0.0.1:${port}`;
const web = spawn(process.execPath, [require.resolve("next/dist/bin/next"), "start", "--hostname", "127.0.0.1", "--port", String(port)], {
  cwd: appDir,
  env: { ...process.env, NODE_ENV: "production", INTERNAL_API_URL: fixtureOrigin, NEXT_TELEMETRY_DISABLED: "1" },
  stdio: ["ignore", "pipe", "pipe"],
});
let serverLog = "";
web.stdout.on("data", (chunk) => { serverLog += chunk; });
web.stderr.on("data", (chunk) => { serverLog += chunk; });

async function read(path, options = {}) {
  const response = await fetch(`${base}${path}`, { signal: AbortSignal.timeout(15000), ...options });
  return { response, body: await response.text() };
}
function metadata(body, path, noindex = false) {
  assert.equal(body.match(/<link rel="canonical" href="([^"]+)"/)?.[1], `${canonical}${path}`);
  const robots = body.match(/<meta name="robots" content="([^"]+)"/)?.[1] ?? "";
  assert.equal(robots.includes("noindex"), noindex, `${path} robots must preserve query indexing rules`);
  checks++;
}

try {
  let ready = false;
  for (let index = 0; index < 80; index++) {
    if (web.exitCode !== null) throw new Error(`Next exited before starting: ${serverLog}`);
    try { ready = (await read("/robots.txt")).response.ok; } catch { /* waiting for the loopback server */ }
    if (ready) break;
    await delay(250);
  }
  assert.ok(ready, "isolated Next production server must become ready");
  // Public pages are cached between runs of the same build; start from a clean cache.
  assert.equal((await read("/internal/revalidate", { method: "POST" })).response.status, 200);

  const article = await read("/articles/dependency-smoke");
  assert.equal(article.response.status, 200);
  assert.match(article.body, /نمونهٔ آزمایش مهاجرت/);
  metadata(article.body, "/articles/dependency-smoke");
  // Public article pages are cached (served again without a render), and an
  // edit shows at once because the API drops the cache after it.
  assert.ok(article.response.headers.get("x-nextjs-cache"), "public article pages must be served from Next's page cache");
  title = "عنوان جدید آزمایش محلی";
  const fromOutside = await read("/internal/revalidate", { method: "POST", headers: { "X-Forwarded-For": "203.0.113.7" } });
  assert.equal(fromOutside.response.status, 404, "a request through the proxy must not drop the cache");
  const dropped = await read("/internal/revalidate", { method: "POST" });
  assert.equal(dropped.response.status, 200);
  const refreshed = await read("/articles/dependency-smoke");
  assert.match(refreshed.body, /عنوان جدید آزمایش محلی/, "an edit must show as soon as the API drops the cache");
  checks++;

  const redirected = await read("/articles/dependency-guide", { redirect: "manual" });
  assert.equal(redirected.response.status, 308);
  // Sent by middleware.ts with a single Location header (a redirect from inside
  // a cached page repeats the header, which Chrome turns into a broken address).
  assert.equal(redirected.response.headers.get("location"), "/guides/dependency-guide");
  checks++;
  const guide = await read("/guides/dependency-guide");
  assert.equal(guide.response.status, 200);
  metadata(guide.body, "/guides/dependency-guide");
  const coursePage = await read("/courses/dependency-course");
  assert.equal(coursePage.response.status, 200);
  assert.match(coursePage.body, /"@type":"WebPage"/);
  assert.match(coursePage.body, /"@type":"Course"/);
  assert.match(coursePage.body, /"@type":"Syllabus"/);
  assert.match(coursePage.body, /"educationalLevel":"تحصیلات تکمیلی"/);
  assert.match(coursePage.body, /"isPartOf":\{"@id":"https:\/\/kunkurcomputer\.ir\/courses#webpage"\}/);
  assert.match(coursePage.body, /"@id":"https:\/\/kunkurcomputer\.ir\/subjects\/automata#term"/);
  assert.match(coursePage.body, /"availability":"https:\/\/schema\.org\/InStock"/);
  assert.match(coursePage.body, /"image":"https:\/\/kunkurcomputer\.ir\/brand\/og-image\.jpg"/);
  assert.match(coursePage.body, /href="\/subjects\/automata"/);
  assert.match(coursePage.body, /href="\/questions\/subjects\/automata"/);
  metadata(coursePage.body, "/courses/dependency-course");

  const coveredCourse = await read("/courses/dependency-course-cover");
  assert.equal(coveredCourse.response.status, 200);
  assert.match(coveredCourse.body, /property="og:image" content="https:\/\/kunkurcomputer\.ir\/api\/media\/fixturecover123"/);
  assert.match(coveredCourse.body, /property="og:image:width" content="1280"/);
  assert.match(coveredCourse.body, /property="og:image:height" content="720"/);
  assert.match(coveredCourse.body, /"image":"https:\/\/kunkurcomputer\.ir\/api\/media\/fixturecover123"/);
  assert.match(coveredCourse.body, /"primaryImageOfPage":\{"@type":"ImageObject","url":"https:\/\/kunkurcomputer\.ir\/api\/media\/fixturecover123"/);
  assert.doesNotMatch(coveredCourse.body, /https:\/\/kunkurcomputer\.ir\/media\/fixturecover123/);
  checks++;

  // Homepage must not load KaTeX CSS, must not link bare /questions, and 3D icons must carry 30-day Cache-Control.
  async function pageHasKatexCss(html) {
    const cssPaths = [...html.matchAll(/href="(\/_next\/static\/css\/[^"]+\.css)"/g)].map((m) => m[1]);
    for (const cssPath of new Set(cssPaths)) {
      const css = (await read(cssPath)).body;
      if (css.includes("KaTeX_")) return true;
    }
    return false;
  }
  const home = await read("/");
  assert.equal(home.response.status, 200);
  assert.equal(await pageHasKatexCss(home.body), false, "homepage must not ship render-blocking KaTeX CSS");
  assert.equal(await pageHasKatexCss(article.body), true, "article pages using ContentBlocks must ship KaTeX CSS");
  assert.doesNotMatch(home.body, /href="\/questions"/, "homepage must link to canonical /questions/subjects instead of bare /questions");
  const icon3d = await fetch(`${base}/icons/3d/compass.png`, { method: "HEAD", signal: AbortSignal.timeout(15000) });
  assert.equal(icon3d.status, 200);
  assert.match(icon3d.headers.get("cache-control") ?? "", /max-age=2592000/);
  checks++;

  const productsPage = await read("/products");
  assert.equal(productsPage.response.status, 200);
  assert.match(productsPage.body, /"@type":"CollectionPage"/);
  assert.equal(await pageHasKatexCss(productsPage.body), false, "products page must not ship render-blocking KaTeX CSS");
  metadata(productsPage.body, "/products");

  for (const route of ["/articles?subject=cpu", "/guides?subject=cpu", "/subjects?subject=cpu", "/resources?kind=PDF", "/programs?degree=phd", "/results?year=1405", "/report-cards?page=2", "/search?q=cpu"]) {
    const page = await read(route);
    assert.equal(page.response.status, 200, route);
    metadata(page.body, route.split("?")[0], true);
  }
  // This fixture has no free questions. A public fallback must remain usable.
  assert.match(home.body, /href="\/daily"/);
  const daily = await read("/daily");
  assert.equal(daily.response.status, 200);
  metadata(daily.body, "/daily");
  assert.match(daily.body, /تست امروز فعلاً در دسترس نیست/);
  assert.match(daily.body, /href="\/questions\?sample=1"/);
  checks++;

  const bank = await read("/questions?subject=operating-systems");
  assert.equal(bank.response.status, 200);
  assert.match(bank.body, /subjectCode[^<]*operating-systems/);
  checks++;
  for (const route of ["/lessons/fixture-lesson", "/attempts/fixture-attempt", "/attempts/fixture-attempt/report", "/account/orders/fixture-order", "/account/library/fixture-resource", "/admin/import/fixture-job", "/admin/crm/leads/fixture-lead", "/instructor/students/fixture-student"]) {
    const page = await read(route);
    assert.equal(page.response.status, 200, `${route} client use(params) must render its anonymous shell`);
    assert.doesNotMatch(page.body, /Application error: a (?:client|server)-side exception/);
    checks++;
  }

  const index = await read("/sitemap.xml");
  assert.equal(index.response.status, 200);
  assert.match(index.body, /<sitemapindex/);
  const locations = [...index.body.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => new URL(match[1]).pathname);
  assert.equal(locations.length, 9, "the fixture has no published topics, while /report-cards and /sitemaps/videos.xml are always populated");
  assert.ok(!locations.includes("/sitemaps/topics.xml"));
  assert.ok(locations.includes("/sitemaps/report-cards.xml"));
  assert.ok(locations.includes("/sitemaps/videos.xml"));
  for (const route of locations) {
    const sitemap = await read(route);
    assert.equal(sitemap.response.status, 200, route);
    assert.match(sitemap.response.headers.get("content-type"), /application\/xml/);
    assert.match(sitemap.body, /<urlset/);
    assert.match(sitemap.body, /<loc>/, "advertised maps must contain at least one URL");
    checks++;
  }
  topics = [{ slug: "fixture-topic" }];
  reportCards = 1;
  const populatedIndex = await read("/sitemap.xml");
  assert.equal(populatedIndex.response.status, 200);
  assert.equal([...populatedIndex.body.matchAll(/<loc>/g)].length, 10, "new content must restore optional maps without a rebuild");
  assert.match(populatedIndex.body, /\/sitemaps\/topics.xml/);
  assert.match(populatedIndex.body, /\/sitemaps\/report-cards.xml/);
  topics = [];
  reportCards = 0;
  assert.equal([...(await read("/sitemap.xml")).body.matchAll(/<loc>/g)].length, 9);
  for (const source of ["topics", "availability"]) {
    topicsAvailable = source !== "topics";
    availabilityAvailable = source !== "availability";
    const unavailableIndex = await read("/sitemap.xml");
    assert.equal(unavailableIndex.response.status, 503, `${source} failures must not become a successful truncated index`);
    assert.equal(unavailableIndex.response.headers.get("retry-after"), "300");
    assert.equal(unavailableIndex.response.headers.get("cache-control"), "no-store");
    checks++;
  }
  topicsAvailable = true;
  availabilityAvailable = true;
  assert.equal((await read("/sitemap.xml")).response.status, 200);
  const crawlRules = await read("/robots.txt");
  assert.doesNotMatch(crawlRules.body, /Disallow: \/login(?:\s|$)/);
  assert.match(crawlRules.body, /Disallow: \/account/);
  const loginPage = await read("/login");
  assert.equal(loginPage.response.status, 200);
  assert.match(loginPage.body, /<meta name="robots" content="noindex, nofollow"/);
  checks++;
  const articleMap = await read("/sitemaps/articles.xml");
  assert.match(articleMap.body, /\/articles\/dependency-smoke/);
  articlesAvailable = false;
  const unavailableMap = await read("/sitemaps/articles.xml");
  assert.equal(unavailableMap.response.status, 503, "an unavailable API must not become a successful cached sitemap");
  assert.equal(unavailableMap.response.headers.get("cache-control"), "no-store");
  checks++;
  articlesAvailable = true;
  const recoveredMap = await read("/sitemaps/articles.xml");
  assert.equal(recoveredMap.response.status, 200);
  assert.match(recoveredMap.body, /\/articles\/dependency-smoke/);
  checks++;

  for (const route of ["/rss.xml", "/llms.txt"]) {
    const feed = await read(route);
    assert.equal(feed.response.status, 200, route);
    assert.match(feed.body, /dependency-smoke/);
    checks++;
  }
  const image = await fetch(`${base}/_next/image?url=%2Fbrand%2Fkonkurcom-logo.png&w=64&q=75`, { signal: AbortSignal.timeout(15000) });
  assert.equal(image.status, 200, "the patched native image optimizer must serve a normal local PNG");
  assert.match(image.headers.get("content-type"), /image\//);
  checks++;
  console.log(`Next 15 request props, SEO, cache freshness, sitemaps and image optimizer: ${checks} checks passed (isolated fixture; no database).`);
} catch (error) {
  console.error(serverLog.slice(-12000));
  throw error;
} finally {
  web.kill();
  fixture.closeAllConnections();
  await new Promise((resolve) => fixture.close(resolve));
}
