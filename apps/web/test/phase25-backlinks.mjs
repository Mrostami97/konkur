import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const layoutSrc = readFileSync(new URL("../src/app/layout.tsx", import.meta.url), "utf8");
const citeBoxSrc = readFileSync(new URL("../src/components/CiteDataBox.tsx", import.meta.url), "utf8");
const budgetSrc = readFileSync(new URL("../src/app/budget/page.tsx", import.meta.url), "utf8");
const rankCalcSrc = readFileSync(new URL("../src/app/rank-calculator/master-computer-engineering/page.tsx", import.meta.url), "utf8");
const bookletsSrc = readFileSync(new URL("../src/app/guides/booklets-and-answer-keys/[[...selection]]/page.tsx", import.meta.url), "utf8");

// 1. Organization sameAs carries verified GitHub brand & dataset entities alongside Telegram.
for (const uri of [
  "https://t.me/kunkurcomputer",
  "https://github.com/Mrostami97",
  "https://github.com/Mrostami97/konkur-computer-1406",
  "https://mrostami97.github.io/konkur-computer-1406/",
]) {
  assert.ok(layoutSrc.includes(uri), `layout.tsx EducationalOrganization.sameAs must include ${uri}`);
}

// 2. CiteDataBox provides 1-click URL, Markdown, and HTML copy plus CC BY 4.0 attribution.
assert.ok(citeBoxSrc.includes("navigator.clipboard.writeText"), "CiteDataBox must copy citations cleanly");
assert.ok(citeBoxSrc.includes("کپی کد HTML") && citeBoxSrc.includes("کپی لینک Markdown"), "CiteDataBox must offer HTML & Markdown snippets");
assert.ok(citeBoxSrc.includes("/source-policy"), "CiteDataBox must link to /source-policy");

// 3. Flagship data/tool pages mount CiteDataBox.
for (const [name, src] of [
  ["/budget", budgetSrc],
  ["/rank-calculator/master-computer-engineering", rankCalcSrc],
  ["/guides/booklets-and-answer-keys", bookletsSrc],
]) {
  assert.ok(src.includes("<CiteDataBox"), `${name} must mount CiteDataBox for natural backlink citation`);
}

console.log("Phase 25 backlink & brand-entity tests passed: sameAs GitHub properties and CiteDataBox across 3 flagship data pages verified.");
