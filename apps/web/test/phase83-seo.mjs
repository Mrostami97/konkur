import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. /products rich Course/Product + Offer JSON-LD and Free-First evidence strip.
const productsSrc = read("../src/app/products/page.tsx");
assert.ok(productsSrc.includes('schemaType: "Course"'), "/products must classify video courses as Course in ItemList");
assert.ok(productsSrc.includes('schemaType: "Product"'), "/products must classify handouts/banks as Product in ItemList");
assert.ok(productsSrc.includes('"@type": "Offer"'), "/products must emit Offer JSON-LD with real priceCurrency IRR");
assert.ok(productsSrc.includes('priceCurrency: "IRR"'), "/products Offer must specify IRR currency");
assert.ok(productsSrc.includes("/evidence#bahmani-michigan-tech"), "/products must surface Ms. Bahmani PhD social proof");
assert.ok(
  productsSrc.includes("/guides/master-computer-free-courses-and-self-study-1406"),
  "/products must link to Free-First self-study guide",
);

// 2. Flagship hub contextual cross-linking mesh to Phases 80-82 guides.
assert.ok(
  read("../src/app/apply/page.tsx").includes("/guides/master-computer-universities-apply-and-phd-abroad-ranking"),
  "/apply must link to 1,136-data apply university ranking guide",
);

const programsSrc = read("../src/app/programs/page.tsx");
assert.ok(
  programsSrc.includes("/guides/master-computer-tuition-fees-1406-night-pardis-azad"),
  "/programs must link to 1406 tuition fees guide",
);
assert.ok(
  programsSrc.includes("/guides/master-computer-1406-results-timeline-and-selection-dates"),
  "/programs must link to 1406 results & green scorecard timeline guide",
);

const freeVideosSrc = read("../src/app/free-videos/page.tsx");
assert.ok(freeVideosSrc.includes("/evidence#bahmani-michigan-tech"), "/free-videos must link to Michigan Tech seminar evidence");
assert.ok(
  freeVideosSrc.includes("/guides/master-computer-free-courses-and-self-study-1406"),
  "/free-videos must link to free self-study roadmap guide",
);
assert.ok(
  freeVideosSrc.includes("/guides/master-computer-1406-study-mistakes-and-percentage-recovery"),
  "/free-videos must link to 10 mistakes recovery guide",
);

const reportCardsSrc = read("../src/app/report-cards/page.tsx");
for (const slug of [
  "master-computer-1406-results-timeline-and-selection-dates",
  "master-computer-tuition-fees-1406-night-pardis-azad",
  "master-computer-universities-apply-and-phd-abroad-ranking",
]) {
  assert.ok(reportCardsSrc.includes(`/guides/${slug}`), `/report-cards must link to /guides/${slug}`);
}

const budgetSrc = read("../src/app/budget/page.tsx");
for (const slug of [
  "operating-systems-process-threads-and-synchronization-1406",
  "data-structures-graphs-bfs-dfs-topological-scc-1406",
  "computer-architecture-memory-hierarchy-and-virtual-memory-1406",
  "digital-logic-combinational-mux-decoder-adders-1406",
  "automata-turing-machines-decidability-and-rice-theorem-1406",
  "artificial-intelligence-heuristics-alpha-beta-and-bayesian-1406",
  "discrete-math-graph-theory-combinatorics-and-recurrences-1406",
  "linear-algebra-orthogonality-svd-and-determinants-1406",
  "programming-fundamentals-c-memory-structs-and-recursion-1406",
  "master-computer-1406-study-mistakes-and-percentage-recovery",
  "master-computer-registration-card-and-exam-centers-1406",
]) {
  assert.ok(budgetSrc.includes(`/guides/${slug}`), `/budget must link to /guides/${slug}`);
}

const topicsSrc = read("../src/app/topics/page.tsx");
assert.ok(
  topicsSrc.includes("/guides/master-computer-1406-study-mistakes-and-percentage-recovery"),
  "/topics must link to study mistakes recovery guide",
);
assert.ok(
  topicsSrc.includes("/guides/master-computer-free-courses-and-self-study-1406"),
  "/topics must link to free self-study guide",
);

console.log(
  "Phase 83 Commercial Offer/Course/Product Schema & 7-Hub Contextual Cross-Link Mesh tests passed.",
);
