// Data-driven Phase 6 bespoke 1200x675 Persian RTL editorial charts (final 25 importable articles).
// Achieves 100% coverage of all 144 importable packages in the repository:
//   - 18 Subject Answer-Key Visual Scorecards (konkur-1404/1405-*-solutions), parsed directly
//     from each package's verified `answer_key` block (exact question numbers, options & Sanjesh marks).
//   - 7 Topic Solved-Tests Roadmap Cards (*-konkur-tests), parsed directly from each package's
//     verified H2 test headings and official exam year/question citations.
import { readFileSync } from "node:fs";
import { join } from "node:path";

const SUBJECT_NAMES = {
  "artificial-intelligence": "هوش مصنوعی",
  "automata": "نظریه زبان‌ها و ماشین‌ها",
  "computer-architecture": "معماری کامپیوتر",
  "data-structures-algorithms": "داده‌ساختارها و الگوریتم‌ها",
  "digital-logic": "مدارهای منطقی",
  "discrete-math": "ریاضیات گسسته",
  "english": "زبان عمومی و تخصصی",
  "operating-systems": "سیستم‌های عامل",
  "statistics": "آمار و احتمال مهندسی",
};

const TOPIC_TEST_META = [
  { slug: "combinatorics-konkur-tests", subject: "ریاضیات گسسته", topic: "شمارش و ترکیبیات" },
  { slug: "cpu-scheduling-konkur-tests", subject: "سیستم‌های عامل", topic: "زمان‌بندی پردازنده" },
  { slug: "deadlock-konkur-tests", subject: "سیستم‌های عامل", topic: "بن‌بست و الگوریتم بانکدار" },
  { slug: "hashing-konkur-tests", subject: "داده‌ساختارها و الگوریتم‌ها", topic: "درهم‌سازی (Hashing)" },
  { slug: "informed-search-konkur-tests", subject: "هوش مصنوعی", topic: "جست‌وجو و الگوریتم A*" },
  { slug: "regular-languages-konkur-tests", subject: "نظریه زبان‌ها و ماشین‌ها", topic: "زبان‌های منظم و DFA" },
  { slug: "sorting-konkur-tests", subject: "داده‌ساختارها و الگوریتم‌ها", topic: "الگوریتم‌های مرتب‌سازی" },
];

function loadItem(pkgDir, slug) {
  const raw = JSON.parse(readFileSync(join(pkgDir, slug, "payload.json"), "utf8"));
  return Array.isArray(raw) ? raw[0] : raw;
}

