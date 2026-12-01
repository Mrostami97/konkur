// Builds one "orientation X of master's computer engineering: admitted ranks by
// university" data article from analysis/program_stats.json (aggregates of the
// public result banks: free quota, daytime, groups >= 10, medians of >= 5).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const STATS = JSON.parse(readFileSync(fileURLToPath(new URL("../analysis/program_stats.json", import.meta.url)), "utf8"));
const FA = "۰۱۲۳۴۵۶۷۸۹";
const fa = (v) => String(v).replace(/\d/g, (d) => FA[d]).replace(/\./g, "٫");
const int = (v) => fa(Math.round(v));
const dec = (v) => fa(v.toFixed(1));
const pct = (v) => `${int(v)}٪`;
const text = (t) => ({ type: "text", text: t });
const h2 = (t) => ({ type: "heading", level: 2, text: t });
const h3 = (t) => ({ type: "heading", level: 3, text: t });
const UNI = {
  "صنعتی شریف": "شریف", "تهران": "دانشگاه تهران", "امیرکبیر": "امیرکبیر", "علم و صنعت": "علم و صنعت", "شهید بهشتی": "شهید بهشتی",
  "خواجه‌نصیر": "خواجه‌نصیر", "تربیت مدرس": "تربیت مدرس", "فردوسی مشهد": "فردوسی مشهد", "خوارزمی": "خوارزمی", "صنعتی اصفهان": "صنعتی اصفهان",
  "الزهرا": "الزهرا", "تبریز": "دانشگاه تبریز", "دانشگاه اصفهان": "دانشگاه اصفهان", "مالک اشتر": "مالک اشتر", "شیراز": "دانشگاه شیراز",
  "آزاد علوم و تحقیقات": "آزاد علوم و تحقیقات", "امیرکبیر (واحد گرمسار)": "امیرکبیر (واحد گرمسار)",
};
const uni = (u) => UNI[u] || u;
const CODE = { 1: "شبکه و امنیت", 2: "هوش مصنوعی", 3: "معماری", 4: "نرم‌افزار و بقیه" };
const ALL = Object.entries(STATS).sort((a, b) => a[1].rank[1] - b[1].rank[1]);

