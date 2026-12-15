import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const layoutSrc = readFileSync(new URL("../src/app/layout.tsx", import.meta.url), "utf8");
const citeBoxSrc = readFileSync(new URL("../src/components/CiteDataBox.tsx", import.meta.url), "utf8");
const budgetSrc = readFileSync(new URL("../src/app/budget/page.tsx", import.meta.url), "utf8");
const rankCalcSrc = readFileSync(new URL("../src/app/rank-calculator/master-computer-engineering/page.tsx", import.meta.url), "utf8");
const bookletsSrc = readFileSync(new URL("../src/app/guides/booklets-and-answer-keys/[[...selection]]/page.tsx", import.meta.url), "utf8");

// 1. Organization sameAs carries verified brand, dataset, and academic entities alongside Telegram.
for (const uri of [
  "https://t.me/kunkurcomputer",
  "https://www.linkedin.com/company/kunkurcomputer/",
  "https://github.com/Mrostami97",
  "https://github.com/Mrostami97/konkur-computer-1406",
  "https://mrostami97.github.io/konkur-computer-1406/",
  "https://zenodo.org/records/25152419",
  "https://www.kaggle.com/datasets/muhammadrostami/iran-computer-engineering-exam-konkur-1386-1405",
  "https://huggingface.co/datasets/error1997/konkur-computer-1406-budget",
  "https://huggingface.co/spaces/error1997/konkur-computer-1406-calculator",
  "https://dev.to/mrostami97",
  "https://hashnode.com/@mrostami97",
  "https://kunkurcomputer.hashnode.dev/",
  "https://konkur-computer-1406.readthedocs.io/en/latest/",
  "https://www.npmjs.com/package/konkur-computer-rank-1406",
  "https://pypi.org/project/konkur-computer-rank-1406/",
  "https://observablehq.com/@mrostami97",
  "https://hackmd.io/@mrostami97/konkur-computer-1406",
  "https://www.youtube.com/@kunkurcomputer",
  "https://www.aparat.com/kunkurcomputer",
  "https://virgool.ir/@stackexchangn1997",
]) {
  assert.ok(layoutSrc.includes(uri), `layout.tsx EducationalOrganization.sameAs must include ${uri}`);
}

// 2. CiteDataBox provides 1-click URL, Markdown, and HTML copy plus CC BY 4.0 & DOI attribution.
assert.ok(citeBoxSrc.includes("navigator.clipboard.writeText"), "CiteDataBox must copy citations cleanly");
assert.ok(citeBoxSrc.includes("کپی کد HTML") && citeBoxSrc.includes("کپی لینک Markdown"), "CiteDataBox must offer HTML & Markdown snippets");
assert.ok(citeBoxSrc.includes("/source-policy"), "CiteDataBox must link to /source-policy");
assert.ok(citeBoxSrc.includes("https://zenodo.org/records/25152419"), "CiteDataBox must link to Zenodo DOI record");

// 3. Flagship data/tool pages mount CiteDataBox.
for (const [name, src] of [
  ["/budget", budgetSrc],
  ["/rank-calculator/master-computer-engineering", rankCalcSrc],
  ["/guides/booklets-and-answer-keys", bookletsSrc],
]) {
  assert.ok(src.includes("<CiteDataBox"), `${name} must mount CiteDataBox for natural backlink citation`);
}

console.log("Phase 25 backlink & brand-entity tests passed: sameAs GitHub properties and CiteDataBox across 3 flagship data pages verified.");
