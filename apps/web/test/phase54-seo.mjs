import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. Verify 4 new P0 student-hub pages: SEO bounds, schemas, isolated CSS prefixes, zero banned wording.
const pages = [
  {
    route: "/students",
    page: read("../src/app/students/page.tsx"),
    css: read("../src/app/students/students.css"),
    prefix: ".sth-",
    schemas: ['"@type": "CollectionPage"', '"@type": "ItemList"', '"@type": "BreadcrumbList"', "faqSchemaFromPairs", "CiteDataBox"],
  },
  {
    route: "/curriculum",
    page: read("../src/app/curriculum/page.tsx"),
    client: read("../src/app/curriculum/CurriculumPlannerClient.tsx"),
    css: read("../src/app/curriculum/curriculum.css"),
    prefix: ".cur-",
    schemas: ['"@type": "WebApplication"', '"@type": "HowTo"', '"@type": "BreadcrumbList"', "faqSchemaFromPairs", "CiteDataBox"],
  },
  {
    route: "/term-gpa",
    page: read("../src/app/term-gpa/page.tsx"),
    client: read("../src/app/term-gpa/TermGpaClient.tsx"),
    css: read("../src/app/term-gpa/term-gpa.css"),
    prefix: ".tgp-",
    schemas: ['"@type": "WebApplication"', '"@type": "HowTo"', '"@type": "BreadcrumbList"', "faqSchemaFromPairs", "CiteDataBox"],
  },
  {
    route: "/gpa-convert",
    page: read("../src/app/gpa-convert/page.tsx"),
    client: read("../src/app/gpa-convert/GpaConvertClient.tsx"),
    css: read("../src/app/gpa-convert/gpa-convert.css"),
    prefix: ".gcv-",
    schemas: ['"@type": "WebApplication"', '"@type": "HowTo"', '"@type": "BreadcrumbList"', "faqSchemaFromPairs", "CiteDataBox"],
  },
];

for (const item of pages) {
  const title = item.page.match(/const TITLE = "([^"]+)"/)?.[1] ?? "";
  const desc = item.page.match(/const DESCRIPTION =\s*\n?\s*"([^"]+)"/)?.[1] ?? "";
  assert.ok(title.length > 15 && title.length <= 60, `${item.route} TITLE invalid (${title.length}): ${title}`);
  assert.ok(desc.length >= 120 && desc.length <= 158, `${item.route} DESCRIPTION out of 120..158 (${desc.length}): ${desc}`);
  assert.ok(item.css.includes(item.prefix), `${item.route} CSS must use isolated ${item.prefix} classes`);
  assert.ok(!item.css.includes(".sp-") && !item.css.includes(".sjp-"), `${item.route} CSS must not collide with study/subject planner classes`);
  for (const token of item.schemas) {
    assert.ok(item.page.includes(token), `${item.route}/page.tsx missing ${token}`);
  }
  assert.ok(!item.page.includes("دام تستی"), `${item.route} page must never contain prohibited wording`);
  if (item.client) {
    assert.ok(!item.client.includes("دام تستی"), `${item.route} client must never contain prohibited wording`);
  }
}

// 2. Verify all 6 Iranian BS curriculum tracks exist and have valid internal prerequisite references + exact credit sums + acyclic DAG.
const curData = read("../src/content/cs-curricula.ts");
for (const trackId of ["ce-msrt-1403", "ce-sharif", "ce-aut", "ce-azad", "cs-bs", "it-bs"]) {
  assert.ok(curData.includes(`id: "${trackId}"`), `cs-curricula.ts missing track ${trackId}`);
}
assert.ok(!curData.includes("دام تستی"), "cs-curricula.ts must never contain prohibited wording");