function answerKeyScorecard({ items, yearFa, subjectName, fa, esc }) {
  const count = items.length;
  const cols = count >= 20 ? 5 : count >= 10 ? 4 : count >= 7 ? 4 : 3;
  const firstN = items[0]?.n ?? 1;
  const lastN = items[items.length - 1]?.n ?? count;
  const optionCounts = [1, 2, 3, 4].map((opt) => ({
    opt,
    cnt: items.filter((it) => it.mark !== "deleted" && Array.isArray(it.answer) && it.answer.includes(opt)).length,
  }));
  const specialCount = items.filter((it) => Boolean(it.mark)).length;

  const tilesHtml = items.map((it) => {
    const isDel = it.mark === "deleted";
    const isMulti = it.mark === "multi";
    const isPos = it.mark === "positive";
    const ans = Array.isArray(it.answer) ? it.answer : [];
    const badge = isDel
      ? `<span class="ak-mark del">حذف</span>`
      : isMulti
        ? `<span class="ak-mark mul">دوکلیدی</span>`
        : isPos
          ? `<span class="ak-mark pos">تأثیر مثبت</span>`
          : "";
    const bubbles = [1, 2, 3, 4].map((o) => {
      const active = !isDel && ans.includes(o);
      return `<span class="ak-b ${active ? (isMulti ? "on-mul" : "on") : ""}">${esc(fa(o))}</span>`;
    }).join("");
    return `<div class="ak-tile ${isDel ? "t-del" : isMulti ? "t-mul" : isPos ? "t-pos" : ""}">
      <div class="ak-top">
        <span class="ak-n">سؤال ${esc(fa(it.n))}</span>
        ${badge}
      </div>
      <div class="ak-bubbles">${bubbles}</div>
    </div>`;
  }).join("");

  const compact = count >= 20;
  return {
    bodyHtml: `<div class="card p6-ak">
      <div class="ak-head">
        <div>
          <h2>کلید پاسخ‌برگ رسمی ${esc(subjectName)} — کنکور ارشد ${esc(yearFa)}</h2>
          <span class="ak-sub">سؤال‌های ${esc(fa(firstN))} تا ${esc(fa(lastN))} دفترچهٔ مجموعهٔ ۱۲۷۷ · همراه با پاسخ تشریحی کامل در متن صفحه</span>
        </div>
        <div class="ak-stats">
          ${optionCounts.map((o) => `<span class="ak-stat">گزینهٔ ${esc(fa(o.opt))}: <b>${esc(fa(o.cnt))}</b></span>`).join("")}
          ${specialCount ? `<span class="ak-stat sp">نکتهٔ کلید: <b>${esc(fa(specialCount))}</b></span>` : ""}
        </div>
      </div>
      <div class="ak-grid ${compact ? "ak-compact" : ""}" style="grid-template-columns: repeat(${cols}, 1fr)">${tilesHtml}</div>
    </div>`,
    extraCss: `
      .p6-ak { padding: ${compact ? "13px 20px" : "18px 24px"}; justify-content: space-between; }
      .ak-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 14px; margin-bottom: ${compact ? "10px" : "16px"}; }
      .ak-head h2 { font-size: 16px; font-weight: 800; color: #0f172a; }
      .ak-sub { font-size: 12px; font-weight: 600; color: #64748b; }
      .ak-stats { display: flex; gap: 7px; flex-wrap: wrap; }
      .ak-stat { font-size: 12px; font-weight: 600; background: #f1f5f9; border: 1px solid #cbd5e1; color: #334155; padding: 3px 10px; border-radius: 999px; }
      .ak-stat b { color: #0f766e; font-weight: 800; }
      .ak-stat.sp { background: #fef3c7; border-color: #fde68a; color: #92400e; }
      .ak-stat.sp b { color: #92400e; }
      .ak-grid { flex: 1; display: grid; gap: ${compact ? "8px 10px" : "14px"}; align-content: center; }
      .ak-tile { background: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: ${compact ? "10px" : "14px"}; padding: ${compact ? "7px 10px" : "13px 15px"}; display: flex; flex-direction: column; justify-content: space-between; gap: ${compact ? "5px" : "10px"}; }
      .ak-tile.t-del { background: #fff1f2; border-color: #fecdd3; }
      .ak-tile.t-mul { background: #eff6ff; border-color: #bfdbfe; }
      .ak-tile.t-pos { background: #fffbeb; border-color: #fde68a; }
      .ak-top { display: flex; justify-content: space-between; align-items: center; gap: 6px; }
      .ak-n { font-size: ${compact ? "12.5px" : "14.5px"}; font-weight: 800; color: #0f172a; }
      .ak-mark { font-size: 10.5px; font-weight: 800; padding: 2px 7px; border-radius: 999px; }
      .ak-mark.del { background: #e11d48; color: #fff; }
      .ak-mark.mul { background: #2563eb; color: #fff; }
      .ak-mark.pos { background: #d97706; color: #fff; }
      .ak-bubbles { display: grid; grid-template-columns: repeat(4, 1fr); gap: ${compact ? "5px" : "8px"}; direction: rtl; }
      .ak-b { height: ${compact ? "24px" : "34px"}; border-radius: ${compact ? "6px" : "9px"}; display: flex; align-items: center; justify-content: center; font-size: ${compact ? "12.5px" : "14.5px"}; font-weight: 800; background: #ffffff; border: 1.5px solid #cbd5e1; color: #94a3b8; }
      .ak-b.on { background: #0f766e; border-color: #0f766e; color: #ffffff; box-shadow: 0 2px 6px rgba(15, 118, 110, 0.3); }
      .ak-b.on-mul { background: #2563eb; border-color: #2563eb; color: #ffffff; }
    `,
  };
}

function topicTestsRoadmapCard({ tests, subject, topic, fa, esc }) {
  const rowsHtml = tests.map((t, idx) => (
    `<div class="tt-card">
      <div class="tt-num">${esc(fa(idx + 1))}</div>
      <div class="tt-body">
        <h3>${esc(t.name)}</h3>
        <span class="tt-src">${esc(t.citation)}</span>
      </div>
    </div>`
  )).join("");
  return {
    bodyHtml: `<div class="card p6-tt">
      <div class="tt-head">
        <div>
          <h2>فهرست ${esc(fa(tests.length))} تست واقعی کنکور ارشد در مبحث «${esc(topic)}»</h2>
          <span class="tt-sub">هر تست با صورت دقیق دفترچه، تحلیل گزینه‌ها و راه‌حل تشریحی قدم‌به‌قدم در همین صفحه آمده است</span>
        </div>
        <span class="tt-pill">${esc(subject)} · ${esc(fa(tests.length))} تست تشریحی</span>
      </div>
      <div class="tt-grid">${rowsHtml}</div>
    </div>`,
    extraCss: `
      .p6-tt { padding: 16px 22px; justify-content: space-between; }
      .tt-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; margin-bottom: 12px; }
      .tt-head h2 { font-size: 15.5px; font-weight: 800; color: #0f172a; }
      .tt-sub { font-size: 12px; font-weight: 600; color: #64748b; }
      .tt-pill { background: #ccfbf1; color: #115e59; font-size: 12.5px; font-weight: 800; padding: 5px 12px; border-radius: 999px; white-space: nowrap; }
      .tt-grid { flex: 1; display: grid; grid-template-columns: repeat(2, 1fr); gap: 11px 16px; align-content: center; }
      .tt-card { background: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 13px; padding: 11px 14px; display: flex; align-items: center; gap: 12px; }
      .tt-num { width: 34px; height: 34px; border-radius: 10px; background: linear-gradient(135deg, #0f766e, #0284c7); color: #ffffff; font-size: 16px; font-weight: 900; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
      .tt-body { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
      .tt-body h3 { font-size: 13.5px; font-weight: 800; color: #0f172a; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .tt-src { font-size: 11.5px; font-weight: 600; color: #0f766e; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    `,
  };
}

