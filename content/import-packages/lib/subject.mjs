// Builds one "percentage of subject X by rank" data article from
// analysis/subject_stats.json (aggregates of report cards: set 1277, free quota,
// band = best in-quota rank over the four codes; groups >= 10, medians of >= 5).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const STATS = JSON.parse(readFileSync(fileURLToPath(new URL("../analysis/subject_stats.json", import.meta.url)), "utf8"));
const FA = "۰۱۲۳۴۵۶۷۸۹";
const fa = (v) => String(v).replace(/\d/g, (d) => FA[d]).replace(/\./g, "٫");
const int = (v) => fa(Math.round(v));
const one = (v) => fa((Math.round(v * 10) / 10).toFixed(1));
const pct = (v) => `${int(v)}٪`;
const text = (t) => ({ type: "text", text: t });
const h2 = (t) => ({ type: "heading", level: 2, text: t });
const h3 = (t) => ({ type: "heading", level: 3, text: t });
const BANDS = ["1-30", "31-100", "101-300", "301-1000", "1001-3000"];
const BL = (b) => b.split("-").map(int).join(" تا ");
const YEARS = ["1400", "1401", "1402", "1403", "1404", "1405"];
const ORDER = Object.entries(STATS).sort((a, b) => b[1].corr - a[1].corr).map(([k]) => k);

