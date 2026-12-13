import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

function read(file) {
  return readFileSync(new URL("../src/" + file, import.meta.url), "utf8");
}

function load(file, imports = {}) {
  const result = {};
  const { outputText } = ts.transpileModule(read(file), {
    fileName: file, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  });
  vm.runInNewContext(outputText, {
    exports: result,
    require: (id) => {
      assert.ok(Object.hasOwn(imports, id), "Unexpected import " + id);
      return imports[id];
    },
  });
  return result;
}

const catalog = load("app/courses/catalog.ts");
const visual = load("app/courses/course-visual.ts", {
  "../../components/OwnerByline": {},
  "../../components/SubjectIcon": { SUBJECT_GLYPH: { automata: "dfa", "data-structures-algorithms": "tree", algorithms: "branch" } },
  "../../content/editorial": { subjects: [] },
  "../../lib/seo": {},
});
const helpers = load("app/courses/discovery.ts", {
  "./catalog": catalog, "./course-visual": visual, "../../lib/format": load("lib/format.ts"),
});

const a = { slug: "theory-of-automata-and-computation", title: "نظریه زبان‌ها و ماشین‌ها: درس‌نامهٔ کنکور ارشد و دکتری", previewCount: 4 };
const b = { slug: "data-structures-algorithms", title: "ساختمان داده و الگوریتم: درس‌نامهٔ کنکور ارشد و دکتری", previewCount: 3 };
const at = { slug: a.slug + "-test", title: "حل تست " + a.title, previewCount: 1 };
const bt = { slug: b.slug + "-tests", title: "حل تست " + b.title, previewCount: 0 };
const courses = [at, bt, a, b];
const shelves = helpers.shelvesOf(catalog.buildCourseCatalog(courses, []));
assert.equal(shelves.length, 2);
assert.deepEqual(Array.from(shelves.flatMap((s) => s.items), (item) => item.course.slug), [a.slug, at.slug, b.slug, bt.slug]);
assert.equal(helpers.companionCourse(a, courses), at);
assert.equal(helpers.companionCourse(bt, courses), b);
assert.equal(helpers.companionCourse(a, [a, bt]), undefined);
assert.equal(helpers.companionCourse(a, []), undefined);
assert.equal(helpers.previewTotal(courses), 8);
assert.equal(helpers.previewTotal([]), 0);
assert.match(helpers.catalogDescription(courses), /۸ جلسهٔ رایگان/);
assert.doesNotMatch(helpers.catalogDescription([bt]), /رایگان/);
assert.equal(helpers.freeVideoDescription(courses, 0), "۸ جلسهٔ رایگان از ۳ دوره در زمینهٔ «نظریه زبان‌ها و ماشین‌ها» و «ساختمان داده و الگوریتم» را بدون ثبت‌نام ببین.");
assert.doesNotMatch(helpers.freeVideoDescription([], 2), /جلسهٔ|ثبت‌نام/);
assert.match(helpers.freeVideoDescription([a, bt], 2), /۴ جلسهٔ رایگان از ۱ دوره و ۲ مجموعه/);

const details = { ...a, durationMinutes: 1366, modules: [{ lessons: [{ isPreview: true }, { isPreview: false }] }] };
const meta = helpers.courseMetadata(details);
assert.equal(meta.title, "آموزش نظریه زبان‌ها و ماشین‌ها برای کنکور ارشد و دکتری");
assert.match(meta.description, /۱ فصل، ۲۲ ساعت و ۴۶ دقیقه، ۱ جلسهٔ نمونهٔ رایگان/);
assert.doesNotMatch(helpers.courseMetadata({ ...bt, modules: [{ lessons: [] }] }).description, /رایگان|دقیقه/);
assert.equal(helpers.courseMetadata({ ...details, title: "مبانی برنامه‌سازی" }).title, "مبانی برنامه‌سازی");
assert.match(read("app/courses/page.tsx"), /itemListElement: ordered\.map/);
assert.match(read("app/free-videos/page.tsx"), /url: video\.externalUrl/);
console.log("Course catalog order, previews, companion links and metadata passed.");
