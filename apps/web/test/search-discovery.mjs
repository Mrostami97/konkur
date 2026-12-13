import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

function load(name) {
  const src = readFileSync(new URL(`../src/lib/${name}.ts`, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  const result = {};
  vm.runInNewContext(outputText, { exports: result });
  return result;
}

const { readingSeries } = load("reading-series");
const articles = (...slugs) => slugs.map((slug) => ({ slug, contentType: "ARTICLE" }));
const slug = "master-computer-admitted-ranks-full-table";
const catalog = articles(slug, "master-computer-rank-100-report-card", "master-computer-rank-10-report-card");
const ranks = readingSeries(slug, [...catalog, ...catalog, { slug: "master-computer-rank-20-report-card", contentType: "GUIDE" }]);
assert.equal(ranks.links.length, 3);
assert.equal(ranks.links[0].label, "رتبهٔ ۱۰");
assert.equal(ranks.links.filter((link) => link.current).length, 1);
assert.equal(readingSeries(slug, articles(slug)), null);
assert.equal(readingSeries("other", catalog), null);

const solution = "konkur-1405-english-solutions";
const annual = "konkur-1405-computer-engineering-solutions";
const previous = "konkur-1404-english-solutions";
const library = articles(solution, annual, previous, "exam-1405-analysis", "konkur-1405-automata-solutions");
const years = readingSeries(annual, library);
assert.equal(years.links.length, 4);
assert.ok(years.links.some((item) => item.href === "/articles/" + solution));
assert.ok(!years.links.some((item) => item.href === "/articles/" + previous));
assert.equal(readingSeries(solution, library).links[0].href, "/articles/" + previous);
assert.equal(readingSeries(solution, []), null);

const { REGISTRATION_NOTICE, needsScheduleNotice, oldCalendarBlock } = load("registration-notice");
const original = { slug: "registration-calendar-1406", quickAnswer: "۱۶ تا ۲۲ آذر ۱۴۰۵", contentBlocks: [] };
assert.ok(needsScheduleNotice(original));
assert.equal(needsScheduleNotice({ ...original, slug: "unrelated" }), false);
assert.equal(needsScheduleNotice({ ...original, quickAnswer: REGISTRATION_NOTICE.period }), false);
assert.equal(needsScheduleNotice({ ...original, contentBlocks: [{ type: "text", text: REGISTRATION_NOTICE.period }] }), false);
assert.ok(needsScheduleNotice({ ...original, contentBlocks: [{ type: "text", text: "۲۶ دی" }] }));
assert.ok(oldCalendarBlock({ type: "text", text: "۳ تا ۹ آبان ۱۴۰۵" }));
assert.ok(oldCalendarBlock({ type: "table", rows: [[original.quickAnswer]] }));
assert.ok(oldCalendarBlock({ type: "image", media_key: "chart-registration-calendar-1406" }));
assert.equal(oldCalendarBlock({ type: "text", text: "چک‌لیست" }), false);
assert.match(REGISTRATION_NOTICE.source, /sanjesh\.org\/.*\/14016\//);
assert.ok(REGISTRATION_NOTICE.description.includes(REGISTRATION_NOTICE.period));

const { tracks } = JSON.parse(readFileSync(new URL("../src/content/budget-data.json", import.meta.url), "utf8"));
for (const track of Object.values(tracks)) {
  for (const subject of track.subjects) {
    assert.equal(subject.total, subject.counts.reduce((sum, n) => sum + n, 0), subject.name);
  }
}
const { bankBreakdown } = load("bank-breakdown");
const input = (...counts) => counts.map((count, i) => ({ slug: String(i), title: String(i), count }));
const bank = bankBreakdown(input(687, 168, 127, 245, 640, 167, 1996, 683, 312, 432, 716, 131, 242));
assert.equal(bank.total, 6546);
assert.equal(bank.slices.filter(({ slug }) => slug).length, 8);
assert.equal(bank.slices.length, 9);
assert.equal(bank.slices[0].count, 1996);
assert.equal(bank.slices.at(-1).count, 835);
assert.equal(bankBreakdown(input(0)).slices.length, 0);
for (const { total, slices } of [bank, bankBreakdown(input(1, 90, 9)), bankBreakdown(input(100)), bankBreakdown(input(3, 4, 5))]) {
  assert.ok(slices.every((slice) => slice.share >= .035 && slice.start < 1));
  assert.equal(slices.reduce((sum, slice) => sum + slice.count, 0), total);
  assert.ok(Math.abs(slices.reduce((sum, slice) => sum + slice.share, 0) - 1) < 1e-9);
}
console.log("Reading series, registration schedule, bank shares and historical subject totals passed.");