const { outputText: curJs } = ts.transpileModule(curData, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
const curMod = { exports: {} };
vm.runInNewContext(`(function(exports, module){ ${curJs} })(module.exports, module);`, { module: curMod });
const curricula = curMod.exports.CS_CURRICULA;
assert.equal(curricula.length, 6, "Expected 6 BS curricula tracks");

const editorialSrc = read("../src/content/editorial.ts");
for (const track of curricula) {
  const ids = new Set(track.courses.map((c) => c.id));
  assert.equal(ids.size, track.courses.length, `${track.id} has duplicate course ids`);
  const sumCredits = track.courses.reduce((s, c) => s + c.credits, 0);
  assert.equal(sumCredits, track.officialCredits, `${track.id} credits sum (${sumCredits}) != officialCredits (${track.officialCredits})`);
  const byId = new Map(track.courses.map((c) => [c.id, c]));
  for (const c of track.courses) {
    for (const pre of c.prereqs) {
      assert.ok(ids.has(pre), `${track.id}: course ${c.id} references unknown prereq ${pre}`);
    }
    for (const co of c.coreqs ?? []) {
      assert.ok(ids.has(co), `${track.id}: course ${c.id} references unknown coreq ${co}`);
    }
    if (c.konkurSubjectSlug) {
      assert.ok(editorialSrc.includes(`slug: "${c.konkurSubjectSlug}"`), `${track.id}: unknown konkurSubjectSlug ${c.konkurSubjectSlug}`);
    }
  }
  // Cycle detection DFS
  const state = new Map();
  const dfs = (id) => {
    const st = state.get(id) ?? 0;
    if (st === 1) assert.fail(`${track.id}: cycle detected at ${id}`);
    if (st === 2) return;
    state.set(id, 1);
    for (const pre of byId.get(id).prereqs) dfs(pre);
    state.set(id, 2);
  };
  for (const c of track.courses) dfs(c.id);
}

// 3. Verify 4 Phase 54 P0 student guides: unique slugs, SEO bounds, tables, FAQs, upward / links, zero banned wording.
const gSrc = read("../src/content/phase54-student-hub.ts");
assert.ok(!gSrc.includes("دام تستی"), "phase54-student-hub.ts must never contain prohibited wording");

const slugs = [...gSrc.matchAll(/slug:\s*"([^"]+)"/g)].map((m) => m[1]);
const seoTitles = [...gSrc.matchAll(/seoTitle:\s*"([^"]+)"/g)].map((m) => m[1]);
const descs = [...gSrc.matchAll(/description:\s*\n?\s*"([^"]+)"/g)].map((m) => m[1]);
const tables = (gSrc.match(/table:\s*\{/g) || []).length;
const faqs = (gSrc.match(/question:\s*"/g) || []).length;

assert.equal(slugs.length, 4, `Expected 4 Phase 54 guides, got ${slugs.length}`);
assert.equal(new Set(slugs).size, 4, "Phase 54 guide slugs must be unique");
assert.equal(seoTitles.length, 4);
assert.equal(descs.length, 4);
assert.ok(tables >= 4, `Expected >= 4 tables (got ${tables})`);
assert.ok(faqs >= 20, `Expected >= 20 FAQs (got ${faqs})`);

for (let i = 0; i < slugs.length; i += 1) {
  assert.ok(seoTitles[i].length <= 60, `Phase 54 ${slugs[i]} seoTitle > 60 (${seoTitles[i].length}): ${seoTitles[i]}`);
  assert.ok(descs[i].length >= 120 && descs[i].length <= 158, `Phase 54 ${slugs[i]} desc out of 120..158 (${descs[i].length})`);
}

const rootLinks = (gSrc.match(/href:\s*"\/"/g) || []).length;
assert.ok(rootLinks >= 4, `Every Phase 54 guide must funnel upward to / (got ${rootLinks})`);

// 4. Verify full site-wide discovery wiring (sitemaps, robots, llms.txt, nav, header, guides, share images).
for (const route of ["/students", "/curriculum", "/term-gpa", "/gpa-convert"]) {
  for (const rel of [
    "../src/app/sitemaps/pages.xml/route.ts",
    "../src/app/robots.ts",
    "../src/app/llms.txt/route.ts",
    "../src/lib/site-nav.ts",
    "../src/app/page.tsx",
  ]) {
    assert.ok(read(rel).includes(route), `${rel} missing ${route}`);
  }
  assert.ok(read("../src/lib/public-sitemaps.ts").includes(`map.set("${route}"`), `public-sitemaps.ts missing lastmod for ${route}`);
}

const shareSrc = read("../src/lib/subject-share-image.ts");
for (const slug of slugs) {
  assert.ok(shareSrc.includes(`"${slug}"`), `subject-share-image.ts missing bespoke mapping for ${slug}`);
}

for (const rel of [
  "../src/app/guides/[slug]/page.tsx",
  "../src/app/guides/page.tsx",
  "../src/lib/public-sitemaps.ts",
  "../src/app/llms.txt/route.ts",
  "../src/app/page.tsx",
]) {
  assert.ok(read(rel).includes("phase54Guides"), `${rel} must wire phase54Guides`);
}

// 5. Protect Homepage / head-keyword focus on «کنکور ارشد کامپیوتر».
const homeSrc = read("../src/app/page.tsx");
const homeTitle = homeSrc.match(/const HOME_PAGE_TITLE = "([^"]+)"/)?.[1] ?? "";
assert.ok(homeTitle.startsWith("کنکور ارشد کامپیوتر ۱۴۰۶"), `Homepage title must stay anchored on head query: ${homeTitle}`);

console.log("Phase 54 SEO tests passed: /students hub + /curriculum (6 BS tracks & prereq graph) + /term-gpa + /gpa-convert (WES/Bavarian) + 4 P0 student guides (4 tables, 20 FAQs), full site-wide wiring & homepage focus verified.");