export function programArticle({ key, slug, name, tag, intro, note, lessons = [], faq = [] }) {
  const d = STATS[key];
  if (!d) throw new Error(`no stats for ${key}`);
  const [q1, med, q3] = d.rank;
  const unis = Object.entries(d.unis).sort((a, b) => a[1][1] - b[1][1]);
  const yrs = Object.entries(d.years);
  const g = d.gpa;
  const names = ["زبان", "ریاضی", "نظریه و سیگنال", "داده‌ساختار، الگوریتم و هوش", "منطقی و معماری", "سیستم عامل، شبکه و پایگاه داده"];
  const blocks = [];

  blocks.push(text(intro));
  blocks.push(text(
    `این گزارش بر پایهٔ ${int(d.n)} کارنامهٔ قبولی روزانهٔ سهمیهٔ آزاد در گرایش ${name} از سال‌های ۱۴۰۰ تا ۱۴۰۴ در ${int(d.nUnis)} دانشگاه آماده شده است. هر کارنامه فقط یک بار شمرده شده و رتبهٔ ذکرشده در جدول‌ها، رتبهٔ داخل سهمیه در کد ضریب همین گرایش (${CODE[d.code]}) است. از آنجا که همهٔ قبول‌شده‌ها کارنامه‌شان را منتشر نمی‌کنند، این آمار تصویر دقیقی از سطح رقابت می‌دهد اما مرز قطعی آخرین قبولی نیست.`,
  ));

  blocks.push(h2(`رتبهٔ قبولی ${name} در هر دانشگاه`));
  blocks.push({
    type: "table",
    headers: ["دانشگاه", "تعداد کارنامه", "میانهٔ رتبهٔ قبولی"],
    rows: unis.map(([u, [n, m]]) => [uni(u), int(n), int(m)]).concat([["همهٔ دانشگاه‌ها", int(d.n), int(med)]]),
  });
  const first = unis[0], last = unis[unis.length - 1];
  blocks.push(text(
    `در میان دانشگاه‌هایی که دست‌کم ۵ کارنامه در این گرایش داشته‌اند، ${uni(first[0])} با میانهٔ ${int(first[1][1])} رقابتی‌ترین و ${uni(last[0])} با میانهٔ ${int(last[1][1])} در دسترس‌ترین بوده است. میانهٔ کل این ${int(d.n)} کارنامه برابر ${int(med)} و بازهٔ میانی بین ${int(q1)} تا ${int(q3)} است. چون ترکیب دانشگاه‌ها در هر سال عوض می‌شود، برای تصمیم‌گیری دقیق‌تر بهتر است سراغ ردیف دانشگاه مقصدت بروی.`,
  ));

  if (yrs.length >= 2) {
    blocks.push(h2("رتبهٔ قبولی در سال‌های مختلف"));
    blocks.push({ type: "table", headers: ["سال", "تعداد کارنامه", "میانهٔ رتبهٔ قبولی"], rows: yrs.map(([y, [n, m]]) => [fa(y), int(n), int(m)]) });
    blocks.push(text("میانهٔ هر سال هم از سختی آزمون اثر می‌پذیرد و هم از اینکه کارنامهٔ کدام دانشگاه‌ها بیشتر منتشر شده است. بنابراین این روند را با احتیاط تحلیل کن؛ سال‌هایی با کمتر از ۵ کارنامه در جدول نیامده‌اند."));
  }

  blocks.push(h2("الگوی درصدها در کارنامهٔ قبول‌شده‌ها"));
  blocks.push(text("جدول زیر میانهٔ درصد قبول‌شده‌های این گرایش را در هر عنوان امتحانی نشان می‌دهد. «میانگین چهار تخصصی» برابر میانهٔ میانگین سادهٔ چهار بخش تخصصی هر کارنامه است."));
  blocks.push({ type: "table", headers: ["درس", "میانهٔ درصد"], rows: names.map((n, i) => [n, pct(d.pct[i])]).concat([["میانگین چهار تخصصی", pct(d.spec)]]) });
  const needs = ["1403", "1404", "1405"].map((y) => [y, d.need[y]]).filter(([, v]) => v != null);
  blocks.push(text(
    `در این مجموعه، ${pct(100 * d.zeroMath)} از قبول‌شده‌ها ریاضی صفر یا منفی و ${pct(100 * d.zeroLang)} زبان صفر یا منفی داشته‌اند. میانهٔ معدل برابر ${dec(g.med)} بود و ${pct(100 * g.lt16)} معدل زیر ۱۶ و ${pct(100 * g.ge19)} معدل ۱۹ یا بالاتر داشتند. ` +
      (needs.length
        ? `بر اساس مدل ابزار تخمین رتبه، رسیدن به رتبهٔ میانهٔ این گرایش (${int(med)}) با معدل ۱۷٫۵ در کد ${CODE[d.code]} به میانگین وزنی ${needs.map(([y, v]) => `حدود ${pct(v)} در سال ${fa(y)}`).join("، ")} نیاز داشت. ` : "") +
      note,
  ));

  const uc = Object.entries(d.uniCard || {}).sort((a, b) => b[1][1] - a[1][1]);
  if (uc.length > 1) {
    blocks.push(h2(`کارنامهٔ قبول‌شده‌های ${name} در هر دانشگاه`));
    blocks.push(text("در جدول زیر میانهٔ میانگین چهار درس تخصصی، ریاضی و زبان را برای دانشگاه‌هایی با دست‌کم ۵ کارنامه می‌بینی تا حدودی بدانی هر دانشگاه چه سطحی از درصدها می‌خواهد:"));
    blocks.push({ type: "table", headers: ["دانشگاه", "تعداد", "میانگین چهار تخصصی", "ریاضی", "زبان"], rows: uc.map(([u, [n, sp, m, l]]) => [uni(u), int(n), pct(sp), pct(m), pct(l)]) });
  }
  if (d.buckets) {
    const B = ["۱ تا ۱۰۰", "۱۰۱ تا ۳۰۰", "۳۰۱ تا ۶۰۰", "بدتر از ۶۰۰"];
    const few = (n) => (n === 0 ? "۰" : n < 5 ? "کمتر از ۵" : int(n));
    blocks.push(h2(`قبول‌شده‌های ${name} در چه بازه‌های رتبه‌ای بوده‌اند؟`));
    blocks.push({ type: "table", headers: ["بازهٔ رتبه", "تعداد کارنامهٔ قبولی"], rows: B.map((b, i) => [b, few(d.buckets[i])]) });
    blocks.push(text(`نیمی از قبول‌شده‌های این گرایش، میانگین چهار درس تخصصی بین ${int(d.specQ[0])} تا ${int(d.specQ[1])}٪ داشته‌اند. تعدادهای کمتر از ۵ به‌صورت دقیق گزارش نشده‌اند.`));
  }
  const extra = [];
  if (d.night) extra.push(`در دورهٔ شبانه ${int(d.night[0])} کارنامهٔ قبولی از این گرایش ثبت شده که میانهٔ رتبهٔ آن‌ها ${int(d.night[1])} بوده است.`);
  if (d.q5) extra.push(`در سهمیهٔ ۵٪ نیز ${int(d.q5[0])} کارنامهٔ قبولی روزانه با میانهٔ رتبهٔ داخل سهمیهٔ ${int(d.q5[1])} داریم که به‌دلیل تفاوت مقیاس، با رتبهٔ آزاد قابل مقایسه نیست.`);
  if (d.w1406) extra.push(`اگر کارنامهٔ ${int(d.w1406[0])} قبول‌شدهٔ روزانهٔ سال‌های ۱۴۰۳ و ۱۴۰۴ این گرایش را با فرمول رسمی ۱۴۰۶ — یعنی (زبان + ۲ × ریاضی + ۴ × تخصصی) تقسیم بر ۷ بدون معدل — حساب کنیم، میانهٔ میانگین وزنی آن‌ها به ${pct(d.w1406[1])} می‌رسد. این رقم مرز قبولی ۱۴۰۶ نیست، اما نشان می‌دهد کارنامه‌های اخیر با ضرایب جدید کجا قرار می‌گیرند.`);
  if (extra.length) { blocks.push(h2("شبانه، سهمیهٔ ۵٪ و ضرایب ۱۴۰۶")); blocks.push(text(extra.join(" "))); }
  if (lessons.length) { blocks.push(h2(`اگر ${name} را هدف گرفته‌ای`)); for (const p of lessons) blocks.push(text(p)); }

  blocks.push(h2(`جایگاه ${name} در مقایسه با دیگر گرایش‌ها`));
  blocks.push({
    type: "table",
    headers: ["گرایش", "تعداد کارنامه", "سهم از قبولی‌ها", "میانهٔ رتبه", "نیمهٔ وسط"],
    rows: ALL.map(([p, s]) => [p, int(s.n), pct(100 * s.share), int(s.rank[1]), `${int(s.rank[0])} تا ${int(s.rank[2])}`]),
  });
  blocks.push(text("در این جدول فقط گرایش‌هایی آمده‌اند که دست‌کم ۲۰ کارنامهٔ قبولی روزانه داشته‌اند. چون رتبهٔ هر گرایش در کد ضریب خودش حساب می‌شود، این مقایسه برای سنجش کلی سطح رقابت مفید است و نباید رتبه‌های دو کد مختلف را یک‌به‌یک برابر دانست."));

  blocks.push(h2("پرسش‌های پرتکرار"));
  for (const [q, a] of faq) { blocks.push(h3(q)); blocks.push(text(a)); }
  blocks.push(h3(`رتبهٔ قبولی ارشد ${name} معمولاً چند است؟`));
  blocks.push(text(`میانهٔ رتبهٔ قبولی روزانهٔ سهمیهٔ آزاد برابر ${int(med)} بوده است (در ${int(d.n)} کارنامه از ${int(d.nUnis)} دانشگاه) و نیمی از قبول‌شده‌ها رتبه‌ای بین ${int(q1)} تا ${int(q3)} داشته‌اند.`));
  blocks.push(h3(`کدام دانشگاه در گرایش ${name} رتبهٔ بازتری می‌پذیرد؟`));
  blocks.push(text(`در داده‌های ما، ${uni(last[0])} با میانهٔ ${int(last[1][1])} (${int(last[1][0])} کارنامه) در دسترس‌ترین و ${uni(first[0])} با میانهٔ ${int(first[1][1])} رقابتی‌ترین دانشگاه دارای دست‌کم ۵ کارنامه بوده است.`));
  blocks.push(h3(`معدل قبول‌شده‌های ${name} چقدر بوده است؟`));
  blocks.push(text(`میانهٔ معدل برابر ${dec(g.med)} بوده (بازهٔ میانی ${dec(g.q[0])} تا ${dec(g.q[2])}) و ${pct(100 * g.lt16)} از قبول‌شده‌ها معدل زیر ۱۶ داشته‌اند.`));
  blocks.push(h3(`آیا با ریاضی صفر هم قبولی در ${name} ثبت شده است؟`));
  blocks.push(text(`در کارنامه‌های ۱۴۰۰ تا ۱۴۰۴، حدود ${pct(100 * d.zeroMath)} از قبول‌شده‌ها ریاضی را صفر یا منفی زده بودند. با این حال، چون سهم ریاضی در میانگین وزنی ۱۴۰۶ نزدیک به دو برابر می‌شود، نباید این نسبت را مستقیم به کنکور پیشِ رو تعمیم داد.`));
  blocks.push(h3(`${name} چه سهمی از کارنامه‌های قبولی دارد؟`));
  blocks.push(text(`حدود ${pct(100 * d.share)} از ${int(d.total)} کارنامهٔ قبولی روزانهٔ سهمیهٔ آزاد مربوط به این گرایش بوده است. البته این سهم از روی کارنامه‌های منتشرشده است و لزوماً با سهم کل ظرفیت رسمی برابر نیست.`));
  blocks.push(h3("این آمار بر پایهٔ چند کارنامه تهیه شده است؟"));
  blocks.push(text(`در مجموع ${int(d.n)} کارنامهٔ قبولی روزانه شامل ${Object.entries(d.yearsN).filter(([, n]) => n).map(([y, n]) => `${int(n)} کارنامه در ${fa(y)}`).join("، ")}. کارنامه‌های ۱۴۰۵ هنوز به نتیجهٔ نهایی قبولی وصل نشده‌اند و در این گزارش نیامده‌اند.`));

  blocks.push(h2("قدم بعدی"));
  blocks.push(text(`برای اینکه ببینی درصدهای فعلی‌ات در گرایش ${name} تو را به کدام دانشگاه‌ها می‌رساند، کارنامه‌ات را در ابزار تخمین رتبه بسنج و با جدول بالا تطبیق بده. در صورت نیاز به راهنمایی انتخاب رشته و برنامه‌ریزی، در بخش مشاوره کنارت هستیم.`));
  blocks.push({
    type: "link_group",
    items: [
      { label: "ابزار تخمین رتبهٔ ارشد مهندسی کامپیوتر", href: "/rank-calculator/master-computer-engineering" },
      { label: "رتبهٔ قبولی ارشد کامپیوتر به تفکیک دانشگاه", href: "/articles/admitted-ranks-by-university" },
      { label: "گرایش‌های ارشد کامپیوتر", href: "/articles/master-computer-orientations" },
      { label: "کدام کد ضریب بهتر است؟", href: "/articles/coefficient-codes-explained" },
      { label: "میانگین وزنی لازم برای قبولی هر دانشگاه", href: "/articles/admission-percentages-by-university" },
      { label: "مشاوره", href: "/consultations" },
    ],
  });

  const answer = `میانهٔ رتبهٔ قبولی روزانهٔ ارشد ${name} در سال‌های ۱۴۰۰ تا ۱۴۰۴ برابر ${int(med)} بوده و نیمی از قبول‌شده‌ها رتبه‌ای بین ${int(q1)} تا ${int(q3)} داشته‌اند (بر پایهٔ ${int(d.n)} کارنامه). ${uni(first[0])} با میانهٔ ${int(first[1][1])} رقابتی‌ترین و ${uni(last[0])} با میانهٔ ${int(last[1][1])} در دسترس‌ترین دانشگاه دارای دست‌کم ۵ کارنامه بوده است. قبول‌شده‌های این گرایش به‌طور میانه میانگین چهار درس تخصصی ${pct(d.spec)} و معدل ${dec(g.med)} داشته‌اند.`;

  return {
    schema_version: "article.v2",
    external_id: `kunkurcomputer-data-${slug}`,
    content_type: "article",
    title: `ارشد ${name}: رتبهٔ قبولی هر دانشگاه از ${int(d.n)} کارنامه`,
    slug,
    summary: `رتبهٔ قبولی روزانهٔ ارشد ${name} در هر دانشگاه، درصد و معدل قبول‌شده‌ها و مقایسه با گرایش‌های دیگر در ۱۴۰۰ تا ۱۴۰۴، از ${int(d.n)} کارنامهٔ واقعی.`,
    quick_answer: answer,
    content_blocks: blocks,
    taxonomy: { major: ["کامپیوتر و IT"], tags: [tag, "گرایش‌ها", "رتبهٔ قبولی", "کارنامه و رتبه"], degrees: ["master"], fields: ["کامپیوتر و IT"], subject_codes: [], topic_codes: [] },
    seo: {
      title: `ارشد ${name}: رتبهٔ قبولی هر دانشگاه`,
      description: `رتبهٔ قبولی ارشد ${name} در هر دانشگاه، درصد و معدل قبول‌شده‌ها و مقایسه با گرایش‌های دیگر در ۱۴۰۰ تا ۱۴۰۴ از ${int(d.n)} کارنامهٔ واقعی.`,
    },
    validity: { exam_year: 1406, time_sensitive: false },
    sources: [
      {
        source_external_id: "editorial-source-08110ffe99548a591190",
        relation: "SUPPORTS",
        locator: "کارنامه‌های قبولی ارشد مهندسی کامپیوتر ۱۴۰۰ تا ۱۴۰۴ کانال Konkur_answer و کارنامه‌های عمومی؛ فقط آمار تجمیعی",
        claim: `رتبه، درصد و معدل قبول‌شده‌های روزانهٔ سهمیهٔ آزاد گرایش ${name}`,
        order: 0,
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
