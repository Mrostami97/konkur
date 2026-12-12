import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("../src/components/reading/reading-list.ts", import.meta.url), "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});

const key = "kk-reading-list-v1";
const storage = new Map();
const localStorage = {
  getItem: (name) => storage.get(name) ?? null,
  setItem: (name, value) => storage.set(name, value),
  removeItem: (name) => storage.delete(name),
};

function openTab(store = localStorage, server = false) {
  const window = new EventTarget();
  const api = {};
  let subscribe;
  const react = {
    useSyncExternalStore(listen, snapshot, serverSnapshot) {
      subscribe = listen;
      return server ? serverSnapshot() : snapshot();
    },
  };
  vm.runInNewContext(outputText, {
    exports: api, window, Event, localStorage: store,
    require(name) {
      assert.equal(name, "react");
      return react;
    },
  });
  return {
    ...api, window,
    read: () => structuredClone(api.useReadingList()),
    listen: (listener) => subscribe(listener),
  };
}

const article = { path: "/articles/درس‌نامه-۱۴۰۶", title: "ریاضی" };
const guide = { path: "/guides/master-computer-engineering-1406", title: "راهنما" };
const tab = openTab();
assert.deepEqual(tab.read(), []);
let changes = 0;
const unsubscribe = tab.listen(() => changes++);

// Reading a page alone must never create a bookmark.
tab.rememberSection(article.path, "section-1");
assert.equal(storage.size, 0);
assert.equal(changes, 0);
assert.equal(tab.saveReading(article), true);
assert.equal(changes, 1);
tab.saveReading(article);
tab.saveReading(guide);
assert.deepEqual(tab.read(), [guide, article]);

// Restore the latest position for each item independently after a reload.
tab.rememberSection(guide.path, "faq");
tab.rememberSection(article.path, "section-12");
const before = changes;
tab.rememberSection(article.path, "section-12");
assert.equal(changes, before);
const other = openTab();
assert.deepEqual(other.read(), [
  { ...article, section: "section-12" },
  { ...guide, section: "faq" },
]);
assert.deepEqual(openTab(localStorage, true).read(), []);

// A delayed scroll callback must not undo another tab's removal.
assert.equal(other.removeReading(article.path), true);
tab.window.dispatchEvent(new Event("storage"));
assert.equal(changes, before + 1);
tab.rememberSection(article.path, "section-13");
assert.deepEqual(tab.read(), [{ ...guide, section: "faq" }]);
unsubscribe();
assert.equal(tab.removeReading(guide.path), true);
assert.equal(storage.has(key), false);
assert.equal(changes, before + 1);

for (const value of ["{", "null", "{}", "false"]) {
  storage.set(key, value);
  assert.deepEqual(tab.read(), []);
}
const invalidPaths = ["//example.org", "/articles/../account", "/guides/a#faq", "/admin/test"];
for (const path of invalidPaths) assert.equal(tab.saveReading({ path, title: "invalid" }), false);
storage.set(key, JSON.stringify([
  null, {}, ...invalidPaths.map((path) => ({ path, title: "invalid" })),
  { ...guide, title: 123 }, { ...guide, section: "other" }, { ...guide, section: ["faq"] }, article,
]));
assert.deepEqual(tab.read(), [article]);

const blocked = openTab(null);
assert.deepEqual(blocked.read(), []);
assert.equal(blocked.saveReading(guide), false);
const fail = () => { throw new Error("Storage unavailable"); };
const readOnly = openTab({ ...localStorage, setItem: fail, removeItem: fail });
assert.equal(readOnly.saveReading(guide), false);
assert.equal(readOnly.rememberSection(article.path, "section-3"), false);
assert.equal(readOnly.removeReading(article.path), false);
assert.deepEqual(readOnly.read(), [article]);

console.log("Reading list persistence, section restore, validation and storage failure tests passed.");
