import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const catalog = JSON.parse(readFileSync(new URL("../src/content/exam-booklet-files.json", import.meta.url), "utf8"));

function loadTs(path, imports = {}) {
  const source = readFileSync(new URL(path, import.meta.url), "utf8");
  const { outputText } = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, resolveJsonModule: true, esModuleInterop: true },
  });
  const module = { exports: {} };
  const require = (name) => {
    assert.ok(Object.hasOwn(imports, name), `Unexpected dependency: ${name}`);
    return imports[name];
  };
  vm.runInNewContext(`(function (exports, module, require) { ${outputText}\n})(module.exports, module, require);`, {
    module, require,
  });
  return module.exports;
}

const archive = loadTs("../src/content/exam-booklet-archive.ts", {
  "./exam-booklet-files.json": catalog,
});
const routes = loadTs("../src/lib/booklet-archive-routes.ts", {
  "../content/exam-booklet-archive": archive,
});

// 1. Years start at 1405 and go down to 1384
assert.equal(routes.DEFAULT_BOOKLET_YEAR, 1405);
assert.equal(archive.bookletYears[0], 1405);
assert.equal(archive.bookletYears[archive.bookletYears.length - 1], 1384);
assert.equal(archive.bookletYears.length, 22);

// 2. Every 1405 collection has hosted booklet + key files
for (const slug of ["computer-engineering", "information-technology", "computer-science"]) {
  const entry = archive.getBookletEntry(1405, slug);
  assert.ok(entry, `1405 ${slug} must exist`);
  assert.ok(entry.hostedFiles.some((f) => f.role === "booklet"), `1405 ${slug} must have booklet`);
  assert.ok(entry.hostedFiles.some((f) => f.role.startsWith("key")), `1405 ${slug} must have key`);
}
const phd1405 = archive.getBookletEntry(1405, "phd");
assert.ok(phd1405 && phd1405.tracks.length === 4, "1405 PhD must have 4 tracks (CE, IT, CS, English)");
for (const trk of phd1405.tracks) {
  assert.ok(trk.hostedFiles.length >= 2, `1405 PhD ${trk.slug} must have booklet + key`);
}

// 3. Example URL from owner: /guides/booklets-and-answer-keys/1401/phd/software
const phd1401Software = routes.getBookletArchiveSelection(["1401", "phd", "software"]);
assert.ok(phd1401Software?.track, "1401/phd/software must resolve");
assert.ok(phd1401Software.track.hostedFiles.some((f) => f.role === "booklet"));
assert.ok(phd1401Software.track.hostedFiles.some((f) => f.role === "key-final"));

// 4. Shared master's booklet tracks must NOT create duplicate URLs
assert.equal(routes.getBookletArchiveSelection(["1405", "computer-engineering", "artificial-intelligence"]), null);
assert.equal(routes.getBookletArchiveSelection(["1404", "computer-engineering", "software"]), null);

// 5. All hosted file slugs are unique and match booklet-* pattern
const allSlugs = new Set();
for (const [col, years] of Object.entries(catalog.collections)) {
  for (const [yr, data] of Object.entries(years)) {
    for (const file of [...data.files, ...data.tracks.flatMap((t) => t.files)]) {
      assert.match(file.slug, /^booklet-\d{4}-[a-z0-9-]+$/, `valid slug format: ${file.slug}`);
      assert.ok(!allSlugs.has(file.slug), `unique slug: ${file.slug}`);
      assert.ok(file.pages >= 1, `pages >= 1 for ${file.slug}`);
      assert.ok(file.sizeBytes > 1000, `sizeBytes > 1000 for ${file.slug}`);
      allSlugs.add(file.slug);
    }
  }
}
assert.equal(allSlugs.size, catalog.totalFiles);

// 6. Resource filtering keeps exam booklets separate from study handouts & resource sitemap
assert.equal(routes.isBookletArchiveResource({ slug: "booklet-1405-computer-engineering-questions", kind: "QUESTION_BOOKLET" }), true);
assert.equal(routes.isBookletArchiveResource({ slug: "booklet-1401-phd-software-key-final", kind: "ANSWER_KEY" }), true);
assert.equal(routes.isBookletArchiveResource({ slug: "booklet-1384-computer-engineering-corrections", kind: "CORRECTION" }), true);
assert.equal(routes.isBookletArchiveResource({ slug: "data-structures-handout", kind: "NOTE" }), false);

console.log(`Booklet archive tests passed: ${allSlugs.size} hosted PDFs across ${archive.bookletYears.length} years (1405..1384), ${routes.bookletArchiveSubpages().length} archive routes verified.`);

// Hosted booklet resource pages are noindex, so llms.txt must not list them.
const llmsSource = readFileSync(new URL("../src/app/llms.txt/route.ts", import.meta.url), "utf8");
assert.match(llmsSource, /resourceResult\.items\.filter\(\(item\) => !isBookletArchiveResource\(item\)\)/, "llms.txt must omit noindex booklet resources");
assert.equal(routes.isBookletArchiveResource({ slug: "booklet-1403-computer-engineering-questions", kind: "QUESTION_BOOKLET" }), true);
assert.equal(routes.isBookletArchiveResource({ slug: "dsa-handout", kind: "HANDOUT" }), false);
