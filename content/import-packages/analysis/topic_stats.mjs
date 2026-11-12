// Topic budget: how many past questions the bank files under each topic of the
// 1406 syllabus tree (apps/web/src/content/syllabus-tree.json), per exam set and
// year. Counts only: no question text leaves the bank here.
//
//   node analysis/topic_stats.mjs <bank build dir>
//
// The build dir is a published bank build (the folder of bundle-*.zip files that
// went through /admin/import), so the numbers equal what the site's chapter-by-
// chapter bank shows. Only questions compared with their booklet image are in
// those bundles; `coverage` says how many that is per set and year, next to the
// booklet's own count from bank_stats.json where the subject has one.
import { createRequire } from "node:module";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const repo = fileURLToPath(new URL("../../../", import.meta.url));
const require = createRequire(`${repo}apps/api/package.json`);
const AdmZip = require("adm-zip");

const dir = process.argv[2];
if (!dir) throw new Error("usage: node analysis/topic_stats.mjs <bank build dir>");
const TREE = JSON.parse(readFileSync(`${repo}apps/web/src/content/syllabus-tree.json`, "utf8"));
const SET = { 1277: "ce", 1276: "it", 1209: "cs" };

const out = { generated_from: path.basename(dir), subjects: {} };
let questions = 0;
for (const name of readdirSync(dir).filter((n) => n.startsWith("bundle-") && n.endsWith(".zip")).sort()) {
  for (const q of JSON.parse(new AdmZip(path.join(dir, name)).readAsText("payload.json"))) {
    const tree = TREE[q.subject_code];
    if (!tree) continue;
    const set = SET[q.exam.code] ?? "phd";
    const subject = (out.subjects[q.subject_code] ??= { total: 0, solved: 0, untagged: 0, coverage: {}, topics: {} });
    questions += 1;
    subject.total += 1;
    if (q.solution_blocks?.length) subject.solved += 1;
    const cover = (subject.coverage[set] ??= {});
    cover[q.exam.year] = (cover[q.exam.year] ?? 0) + 1;
    const known = (q.topic_codes ?? []).filter((code) => tree.some((chapter) => chapter.topics.some((t) => t.code === code)));
    if (!known.length) subject.untagged += 1;
    else {
      // Questions with a topic, counted once however many topics they carry.
      const tagged = ((subject.tagged ??= {})[set] ??= {});
      tagged[q.exam.year] = (tagged[q.exam.year] ?? 0) + 1;
      // Per chapter too: a question on two topics of one chapter is one question of that chapter.
      for (const chapter of tree.filter((c) => c.topics.some((t) => known.includes(t.code)))) {
        const years = (((subject.chapters ??= {})[chapter.code] ??= {})[set] ??= {});
        years[q.exam.year] = (years[q.exam.year] ?? 0) + 1;
      }
    }
    // A question filed under two topics counts once in each: the tables say so.
    for (const code of known) {
      const topic = (subject.topics[code] ??= { n: 0, solved: 0, sets: {} });
      topic.n += 1;
      if (q.solution_blocks?.length) topic.solved += 1;
      const years = (topic.sets[set] ??= {});
      years[q.exam.year] = (years[q.exam.year] ?? 0) + 1;
    }
  }
}
out.questions = questions;
const sorted = (o) => Object.fromEntries(Object.entries(o).sort(([a], [b]) => a.localeCompare(b)));
for (const s of Object.values(out.subjects)) {
  s.topics = sorted(s.topics);
  s.coverage = sorted(s.coverage);
}
out.subjects = sorted(out.subjects);
writeFileSync(fileURLToPath(new URL("./topic_stats.json", import.meta.url)), JSON.stringify(out, null, 1) + "\n");
console.log(`${questions} questions, ${Object.keys(out.subjects).length} subjects -> analysis/topic_stats.json`);
for (const [code, s] of Object.entries(out.subjects)) console.log(code.padEnd(28), "total", s.total, "solved", s.solved, "untagged", s.untagged, Object.entries(s.coverage).map(([k, v]) => `${k}:${Object.values(v).reduce((a, b) => a + b, 0)}`).join(" "));