export function buildPhase6Charts({ pkgDir, baseHtml, fa, esc }) {
  const specs = [];

  // 1. All 18 Subject Solution Answer-Key Visual Scorecards (1404 & 1405)
  for (const yr of [1404, 1405]) {
    const yrFa = fa(yr);
    for (const [subjSlug, subjName] of Object.entries(SUBJECT_NAMES)) {
      const slug = `konkur-${yr}-${subjSlug}-solutions`;
      const item = loadItem(pkgDir, slug);
      const ak = (item.content_blocks || []).find((b) => b.type === "answer_key");
      const items = ak?.groups?.flatMap((g) => g.items) || [];
      const firstN = items[0]?.n ?? 1;
      const lastN = items[items.length - 1]?.n ?? items.length;

      specs.push({
        slug,
        alt: `پاسخ‌برگ تصویری کلید ${subjName} کنکور ارشد مهندسی کامپیوتر ${yrFa} (سؤال ${fa(firstN)} تا ${fa(lastN)})`,
        caption: `کلید رسمی و خلاصهٔ پاسخ‌های ${fa(items.length)} سؤال ${subjName} در کنکور ارشد مهندسی کامپیوتر ${yrFa} (سؤال‌های ${fa(firstN)} تا ${fa(lastN)}).`,
        spec: () => baseHtml({
          badge: `کلید و پاسخ تشریحی ${yrFa} · ${fa(items.length)} سؤال`,
          title: `کلید تصویری ${subjName} کنکور ارشد کامپیوتر ${yrFa}`,
          subtitle: `نمای سریع گزینه‌های درست سؤال‌های ${fa(firstN)} تا ${fa(lastN)} مجموعهٔ ۱۲۷۷ همراه با تغییرات کلید سنجش`,
          source: `دفترچهٔ سؤالات و کلید رسمی سازمان سنجش برای کنکور ارشد ${yrFa}`,
          ...answerKeyScorecard({ items, yearFa: yrFa, subjectName: subjName, fa, esc }),
        }),
      });
    }
  }

  // 2. All 7 Topic Solved-Tests Roadmap Cards
  for (const m of TOPIC_TEST_META) {
    const item = loadItem(pkgDir, m.slug);
    const blocks = item.content_blocks || [];
    const tests = [];
    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      if (b.type === "heading" && b.level === 2 && /^تست\s+[۰-۹0-9]+\s*[:：]/.test(b.text || "")) {
        const cleanTitle = b.text.replace(/^تست\s+[۰-۹0-9]+\s*[:：]\s*/, "").trim();
        const nextText = blocks[i + 1]?.type === "text" ? blocks[i + 1].text.split("\n")[0].replace(/\.$/, "").trim() : "کنکور ارشد کامپیوتر";
        tests.push({ name: cleanTitle, citation: nextText });
      }
    }

    specs.push({
      slug: m.slug,
      alt: `فهرست تصویری ${fa(tests.length)} تست کنکور ارشد ${m.topic} (${m.subject}) با پاسخ تشریحی`,
      caption: `نقشهٔ ${fa(tests.length)} تست واقعی کنکور ارشد در مبحث ${m.topic} به همراه سال و شمارهٔ هر سؤال در دفترچهٔ سنجش.`,
      spec: () => baseHtml({
        badge: `حل تست مبحثی · ${m.subject}`,
        title: `نقشهٔ ${fa(tests.length)} تست کنکور ارشد در مبحث ${m.topic}`,
        subtitle: "مسیر تمرینی از مفاهیم پایه تا تست‌های ترکیبی واقعی کنکورهای مهندسی کامپیوتر و IT",
        source: "دفترچه‌ها و کلیدهای رسمی کنکور کارشناسی ارشد سازمان سنجش",
        ...topicTestsRoadmapCard({ tests, subject: m.subject, topic: m.topic, fa, esc }),
      }),
    });
  }

  return specs;
}