import { ordinal, ordinalShort, uni } from "./fmt.mjs";
export function subjectArticle({ idx, slug, name, seoName, tag, subjectCodes = [], intro, note, y1406, perTest, lessons = [], faq = [] }) {
  const d = STATS[String(idx)];
  const R = d.recent, O = d.old;
  const blocks = [];
  const tests404 = R["1404|1-30"].tests, tests405 = R["1405|1-30"].tests;

  blocks.push(text(intro));
  blocks.push(text(
    `این آمار از روی ${int(d.nAll)} کارنامهٔ سهمیهٔ آزاد ارشد مهندسی کامپیوتر (مجموعهٔ ۱۲۷۷) در سال‌های ۱۴۰۰ تا ۱۴۰۵ استخراج شده است که بهترین رتبهٔ آن‌ها ۳۰۰۰ یا بهتر بوده است. گروه رتبه بر پایهٔ بهترین رتبهٔ هر کارنامه در چهار کد ضریب تعیین شده و فقط گروه‌های دارای دست‌کم ۱۰ کارنامه گزارش شده‌اند. درس ${name} در سال ۱۴۰۴ تعداد ${int(tests404)} تست و در سال ۱۴۰۵ تعداد ${int(tests405)} تست داشت.`,
  ));

  blocks.push(h2(`درصد ${name} در گروه‌های رتبه به تفکیک سال`));
  blocks.push(text("در جدول زیر میانهٔ درصد هر گروه رتبه را در هر سال می‌بینی. نشانهٔ خط تیره (—) به‌معنای داشتن کمتر از ۵ کارنامه در آن خانه است و برای سال ۱۴۰۵ کارنامه‌ای پایین‌تر از رتبهٔ ۳۰۰ در دسترس نبوده است."));
  blocks.push({
    type: "table",
    headers: ["گروه رتبه", ...YEARS.map(fa)],
    rows: BANDS.map((b) => [BL(b), ...YEARS.map((y) => (d.byYear[b][y] ? pct(d.byYear[b][y][1]) : "—"))]),
  });
  blocks.push(text(note.years));

  blocks.push(h2("نگاه دقیق‌تر به دو سال اخیر: چارک‌ها و تست خالص"));
  blocks.push(text("برای دو سال ۱۴۰۴ و ۱۴۰۵ تصویر کامل‌تری آماده کرده‌ایم. منظور از «تست خالص» در ستون آخر، حاصل ضرب میانهٔ درصد در تعداد تست آن سال (یعنی تعداد پاسخ درست منهای یک‌سوم غلط) است."));
  const recentRows = [];
  for (const y of ["1404", "1405"]) {
    for (const b of BANDS) {
      const r = R[`${y}|${b}`];
      if (r) recentRows.push([`${fa(y)}، ${BL(b)}`, int(r.n), pct(r.med), `${int(r.q1)} تا ${int(r.q3)}٪`, pct(100 * r.zero), `حدود ${int(r.net)} از ${int(r.tests)}`]);
    }
  }
  blocks.push({ type: "table", headers: ["سال و گروه رتبه", "تعداد کارنامه", "میانه", "نیمهٔ وسط (چارک اول تا سوم)", "صفر یا منفی", "تست خالص"], rows: recentRows });
  blocks.push(text(note.recent));

  blocks.push(text("برای مقایسهٔ بهتر با سال‌های قبل، آمار تجمیعی ۱۴۰۰ تا ۱۴۰۳ را هم در جدول زیر آورده‌ایم:"));
  blocks.push({
    type: "table",
    headers: ["گروه رتبه", "تعداد کارنامه", "میانه", "چارک سوم", "صفر یا منفی"],
    rows: BANDS.map((b) => [BL(b), int(O[b].n), pct(O[b].med), pct(O[b].q3), pct(100 * O[b].zero)]),
  });
  blocks.push(text(note.old));

  const pos = ORDER.indexOf(String(idx)) + 1;
  blocks.push(h2(`${name} چقدر با رتبهٔ نهایی همبستگی دارد؟`));
  blocks.push(text(
    `در میان ${int(d.nAll)} کارنامهٔ با رتبهٔ ۳۰۰۰ یا بهتر، همبستگی رتبه‌ای درصد ${name} با بهترین رتبهٔ کارنامه برابر ${fa(d.corr.toFixed(2))} است (۱ به‌معنای همبستگی کامل و ۰ به‌معنای بی‌ارتباط بودن). از میان شش عنوان امتحانی کارنامه، این درس در رتبهٔ ${ordinalShort(pos)} همبستگی با رتبه قرار می‌گیرد. البته همبستگی را نباید با رابطهٔ علت و معلول یکی گرفت؛ این عدد فقط نشان می‌دهد عملکرد رتبه‌های برتر در این درس چقدر آن‌ها را از بقیه متمایز کرده است.`,
  ));

  if (d.zeroTop300) {
    const ys = YEARS.filter((y) => d.zeroTop300[y] || d.ge50Top100[y]);
    blocks.push(h2(`سهم درصدهای صفر و بالای ۵۰٪ در ${name}`));
    blocks.push({
      type: "table",
      headers: ["سال", "صفر یا منفی در رتبه‌های زیر ۳۰۰", "۵۰٪ یا بیشتر در رتبه‌های زیر ۱۰۰"],
      rows: ys.map((y) => [fa(y), d.zeroTop300[y] ? `${pct(100 * d.zeroTop300[y][1])} از ${int(d.zeroTop300[y][0])}` : "—", d.ge50Top100[y] ? `${pct(100 * d.ge50Top100[y][1])} از ${int(d.ge50Top100[y][0])}` : "—"]),
    });
  }

  if (d.weights) {
    const CODE = { 1: "کد ۱ (شبکه و امنیت)", 2: "کد ۲ (هوش مصنوعی)", 3: "کد ۳ (معماری)", 4: "کد ۴ (نرم‌افزار و بقیه)" };
    blocks.push(h2(`وزن ${name} در چهار کد ضریب ۱۴۰۰ تا ۱۴۰۵`));
    blocks.push({ type: "table", headers: ["کد ضریب", "ضریب", "سهم از میانگین وزنی"], rows: Object.entries(d.weights).map(([c, w]) => [CODE[c], int(w), pct((100 * w) / 15)]) });
  }

  const bu = Object.entries(d.byUni || {}).sort((a, b) => b[1][1] - a[1][1]);
  const bp = Object.entries(d.byProg || {}).sort((a, b) => b[1][1] - a[1][1]);
  if (bu.length) {
    blocks.push(h2(`قبول‌شده‌های دانشگاه‌ها در ${name} چند درصد زده‌اند؟`));
    blocks.push(text(`در دو جدول زیر، میانهٔ درصد ${name} در کارنامهٔ قبول‌شده‌های روزانهٔ سهمیهٔ آزاد (سال‌های ۱۴۰۰ تا ۱۴۰۴) را به تفکیک دانشگاه (حداقل ۱۰ کارنامه) و گرایش (حداقل ۲۰ کارنامه) می‌بینی:`));
    blocks.push({ type: "table", headers: ["دانشگاه", "تعداد", `میانهٔ ${name}`], rows: bu.map(([u, [n, m]]) => [uni(u), int(n), pct(m)]) });
    blocks.push({ type: "table", headers: ["گرایش", "تعداد", `میانهٔ ${name}`], rows: bp.map(([p, [n, m]]) => [p, int(n), pct(m)]) });
  }
  if (lessons.length) { blocks.push(h2(`برنامه‌ریزی ${name} برای ۱۴۰۶`)); for (const p of lessons) blocks.push(text(p)); }

  blocks.push(h2("در ۱۴۰۶ چه چیزی عوض می‌شود؟"));
  blocks.push(text(y1406));
  blocks.push(text(perTest));

  blocks.push(h2("پرسش‌های پرتکرار"));
  for (const [q, a] of faq) { blocks.push(h3(q)); blocks.push(text(a)); }
  const r1 = (y, b) => R[`${y}|${b}`];
  blocks.push(h3(`رتبهٔ زیر ۱۰۰ در ${name} معمولاً چند درصد می‌زند؟`));
  blocks.push(text(`در سال ۱۴۰۴، میانهٔ رتبه‌های ۱ تا ۳۰ برابر ${pct(r1("1404", "1-30").med)} و رتبه‌های ۳۱ تا ۱۰۰ برابر ${pct(r1("1404", "31-100").med)} بود. در سال ۱۴۰۵ نیز این میانه‌ها به‌ترتیب به ${pct(r1("1405", "1-30").med)} و ${pct(r1("1405", "31-100").med)} رسید. از آنجا که بازهٔ میانی این گروه‌ها پهن است، این اعداد را بیشتر به‌عنوان معیار مقایسه ببین تا مرز قطعی.`));
  blocks.push(h3(`درصد ${name} در رتبه‌های ۱۰۱ تا ۳۰۰ چقدر بوده است؟`));
  blocks.push(text(`در سال ۱۴۰۴ میانهٔ این گروه ${pct(r1("1404", "101-300").med)} بود (بازهٔ میانی از ${int(r1("1404", "101-300").q1)} تا ${int(r1("1404", "101-300").q3)}٪) و در سال ۱۴۰۵ این میانه به ${pct(r1("1405", "101-300").med)} رسید.`));
  blocks.push(h3(`برای رتبهٔ خوب چند تست خالص از ${name} لازم است؟`));
  blocks.push(text(`در کنکور ۱۴۰۴، میانهٔ رتبه‌های ۳۱ تا ۱۰۰ حدود ${int(r1("1404", "31-100").net)} تست خالص از ${int(tests404)} تست و میانهٔ رتبه‌های ۱۰۱ تا ۳۰۰ حدود ${int(r1("1404", "101-300").net)} تست خالص بوده است. یادت باشد تست خالص یعنی تعداد پاسخ درست منهای یک‌سوم غلط.`));
  blocks.push(h3(`چند درصد از رتبه‌های خوب ${name} را صفر زده‌اند؟`));
  blocks.push(text(`در بازهٔ ۱۴۰۰ تا ۱۴۰۳، حدود ${pct(100 * O["31-100"].zero)} از رتبه‌های ۳۱ تا ۱۰۰ و ${pct(100 * O["101-300"].zero)} از رتبه‌های ۱۰۱ تا ۳۰۰ این درس را صفر یا منفی زده بودند. در سال ۱۴۰۴ این نسبت‌ها به ${pct(100 * r1("1404", "31-100").zero)} و ${pct(100 * r1("1404", "101-300").zero)} تغییر کرد.`));
  blocks.push(h3(`${name} چقدر در ساختن رتبه نقش دارد؟`));
  blocks.push(text(`همبستگی رتبه‌ای این درس با بهترین رتبه برابر ${fa(d.corr.toFixed(2))} است که آن را در جایگاه ${ordinalShort(pos)} میان شش عنوان امتحانی کارنامه قرار می‌دهد. نقش واقعی آن در ۱۴۰۶ به ضریب بسته و تعداد تست‌ها بستگی دارد که در بخش «در ۱۴۰۶ چه چیزی عوض می‌شود؟» توضیح داده‌ایم.`));
  blocks.push(h3("این آمار از روی چند کارنامه محاسبه شده است؟"));
  blocks.push(text(`مبنای این تحلیل ${int(d.nAll)} کارنامهٔ سهمیهٔ آزاد با بهترین رتبهٔ ۳۰۰۰ یا بهتر بوده است. کوچک‌ترین گروه جدول دست‌کم ۱۰ کارنامه دارد، اما همچنان بهتر است عددهای گروه‌های کوچک‌تر را با احتیاط بیشتری خواند.`));

  blocks.push(h2("قدم بعدی"));
  blocks.push(text(`درصد ${name} خودت در آزمون‌های آزمایشی را با جدول‌های بالا مقایسه کن تا ببینی در کدام بازهٔ رتبه قرار می‌گیری. اگر می‌خواهی زمانت را هوشمندانه بین ${name} و بقیهٔ درس‌ها تقسیم کنی، در بخش مشاوره کنارت هستیم.`));
  blocks.push({
    type: "link_group",
    items: [
      { label: "ابزار تخمین رتبهٔ ارشد مهندسی کامپیوتر", href: "/rank-calculator/master-computer-engineering" },
      { label: "ارزش هر تست در ۱۴۰۶", href: "/articles/value-of-a-test-1406" },
      { label: "برای هر رتبه چند تست خالص لازم است؟", href: "/articles/net-tests-per-rank" },
      { label: "رتبهٔ زیر ۱۰۰ چند درصد می‌خواهد؟", href: "/articles/top-rank-percentages" },
      { label: "کدام درس را می‌شود نخواند؟", href: "/articles/which-subject-to-skip" },
      { label: "تعداد تست و ضریب دروس", href: "/articles/questions-and-coefficients" },
      { label: "مشاوره", href: "/consultations" },
    ],
  });

  const a4 = r1("1404", "31-100"), a5 = r1("1405", "31-100"), b4 = r1("1404", "101-300"), b5 = r1("1405", "101-300");
  const answer = `در کنکورهای ۱۴۰۴ و ۱۴۰۵، رتبه‌های ۳۱ تا ۱۰۰ ارشد مهندسی کامپیوتر در درس ${name} میانهٔ ${int(a4.med)} تا ${int(a5.med)} درصد داشتند (حدود ${int(a4.net)} تا ${int(a5.net)} تست خالص) و میانهٔ رتبه‌های ۱۰۱ تا ۳۰۰ بین ${int(b4.med)} تا ${int(b5.med)} درصد بود. این درس با همبستگی ${fa(d.corr.toFixed(2))}، ${ordinal(pos)} درس از نظر میزان همبستگی با رتبهٔ برتر بوده است.`;

  return {
    schema_version: "article.v2",
    external_id: `kunkurcomputer-data-${slug}`,
    content_type: "article",
    title: `درصد ${name} رتبه‌های ارشد کامپیوتر: از ${int(d.nAll)} کارنامه`,
    slug,
    summary: `رتبه‌های ۱ تا ۳۰۰۰ ارشد مهندسی کامپیوتر در ${name} چند درصد زده‌اند؟ میانه، چارک‌ها، تست خالص و سهم صفر در ۱۴۰۰ تا ۱۴۰۵ از ${int(d.nAll)} کارنامه.`,
    quick_answer: answer,
    content_blocks: blocks,
    taxonomy: { major: ["کامپیوتر و IT"], tags: [tag, "کارنامه و رتبه", "تحلیل داده"], degrees: ["master"], fields: ["کامپیوتر و IT"], subject_codes: subjectCodes, topic_codes: [] },
    seo: {
      title: `درصد ${seoName || name} رتبه‌های ارشد کامپیوتر: ${int(d.nAll)} کارنامه`,
      description: `رتبه‌های زیر ۱۰۰ و ۳۰۰ ارشد مهندسی کامپیوتر در ${name} چند درصد زدند؟ میانه، چارک‌ها و تست خالص ۱۴۰۰ تا ۱۴۰۵ و تغییر ۱۴۰۶.`,
    },
    validity: { exam_year: 1406, time_sensitive: true, source_checked_at: "2026-09-29T00:00:00.000Z", review_due_at: "2026-12-15T00:00:00.000Z" },
    sources: [
      {
        source_external_id: "editorial-source-08110ffe99548a591190",
        relation: "SUPPORTS",
        locator: "فایل‌های کارنامهٔ ارشد مهندسی کامپیوتر ۱۴۰۰ و ۱۴۰۱ کانال Konkur_answer و کارنامه‌های عمومی ۱۴۰۰ تا ۱۴۰۵؛ فقط آمار تجمیعی",
        claim: `میانه‌ها، چارک‌ها و شمارش‌های ${name} از کارنامه‌های سهمیهٔ آزاد با رتبهٔ ۳۰۰۰ یا بهتر`,
        order: 0,
      },
      {
        source_external_id: "editorial-source-50f3b52142efac0715d8",
        relation: "SUPPORTS",
        locator: "اطلاعیه و جدول مجموعه‌های امتحانی کارشناسی ارشد ناپیوسته سال ۱۴۰۶",
        claim: "ضرایب زبان ۱، ریاضیات ۲ و بستهٔ تخصصی ۴ و فهرست مواد مجموعهٔ ۱۲۷۷ در ۱۴۰۶",
        order: 1,
      },
    ],
    editorial: { author_slug: "mohammad-rostami" },
    provenance: {
      producer_type: "external_ai",
      producer_name: "تحلیل داده با Claude روی پایگاه کارنامه‌های محمد رستمی؛ فقط آمار تجمیعی — نیازمند بازبینی و تأیید محمد رستمی",
      source_artifact: `content/import-packages/articles/${slug}.mjs`,
    },
    review_status: "draft",
  };
}
