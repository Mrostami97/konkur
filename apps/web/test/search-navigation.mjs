import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("../src/lib/site-nav.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const nav = {};
vm.runInNewContext(outputText, { exports: nav });
const { foldSearch, scoreSearch, searchDestinations } = nav;
const bestHref = (query) => searchDestinations
  .map(({ href, title, keywords }) => ({ href, score: scoreSearch(title, keywords, query) }))
  .filter(({ score }) => score > 0)
  .sort((a, b) => b.score - a.score)[0]?.href;

assert.equal(foldSearch("  كَنْکورِ  ١٤۰۶ "), "کنکور 1406");
assert.equal(foldSearch("درس‌نامه"), "درس نامه");
assert.equal(scoreSearch("آمار و احتمال", "", "امار و احتمال"), 1200);
assert.equal(scoreSearch("داده‌ساختار", "", "داده ساختار"), scoreSearch("داده‌ساختار", "", "دادهساختار"));
assert.equal(scoreSearch("داده‌ساختار", "گراف", "گراف رتبه"), 0);
assert.equal(scoreSearch("درس", "", "‌"), 0);
assert.equal(bestHref("تخمين رتبه 1406"), "/rank-calculator/master-computer-engineering");
assert.equal(bestHref("تخمین‌رتبه"), "/rank-calculator/master-computer-engineering");
assert.equal(bestHref("بانک سوال"), "/questions/subjects");
assert.equal(bestHref("درسنامه"), "/lesson-notes");
assert.equal(bestHref("ویدئو رایگان"), "/free-videos");
assert.equal(bestHref("تست امروز"), "/daily");
assert.equal(bestHref("تمرین روزانه"), "/daily");
assert.equal(bestHref("ضرایب مهندسی کامپیوتر ١٤٠٦"), "/guides/master-computer-engineering-1406");
assert.equal(bestHref("qqxyz"), undefined);
assert.equal(new Set(searchDestinations.map(({ href }) => href)).size, searchDestinations.length);
const subjects = [{ title: "سیستم‌های عامل", slug: "operating-systems" }];
assert.equal(nav.menuMatches(subjects, "سيستم عامل")[0].href, "/subjects/operating-systems");
assert.equal(nav.menuMatches([], "ذخیره شده")[0].href, "/articles#reading-list");
assert.equal(nav.menuMatches([], " ")[0].href, "/lesson-notes");
assert.equal(nav.menuMatches([], "xyzq").length, 0);
assert.equal(nav.menuMatches([], "درسنامه").filter(item => item.href === "/lesson-notes").length, 1);
assert.equal(nav.menuMatches([], "کنکور").length, 6);
assert.ok(nav.MEGA_MENUS.every(menu => menu.columns.every(col => col.links.every(link => link.glyph))));
console.log("Search normalization, matching and public navigation tests passed.");
