import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";

const read = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

// 1. Verify Ms. Bahmani's photo and OGG voice assets are staged under public/evidence/.
const photoStat = statSync(new URL("../public/evidence/bahmani-michigan-tech.jpg", import.meta.url));
const voiceStat = statSync(new URL("../public/evidence/bahmani-michigan-tech-toc-voice.ogg", import.meta.url));
assert.ok(photoStat.size > 20_000, `Expected bahmani-michigan-tech.jpg to be a real JPEG (${photoStat.size} bytes)`);
assert.ok(voiceStat.size > 50_000, `Expected bahmani-michigan-tech-toc-voice.ogg to be a real OGG audio (${voiceStat.size} bytes)`);

// 2. Verify structured bahmaniEvidence record in content/evidence.ts.
const evidenceContent = read("../src/content/evidence.ts");
assert.ok(evidenceContent.includes("export const bahmaniEvidence"), "content/evidence.ts must export bahmaniEvidence");
for (const token of [
  "bahmani-michigan-tech",
  "/evidence/bahmani-michigan-tech.jpg",
  "/evidence/bahmani-michigan-tech-toc-voice.ogg",
  "https://drive.google.com/file/d/1PirnyE4xPpnOgLhPxiJRPdR4QqjODipL/preview",
  "PT1H14M33S",
  "PT50S",
  "میشیگان‌تک",
  "از ۹۴ شروع می‌شد",
  "بحث‌های مربوط به ادامه تحصیل",
  "بحث‌های مربوط به اپلای",
  "بررسی تخصصی گرایش هوش مصنوعی",
  "ایجاد انگیزه",
  "پرسش و پاسخ",
]) {
  assert.ok(evidenceContent.includes(token), `content/evidence.ts missing expected Bahmani token: ${token}`);
}

// 3. Verify /evidence/page.tsx renders audio, transcript, iframe seminar embed,
// and preserves studentVideo (phd-student-sources.mp4) as the FIRST VideoObject.
const evidencePage = read("../src/app/evidence/page.tsx");
assert.ok(evidencePage.includes("<audio controls"), "/evidence/page.tsx must render native HTML5 <audio> player");
assert.ok(evidencePage.includes("bahmaniEvidence.voice.transcript"), "/evidence/page.tsx must render verified voice transcript");
assert.ok(evidencePage.includes("bahmaniEvidence.seminar.embedUrl"), "/evidence/page.tsx must embed seminar video preview");
assert.ok(evidencePage.includes('"@type": "AudioObject"'), "/evidence/page.tsx must emit AudioObject JSON-LD");
assert.ok(evidencePage.includes("#bahmani-seminar-video"), "/evidence/page.tsx must emit VideoObject JSON-LD for seminar");
assert.ok(
  evidencePage.indexOf("#video") < evidencePage.indexOf("#bahmani-seminar-video"),
  "Existing studentVideo (phd-student-sources.mp4) must stay the first VideoObject in /evidence jsonLd",
);
assert.ok(!evidencePage.includes("t.me/Konkur_answer"), "/evidence/page.tsx must not link to Telegram archive posts");
assert.ok(evidencePage.includes("اول کاملاً رایگان"), "/evidence/page.tsx CTA must include Free-First positioning");

// 4. Verify cross-page E-E-A-T bridges on /apply, /subjects/automata, and /courses/[slug].
for (const rel of [
  "../src/app/apply/page.tsx",
  "../src/app/subjects/[slug]/page.tsx",
  "../src/app/courses/[slug]/page.tsx",
]) {
  const src = read(rel);
  assert.ok(
    src.includes("/evidence#bahmani-michigan-tech"),
    `${rel} must link to /evidence#bahmani-michigan-tech for E-E-A-T social proof`,
  );
}

// 5. Verify nginx byte-range streaming covers .ogg audio files too.
const nginxSrc = read("../../../ops/nginx/default.conf.template");
assert.ok(
  nginxSrc.includes("mp4|webm|m4v|ogg|mp3|m4a"),
  "nginx byte-range streaming regex must include ogg audio for smooth seeking behind CDN",
);

// 6. Verify Phase 64 Off-Page Domain Authority citations (Zenodo v1.3.0 DOI, Apply repo, Hugging Face & Kaggle).
const layoutSrc = read("../src/app/layout.tsx");
for (const uri of [
  "https://github.com/Mrostami97/iran-cs-apply-1136-open-data",
  "https://mrostami97.github.io/iran-cs-apply-1136-open-data/",
  "https://zenodo.org/records/25643550",
  "https://colab.research.google.com/github/Mrostami97/iran-cs-apply-1136-open-data/blob/main/notebooks/iran_cs_apply_1136_eda.ipynb",
  "https://huggingface.co/datasets/error1997/iran-cs-apply-1136-decisions",
  "https://www.kaggle.com/datasets/muhammadrostami/iran-cs-apply-1136-decisions-and-137-konkur-topics",
]) {
  assert.ok(layoutSrc.includes(uri), `layout.tsx EducationalOrganization.sameAs must include ${uri}`);
}
for (const [label, rel] of [
  ["/apply", "../src/app/apply/page.tsx"],
  ["/topics", "../src/app/topics/page.tsx"],
]) {
  const src = read(rel);
  assert.ok(
    src.includes("https://zenodo.org/records/25643550") &&
      src.includes("https://huggingface.co/datasets/error1997/iran-cs-apply-1136-decisions") &&
      src.includes("https://www.kaggle.com/datasets/muhammadrostami/iran-cs-apply-1136-decisions-and-137-konkur-topics"),
    `${label} CiteDataBox must wire Zenodo v1.3.0 DOI, Hugging Face, and Kaggle Apply/Topics mirrors`,
  );
}
assert.ok(
  read("../src/app/apply/page.tsx").includes("https://github.com/Mrostami97/iran-cs-apply-1136-open-data"),
  "/apply CiteDataBox must wire standalone Apply open-data repo",
);

// 7. Zero banned wording check across modified files.
for (const rel of [
  "../src/content/evidence.ts",
  "../src/app/evidence/page.tsx",
  "../src/app/apply/page.tsx",
  "../src/app/subjects/[slug]/page.tsx",
  "../src/app/courses/[slug]/page.tsx",
]) {
  assert.ok(!read(rel).includes("دام تستی"), `${rel} must never contain banned wording`);
}

console.log(
  "Phase 64 Evidence Media & Off-Page Citation tests passed: Bahmani photo + OGG voice staged, seminar iframe + VideoObject + AudioObject + transcript verified, cross-page bridges wired, nginx byte-range updated, Zenodo v1.3.0 DOI & Apply open-data repo wired.",
);
