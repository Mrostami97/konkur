import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const read = (file) => readFileSync(new URL("../src/" + file, import.meta.url), "utf8");
const json = (file) => ({ default: JSON.parse(read("content/" + file)) });
function load(file, imports = {}) {
  const { outputText } = ts.transpileModule(read(file), {
    fileName: file,
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX },
  });
  const exports = {};
  vm.runInNewContext(outputText, { exports, require: (id) => {
    assert.ok(Object.hasOwn(imports, id), "Unexpected import " + id);
    return imports[id];
  } });
  return exports;
}

const phase11 = load("content/phase11.ts", { "./phase11-corpus.json": json("phase11-corpus.json") });
const merged = load("lib/merged-pages.ts", {
  "../content/merged-pages.json": json("merged-pages.json"), "../content/syllabus-tree.json": json("syllabus-tree.json"),
});
const editorial = load("content/editorial.ts");
const courseVisual = load("app/courses/course-visual.ts", {
  "../../components/SubjectIcon": load("components/SubjectIcon.tsx", { "react/jsx-runtime": {} }),
  "../../components/OwnerByline": {}, "../../content/editorial": editorial, "../../lib/seo": {},
});
const { subjectCourse, subjectSearch, subjectStudyLinks } = load("app/subjects/discovery.ts", {
  "../../content/phase11": phase11, "../../lib/lesson-notes": load("lib/lesson-notes.ts"),
  "../../lib/merged-pages": merged, "../courses/catalog": load("app/courses/catalog.ts"), "../courses/course-visual": courseVisual,
});

const titles = new Set();
for (const { slug, title } of editorial.subjects) {
  const snippet = subjectSearch(slug, title);
  assert.ok(!titles.has(snippet.title) && snippet.title.length <= 60, snippet.title);
  titles.add(snippet.title);
  assert.ok(snippet.description.length <= 160 && snippet.description.includes(title), snippet.description);
  assert.doesNotMatch(snippet.title + snippet.description, /دکتری/);
}
assert.match(subjectSearch("databases", "پایگاه داده").title, /ارشد IT/);
assert.match(subjectSearch("algorithms", "الگوریتم").title, /ارشد علوم کامپیوتر/);
assert.match(subjectSearch("software-engineering", "نرم‌افزار").description, /درس مستقل نیست/);
const lesson = { slug: "theory-of-automata-and-computation", title: "نظریه زبان‌ها و ماشین‌ها" };
const courses = [{ ...lesson, slug: lesson.slug + "-test" }, lesson];
assert.equal(subjectCourse("english", courses), null);
assert.equal(subjectCourse("automata", courses), lesson);
assert.equal(subjectCourse("automata", [{ ...lesson, subject: { code: "english" } }]), null);
const article = (slug) => ({ slug, title: slug, contentType: "ARTICLE", subjectCodes: ["english"], taxonomyTags: ["حل تست"] });
const library = [
  article("konkur-1404-english-solutions"), article("konkur-1405-english-solutions"), article("english-questions-per-year"),
  article("cpu-scheduling-algorithms"), { ...article("other"), subjectCodes: ["automata"] },
  { ...article("guide"), contentType: "GUIDE" }, { ...article("combined"), subjectCodes: ["english", "statistics"] },
];
const links = subjectStudyLinks("english", [...library, ...library]);
assert.equal(links.length, 3);
assert.equal(links[0].kind, "بودجه‌بندی");
assert.equal(links[1].href, "/articles/konkur-1405-english-solutions");
assert.equal(subjectStudyLinks("english", []).length, 0);
console.log(`Subject discovery passed for ${titles.size} subjects with scoped courses and published study links.`);
