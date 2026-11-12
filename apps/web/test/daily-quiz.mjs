import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const source = await readFile(new URL("../src/lib/daily-quiz.ts", import.meta.url), "utf8");
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 } }).outputText;
const lib = await import(`data:text/javascript;base64,${Buffer.from(js).toString("base64")}`);

// The day is Tehran's, not UTC's: 21:00 UTC is already the next day there.
assert.equal(lib.tehranDay(new Date("2026-11-11T20:29:00Z")), "2026-11-11");
assert.equal(lib.tehranDay(new Date("2026-11-11T20:31:00Z")), "2026-11-12");
assert.equal(lib.dayNumber("1970-01-02"), 1);
assert.ok(Number.isNaN(lib.dayNumber("yesterday")));

// Only short, text-only questions with four options and a solution go on the home card.
const text = (value) => [{ type: "text", text: value }];
const question = (over = {}) => ({
  id: "q",
  passage: null,
  stemBlocks: text("صورت سؤال"),
  options: [1, 2, 3, 4].map((number) => ({ number, blocks: text("گزینه") })),
  assets: [],
  solutionBlocks: text("راه‌حل"),
  ...over,
});
assert.equal(lib.fitsDailyCard(question()), true);
assert.equal(lib.fitsDailyCard(question({ assets: [{ media_key: "figure" }] })), false);
assert.equal(lib.fitsDailyCard(question({ passage: { blocks: text("متن") } })), false);
assert.equal(lib.fitsDailyCard(question({ solutionBlocks: [] })), false);
assert.equal(lib.fitsDailyCard(question({ stemBlocks: [{ type: "table", rows: [] }] })), false);
assert.equal(lib.fitsDailyCard(question({ stemBlocks: text("ا".repeat(lib.DAILY_STEM_MAX + 1)) })), false);
assert.equal(lib.fitsDailyCard(question({ options: [1, 2, 3].map((number) => ({ number, blocks: text("گزینه") })) })), false);

// The same day gives the same quiz; the next day a different one; nothing repeats within a day.
const pools = ["a", "b", "c", "d", "e", "f", "g"].map((subject) => ({ subject, items: [1, 2, 3, 4].map((n) => `${subject}${n}`) }));
const today = lib.pickDaily(pools, 20769);
assert.equal(today.length, lib.DAILY_COUNT);
assert.deepEqual(lib.pickDaily(pools, 20769), today);
assert.notDeepEqual(lib.pickDaily(pools, 20770), today);
assert.equal(new Set(today.map((entry) => entry.item)).size, today.length);
assert.equal(new Set(today.map((entry) => entry.subject)).size, today.length, "five subjects on a day with seven to choose from");
// Over enough days every question of every subject gets its turn.
const seen = new Set();
for (let day = 0; day < 60; day += 1) for (const entry of lib.pickDaily(pools, day)) seen.add(entry.item);
assert.equal(seen.size, 28);
// Few questions: as many as there are, never a repeat, never a hang.
assert.deepEqual(lib.pickDaily([{ subject: "a", items: ["a1", "a2"] }, { subject: "b", items: [] }], 3).map((entry) => entry.item).sort(), ["a1", "a2"]);
assert.deepEqual(lib.pickDaily([], 3), []);
assert.deepEqual(lib.pickDaily(pools, Number.NaN), []);

// A run of days: finishing on consecutive days adds one, a missed day starts again.
let run = lib.finishToday(null, "2026-11-10");
assert.deepEqual(run, { last: "2026-11-10", count: 1 });
assert.deepEqual(lib.finishToday(run, "2026-11-10"), run, "twice in a day counts once");
run = lib.finishToday(run, "2026-11-11");
assert.equal(run.count, 2);
assert.equal(lib.currentStreak(run, "2026-11-12"), 2, "yesterday's run still stands today");
assert.equal(lib.currentStreak(run, "2026-11-13"), 0, "a missed day ends it");
assert.equal(lib.finishToday(run, "2026-11-14").count, 1);
assert.equal(lib.currentStreak(null, "2026-11-12"), 0);

console.log("Daily quiz tests passed: day in Tehran, which questions fit, the daily pick and the run of days.");
