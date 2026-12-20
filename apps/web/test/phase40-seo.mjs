import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const read = (rel) => readFileSync(path.join(here, rel), "utf8");

// 1. CiteDataBox supports per-page Zenodo DOI, Hugging Face mirror, Kaggle, and PyPI links.
const citeBoxSrc = read("../src/components/CiteDataBox.tsx");
for (const token of ["zenodoUrl", "zenodoDoi", "huggingFaceUrl", "kaggleUrl", "pypiUrl", "DOI: ${zenodoDoi}"]) {
  assert.ok(citeBoxSrc.includes(token), `CiteDataBox.tsx must support ${token}`);
}

// 2. Organization sameAs carries all 4 new CERN Zenodo DOIs, 2 new Hugging Face datasets, and 3 new GitHub repos.
const layoutSrc = read("../src/app/layout.tsx");
for (const uri of [
  "https://zenodo.org/records/25452041",
  "https://zenodo.org/records/25452641",
  "https://zenodo.org/records/25452643",
  "https://zenodo.org/records/25452645",
  "https://huggingface.co/datasets/error1997/iran-cs-admissions-1405-capacities",
  "https://huggingface.co/datasets/error1997/konkur-computer-english-vocab-120",
  "https://www.kaggle.com/datasets/muhammadrostami/iran-cs-1405-capacities-685-and-rank-medians",
  "https://www.kaggle.com/datasets/muhammadrostami/iran-cs-konkur-english-vocab-120-words-and-anki",
  "https://github.com/Mrostami97/iran-cs-admissions-1405-open-data",
  "https://github.com/Mrostami97/konkur-computer-english-vocab-1406",
  "https://github.com/Mrostami97/iran-cs-phd-1406-calculator",
]) {
  assert.ok(layoutSrc.includes(uri), `layout.tsx EducationalOrganization.sameAs must include ${uri}`);
}

// 3. Flagship data/tool hubs wire their exact CERN Zenodo DOI + open-data mirrors into CiteDataBox & Dataset JSON-LD.
const pageChecks = [
  {
    name: "/programs",
    rel: "../src/app/programs/page.tsx",
    tokens: [
      "<CiteDataBox",
      "https://doi.org/10.5281/zenodo.25452641",
      "https://zenodo.org/records/25452641",
      "https://huggingface.co/datasets/error1997/iran-cs-admissions-1405-capacities",
      "https://www.kaggle.com/datasets/muhammadrostami/iran-cs-1405-capacities-685-and-rank-medians",
      "https://github.com/Mrostami97/iran-cs-admissions-1405-open-data",
    ],
  },
  {
    name: "/report-cards",
    rel: "../src/app/report-cards/page.tsx",
    tokens: [
      "<CiteDataBox",
      "https://doi.org/10.5281/zenodo.25452641",
      "https://zenodo.org/records/25452641",
      "https://huggingface.co/datasets/error1997/iran-cs-admissions-1405-capacities",
    ],
  },
  {
    name: "/english-vocab",
    rel: "../src/app/english-vocab/page.tsx",
    tokens: [
      "<CiteDataBox",
      "https://doi.org/10.5281/zenodo.25452643",
      "https://zenodo.org/records/25452643",
      "https://huggingface.co/datasets/error1997/konkur-computer-english-vocab-120",
      "https://www.kaggle.com/datasets/muhammadrostami/iran-cs-konkur-english-vocab-120-words-and-anki",
      "https://github.com/Mrostami97/konkur-computer-english-vocab-1406",
    ],
  },
  {
    name: "/phd",
    rel: "../src/app/phd/page.tsx",
    tokens: [
      "<CiteDataBox",
      "https://doi.org/10.5281/zenodo.25452645",
      "https://zenodo.org/records/25452645",
      "https://github.com/Mrostami97/iran-cs-phd-1406-calculator",
      "https://pypi.org/project/konkur-computer-rank-1406/",
    ],
  },
  {
    name: "/rank-calculator/master-computer-engineering",
    rel: "../src/app/rank-calculator/master-computer-engineering/page.tsx",
    tokens: [
      "<CiteDataBox",
      "https://zenodo.org/records/25452041",
      "https://huggingface.co/spaces/error1997/konkur-computer-1406-calculator",
      "https://pypi.org/project/konkur-computer-rank-1406/",
    ],
  },
];

for (const check of pageChecks) {
  const src = read(check.rel);
  for (const token of check.tokens) {
    assert.ok(src.includes(token), `${check.name} must include ${token}`);
  }
}

console.log("Phase 40 E-E-A-T citation tests passed: 4 new Zenodo DOIs, 2 new Hugging Face datasets, and PyPI v1.2.1 wired across /programs, /report-cards, /english-vocab, /phd, /rank-calculator, and layout.tsx.");
