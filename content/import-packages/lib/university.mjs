// Builds one "master's computer engineering at <university>" data article from
// analysis/uni_stats.json (aggregates of the public result banks: free quota,
// daytime, groups >= 10, medians of groups >= 5 only). The numbers come from
// the file; the prose only reads them.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { ordinal, ordinalShort } from "./fmt.mjs";

const STATS = JSON.parse(readFileSync(fileURLToPath(new URL("../analysis/uni_stats.json", import.meta.url)), "utf8"));
const FA = "۰۱۲۳۴۵۶۷۸۹";
const fa = (v) => String(v).replace(/\d/g, (d) => FA[d]).replace(/\./g, "٫");
const int = (v) => fa(Math.round(v));
const dec = (v) => fa(v.toFixed(1));
const pct = (v) => `${int(v)}٪`;
const text = (t) => ({ type: "text", text: t });
const h2 = (t) => ({ type: "heading", level: 2, text: t });
const h3 = (t) => ({ type: "heading", level: 3, text: t });
const ORDER = Object.keys(STATS).sort((a, b) => STATS[a].order - STATS[b].order);
const LABEL = {
  "صنعتی شریف": "شریف", "تهران": "دانشگاه تهران", "امیرکبیر": "امیرکبیر", "علم و صنعت": "علم و صنعت",
  "شهید بهشتی": "شهید بهشتی", "خواجه‌نصیر": "خواجه‌نصیر", "تربیت مدرس": "تربیت مدرس", "فردوسی مشهد": "فردوسی مشهد",
  "خوارزمی": "خوارزمی", "صنعتی اصفهان": "صنعتی اصفهان", "الزهرا": "الزهرا", "تبریز": "دانشگاه تبریز",
  "دانشگاه اصفهان": "دانشگاه اصفهان", "مالک اشتر": "مالک اشتر", "شیراز": "دانشگاه شیراز",
};
const label = (k) => LABEL[k] || k;

export function universityArticle({ key, slug, name, short, note, lessons = [], faq = [] }) {
  const d = STATS[key];
  if (!d) throw new Error(`no stats for ${key}`);
  const [q1, med, q3] = d.rank;
  const progs = Object.entries(d.progs).sort((a, b) => a[1][1] - b[1][1]);
  const best = progs[0], worst = progs[progs.length - 1];
  const ai = d.progs["هوش مصنوعی"];
  const yrs = Object.entries(d.years);
  const idx = ORDER.indexOf(key);
  const prev = ORDER[idx - 1], next = ORDER[idx + 1];
  const g = d.gpa;
  const blocks = [];

  const uniOpenings = [
    `برای اینکه بدانی با چه رتبه‌ای شانس قبولی در ارشد مهندسی کامپیوتر ${name} را داری، بهترین معیار، کارنامهٔ داوطلب‌هایی است که در سال‌های گذشته واقعاً روی صندلی همین دانشگاه نشسته‌اند. در این گزارش، ${int(d.n)} کارنامهٔ قبولی روزانهٔ سهمیهٔ آزاد ${short} از سال‌های ۱۴۰۰ تا ۱۴۰۴ را گردآوری و تحلیل کرده‌ایم.`,
    `اگر ${name} یکی از انتخاب‌های اصلی تو برای کارشناسی ارشد مهندسی کامپیوتر است، دانستن فاصلهٔ رتبهٔ گرایش‌ها و میانگین درصدهای قبول‌شده‌ها مسیر برنامه‌ریزی‌ات را روشن‌تر می‌کند. جدول‌های زیر از روی ${int(d.n)} کارنامهٔ واقعی قبولی روزانهٔ سهمیهٔ آزاد در سال‌های ۱۴۰۰ تا ۱۴۰۴ تنظیم شده‌اند.`,
    `قبولی در گرایش‌های مختلف ارشد کامپیوتر ${name} رتبه‌های یکسانی نمی‌خواهد. برای ترسیم تصویر واقعی رقابت در ${short}، رتبه، درصدها و معدل ${int(d.n)} کارنامهٔ قبولی روزانهٔ سهمیهٔ آزاد از کنکورهای ۱۴۰۰ تا ۱۴۰۴ را کنار هم گذاشته‌ایم.`,
    `به‌جای تکیه بر شنیده‌ها دربارهٔ رتبهٔ قبولی ${name}، سراغ آمار واقعی رفته‌ایم. در این صفحه بر پایهٔ ${int(d.n)} کارنامهٔ قبولی روزانهٔ سهمیهٔ آزاد در سال‌های ۱۴۰۰ تا ۱۴۰۴، الگوی رتبه و درصد قبول‌شده‌های ${short} را به تفکیک گرایش می‌بینی.`,
  ];
  blocks.push(text(uniOpenings[Math.max(0, d.order - 1) % uniOpenings.length]));
  blocks.push(text(
    "این کارنامه‌ها از منابع عمومی و کارنامه‌های شاگردان کلاس جمع‌آوری شده‌اند و هر نفر فقط یک بار شمرده شده است. رتبهٔ ثبت‌شده در جدول‌ها، رتبهٔ داخل سهمیه در کد ضریب همان گرایش است. فقط آمار تجمیعی گزارش شده و چون همهٔ قبول‌شده‌ها کارنامه‌شان را منتشر نمی‌کنند، این عددها تصویر واقع‌بینانه‌ای از رقابت می‌دهند اما مرز قطعی قبولی نیستند.",
  ));

  blocks.push(h2(`رتبهٔ قبولی ${short} به تفکیک گرایش`));
  blocks.push({
    type: "table",
    headers: ["گرایش", "تعداد کارنامه", "میانهٔ رتبهٔ قبولی"],
    rows: progs.map(([p, [n, m]]) => [p, int(n), int(m)]).concat([["همهٔ گرایش‌ها", int(d.n), int(med)]]),
  });
  blocks.push(text(
    progs.length > 1
      ? `تفاوت رقابت میان گرایش‌های ${short} چشمگیر است. در میان گرایش‌هایی که دست‌کم ۵ کارنامه دارند، ${best[0]} با میانهٔ ${int(best[1][1])} رقابتی‌ترین و ${worst[0]} با میانهٔ ${int(worst[1][1])} در دسترس‌ترین گزینه بوده است (حدود ${dec(worst[1][1] / best[1][1])} برابر فاصله). در مجموع، نیمی از قبول‌شده‌های همهٔ گرایش‌ها رتبه‌ای بین ${int(q1)} تا ${int(q3)} داشته‌اند.`
      : `در مجموع، نیمی از قبول‌شده‌های ${short} رتبه‌ای بین ${int(q1)} تا ${int(q3)} داشته‌اند و میانهٔ کل برابر ${int(med)} بوده است.`,
  ));

  const needRows = progs.filter(([p]) => d.need?.[p]).map(([p]) => [p, ...["1403", "1404", "1405"].map((y) => (d.need[p][y] == null ? "—" : pct(d.need[p][y])))]);
  if (needRows.length) {
    blocks.push(h2("میانگین وزنی لازم برای رتبهٔ میانهٔ هر گرایش"));
    blocks.push(text("این جدول با مدل ابزار تخمین رتبه (با فرض معدل ۱۷٫۵ و کد ضریب همان گرایش) حساب شده و نشان می‌دهد برای رسیدن به رتبهٔ میانهٔ هر گرایش در هر سال، چه میانگین وزنی لازم بوده است. نشانهٔ خط تیره (—) به‌معنای خارج بودن آن رتبه از دامنهٔ داده‌های آن سال است."));
    blocks.push({ type: "table", headers: ["گرایش", "۱۴۰۳", "۱۴۰۴", "۱۴۰۵"], rows: needRows });
    blocks.push(text("توجه کن که این میانگین‌ها بر پایهٔ ضرایب همان سال‌ها حساب شده‌اند. برای کنکور ۱۴۰۶ که ضرایب تغییر کرده، درصدهایت را مستقیم در ابزار تخمین رتبه بسنج."));
  }

  if (yrs.length >= 2) {
    blocks.push(h2("رتبهٔ قبولی در سال‌های مختلف"));
    blocks.push({
      type: "table",
      headers: ["سال", "تعداد کارنامه", "میانهٔ رتبهٔ قبولی"],
      rows: yrs.map(([y, [n, m]]) => [fa(y), int(n), int(m)]),
    });
    blocks.push(text(
      "تغییر میانه در هر سال هم به سختی آزمون آن سال مربوط است و هم به اینکه کارنامهٔ کدام گرایش‌ها بیشتر در دسترس بوده است. بنابراین این روند را با احتیاط بخوان؛ سال‌هایی که کمتر از ۵ کارنامه داشته‌اند در جدول نیامده‌اند.",
    ));
  }

  blocks.push(h2("الگوی درصدها در کارنامهٔ قبول‌شده‌ها"));
  blocks.push(text("در جدول زیر، میانهٔ درصد قبول‌شده‌های این دانشگاه را در هر عنوان امتحانی می‌بینی. ردیف «میانگین چهار تخصصی» نشان‌دهندهٔ میانهٔ میانگین سادهٔ چهار بخش تخصصی در کارنامهٔ داوطلبان است."));
  const names = ["زبان", "ریاضی", "نظریه و سیگنال", "داده‌ساختار، الگوریتم و هوش", "منطقی و معماری", "سیستم عامل، شبکه و پایگاه داده"];
  blocks.push({
    type: "table",
    headers: ["درس", "میانهٔ درصد"],
    rows: names.map((n, i) => [n, pct(d.pct[i])]).concat([["میانگین چهار تخصصی", pct(d.spec)]]),
  });
  const pn = [];
  pn.push(`در میان قبول‌شده‌ها، ${pct(100 * d.zeroMath)} ریاضی صفر یا منفی و ${pct(100 * d.zeroLang)} زبان صفر یا منفی ثبت کرده بودند.`);
  if (g) pn.push(`میانهٔ معدل کارشناسی برابر ${dec(g.med)} بود (بازهٔ میانی ${dec(g.q[0])} تا ${dec(g.q[2])}) و در این میان ${pct(100 * g.lt16)} معدل زیر ۱۶ و ${pct(100 * g.ge19)} معدل ۱۹ یا بالاتر داشتند.`);
  blocks.push(text(`${pn.join(" ")} ${note}`));

  const pc = Object.entries(d.progCard || {}).sort((a, b) => b[1][1] - a[1][1]);
  if (pc.length > 1) {
    blocks.push(h2(`کارنامهٔ معمول هر گرایش در ${short}`));
    blocks.push(text("جدول زیر میانهٔ میانگین چهار درس تخصصی، ریاضی و زبان را برای گرایش‌هایی نشان می‌دهد که دست‌کم ۵ کارنامه داشته‌اند:"));
    blocks.push({ type: "table", headers: ["گرایش", "تعداد", "میانگین چهار تخصصی", "ریاضی", "زبان"], rows: pc.map(([p, [n, sp, m, l]]) => [p, int(n), pct(sp), pct(m), pct(l)]) });
  }

  if (d.buckets) {
    const B = ["۱ تا ۱۰۰", "۱۰۱ تا ۳۰۰", "۳۰۱ تا ۶۰۰", "بدتر از ۶۰۰"];
    const few = (n) => (n === 0 ? "۰" : n < 5 ? "کمتر از ۵" : int(n));
    blocks.push(h2(`قبول‌شده‌های ${short} در چه بازه‌های رتبه‌ای بوده‌اند؟`));
    blocks.push(text(`توزیع کارنامه‌های قبولی روزانه را در بازه‌های رتبهٔ زیر می‌بینی (ملاک، رتبه در کد همان گرایش است و تعدادهای کمتر از ۵ دقیق گزارش نشده‌اند). نیمی از قبول‌شده‌ها میانگین چهار درس تخصصی بین ${int(d.specQ[0])} تا ${int(d.specQ[1])}٪ داشته‌اند.`));
    blocks.push({ type: "table", headers: ["بازهٔ رتبه", "تعداد کارنامهٔ قبولی"], rows: B.map((b, i) => [b, few(d.buckets[i])]) });
  }

  if (d.w1406) {
    const all = Object.values(STATS).filter((x) => x.w1406).map((x) => x.w1406[1]).sort((a, b) => b - a);
    const pos = all.indexOf(d.w1406[1]) + 1;
    blocks.push(h2(`جایگاه قبول‌شده‌های ${short} با ضرایب ۱۴۰۶`));
    blocks.push(text(`اگر کارنامهٔ ${int(d.w1406[0])} قبول‌شدهٔ روزانهٔ ${short} در سال‌های ۱۴۰۳ و ۱۴۰۴ را با فرمول رسمی ۱۴۰۶ — یعنی (زبان + ۲ × ریاضی + ۴ × تخصصی) تقسیم بر ۷ بدون اثر معدل — دوباره حساب کنیم، میانهٔ میانگین وزنی آن‌ها به ${pct(d.w1406[1])} می‌رسد. از این نظر، ${short} در جایگاه ${ordinalShort(pos)} در میان ${fa(all.length)} دانشگاه بررسی‌شده قرار می‌گیرد. این عدد مرز قبولی ۱۴۰۶ نیست، اما نشان می‌دهد کارنامه‌های اخیر زیر ضرایب تازه کجا می‌ایستند.`));
  }

  blocks.push(h2(`جایگاه ${short} در میان دانشگاه‌های کشور`));
  blocks.push(text(
    `در میان ${fa(ORDER.length)} دانشگاهی که دست‌کم ۱۰ کارنامهٔ قبولی روزانه داشته‌اند، ${short} از نظر میانهٔ رتبه در جایگاه ${ordinalShort(d.order)} قرار دارد.` +
      (prev ? ` یک پله بالاتر، ${label(prev)} با میانهٔ ${int(STATS[prev].rank[1])}` : "") +
      (next ? `${prev ? " و یک پله پایین‌تر،" : " پس از آن،"} ${label(next)} با میانهٔ ${int(STATS[next].rank[1])} دیده می‌شود.` : ".") +
      " برای مقایسهٔ یک‌جای همهٔ دانشگاه‌ها می‌توانی صفحهٔ «رتبهٔ قبولی ارشد کامپیوتر به تفکیک دانشگاه» را ببینی.",
  ));

  const other = d.other ? Object.entries(d.other) : [];
  if (other.length || d.quota5) {
    blocks.push(h2("دوره‌های دیگر و سهمیه‌ها"));
    const lines = [];
    for (const [per, [n, m]] of other) lines.push(`در دورهٔ «${per}»، ${int(n)} کارنامهٔ قبولی سهمیهٔ آزاد با میانهٔ رتبهٔ ${int(m)} ثبت شده است که هم‌مقیاس رتبهٔ روزانه بوده و صرفاً مربوط به همین دوره است.`);
    if (d.quota5) lines.push(`در سهمیهٔ ۵٪ نیز ${int(d.quota5[0])} کارنامهٔ قبولی روزانه با میانهٔ رتبهٔ داخل سهمیهٔ ${int(d.quota5[1])} داریم که مقیاس آن با رتبهٔ آزاد متفاوت است و نباید مستقیم مقایسه شود.`);
    blocks.push(text(lines.join(" ")));
  }

  if (lessons.length) {
    blocks.push(h2(`اگر ${short} هدف توست`));
    for (const para of lessons) blocks.push(text(para));
  }

  blocks.push(h2("پرسش‌های پرتکرار"));
  for (const [q, a] of faq) { blocks.push(h3(q)); blocks.push(text(a)); }
  blocks.push(h3(`رتبهٔ قبولی ارشد کامپیوتر ${short} معمولاً چند است؟`));
  blocks.push(text(`میانهٔ رتبهٔ قبولی روزانهٔ سهمیهٔ آزاد برابر ${int(med)} بوده است (از ${int(d.n)} کارنامه در سال‌های ۱۴۰۰ تا ۱۴۰۴) و نیمی از قبول‌شده‌ها رتبه‌ای بین ${int(q1)} تا ${int(q3)} داشته‌اند. ملاک هر گرایش، رتبه در کد ضریب همان گرایش است.`));
  blocks.push(h3(ai ? `برای هوش مصنوعی ${short} چه رتبه‌ای لازم بوده است؟` : `کدام گرایش ${short} رقابت ملایم‌تری دارد؟`));
  blocks.push(text(ai
    ? `میانهٔ رتبهٔ قبولی هوش مصنوعی ${short} برابر ${int(ai[1])} بوده است (${int(ai[0])} کارنامه). در همین دانشگاه، گرایش ${worst[0]} میانهٔ ${int(worst[1][1])} داشته است.`
    : `در داده‌های ما، ${worst[0]} با میانهٔ ${int(worst[1][1])} در دسترس‌ترین گرایش دارای دست‌کم ۵ کارنامه و ${best[0]} با میانهٔ ${int(best[1][1])} رقابتی‌ترین گرایش بوده است.`));
  if (g) {
    blocks.push(h3(`معدل قبول‌شده‌های ${short} چقدر بوده است؟`));
    blocks.push(text(`میانهٔ معدل برابر ${dec(g.med)} بوده است؛ در این میان ${pct(100 * g.lt16)} معدل زیر ۱۶ و ${pct(100 * g.ge19)} معدل ۱۹ یا بالاتر داشته‌اند. محاسبهٔ دقیق اثر معدل را در مقالهٔ «تأثیر معدل در کنکور ارشد کامپیوتر» آورده‌ایم.`));
  }
  blocks.push(h3(`آیا با ریاضی صفر هم قبولی در ${short} دیده شده است؟`));
  blocks.push(text(`در کارنامه‌های ۱۴۰۰ تا ۱۴۰۴، ${pct(100 * d.zeroMath)} از قبول‌شده‌ها ریاضی را صفر یا منفی زده بودند و میانهٔ ریاضی برابر ${pct(d.pct[1])} بود. با این حال، چون در ۱۴۰۶ سهم ریاضی دو برابر می‌شود، نباید این رقم را بدون احتیاط به کنکور جدید تعمیم داد.`));
  blocks.push(h3(`رقابت در ${short} نسبت به بقیهٔ دانشگاه‌ها چطور است؟`));
  blocks.push(text(`از نظر میانهٔ رتبهٔ قبولی، ${short} ${ordinal(d.order)} دانشگاه رقابتی در میان ${fa(ORDER.length)} دانشگاه بررسی‌شده است. البته این رده‌بندی صرفاً سطح رقابت ورود را نشان می‌دهد، نه کیفیت آموزشی یا پژوهشی.`));
  blocks.push(h3("این آمار از روی چند کارنامه استخراج شده است؟"));
  blocks.push(text(`مجموعاً ${int(d.n)} کارنامهٔ قبولی روزانهٔ سهمیهٔ آزاد از سال‌های ۱۴۰۰ تا ۱۴۰۴ شامل ${Object.entries(d.yearsN).filter(([, n]) => n).map(([y, n]) => `${int(n)} کارنامه در ${fa(y)}`).join("، ")}. کارنامه‌های سال ۱۴۰۵ هنوز به نتیجهٔ قبولی متصل نشده‌اند و در این آمار نیامده‌اند.`));

  blocks.push(h2("قدم بعدی"));
  blocks.push(text(`درصدهای آزمون‌های آزمایشی‌ات را در ابزار تخمین رتبه وارد کن تا ببینی با شرایط فعلی به کدام گرایش‌های ${short} نزدیک‌تری. برای برنامه‌ریزی دقیق‌تر یا چیدمان انتخاب رشته هم در بخش مشاوره همراه تو هستیم.`));
  blocks.push({
    type: "link_group",
    items: [
      { label: "ابزار تخمین رتبهٔ ارشد مهندسی کامپیوتر", href: "/rank-calculator/master-computer-engineering" },
      { label: "رتبهٔ قبولی ارشد کامپیوتر به تفکیک دانشگاه", href: "/articles/admitted-ranks-by-university" },
      { label: "میانگین وزنی لازم برای قبولی هر دانشگاه", href: "/articles/admission-percentages-by-university" },
      { label: "معدل قبول‌شده‌ها", href: "/articles/master-admission-low-gpa" },
      { label: "گرایش‌های ارشد کامپیوتر", href: "/articles/master-computer-orientations" },
      { label: "مشاوره", href: "/consultations" },
    ],
  });

  const answer = `میانهٔ رتبهٔ قبولی روزانهٔ ارشد مهندسی کامپیوتر ${name} در سال‌های ۱۴۰۰ تا ۱۴۰۴ برابر ${int(med)} بوده و نیمی از قبول‌شده‌ها رتبه‌ای بین ${int(q1)} تا ${int(q3)} داشته‌اند (بر پایهٔ ${int(d.n)} کارنامه). ${progs.length > 1 ? `${best[0]} با میانهٔ ${int(best[1][1])} رقابتی‌ترین و ${worst[0]} با میانهٔ ${int(worst[1][1])} در دسترس‌ترین گرایش بوده است. ` : ""}قبول‌شده‌های این دانشگاه به‌طور میانه در چهار درس تخصصی ${pct(d.spec)}${g ? ` و در معدل کارشناسی ${dec(g.med)}` : ""} ثبت کرده‌اند.`;

  return {
    schema_version: "article.v2",
    external_id: `kunkurcomputer-data-${slug}`,
    content_type: "article",
    title: `ارشد کامپیوتر ${name}: رتبه و درصد قبولی هر گرایش از ${int(d.n)} کارنامه`,
    slug,
    summary: `میانهٔ رتبهٔ قبولی، رتبهٔ هر گرایش، درصد و معدل قبول‌شده‌های روزانهٔ ارشد مهندسی کامپیوتر ${name} در ۱۴۰۰ تا ۱۴۰۴، از ${int(d.n)} کارنامهٔ واقعی.`,
    quick_answer: answer,
    content_blocks: blocks,
    taxonomy: { major: ["کامپیوتر و IT"], tags: ["دانشگاه‌ها", "رتبهٔ قبولی", "کارنامه و رتبه"], degrees: ["master"], fields: ["کامپیوتر و IT"], subject_codes: [], topic_codes: [] },
    seo: {
      title: `ارشد کامپیوتر ${short}: رتبه و درصد قبولی هر گرایش`,
      description: `رتبهٔ قبولی هر گرایش ارشد مهندسی کامپیوتر ${name}، درصد و معدل قبول‌شده‌ها در ۱۴۰۰ تا ۱۴۰۴ از ${int(d.n)} کارنامهٔ واقعی؛ میانه و نیمهٔ وسط.`,
    },
    validity: { exam_year: 1406, time_sensitive: false },
    sources: [
      {
        source_external_id: "editorial-source-08110ffe99548a591190",
        relation: "SUPPORTS",
        locator: "کارنامه‌های قبولی ارشد مهندسی کامپیوتر ۱۴۰۰ تا ۱۴۰۴ کانال Konkur_answer و کارنامه‌های عمومی؛ فقط آمار تجمیعی",
        claim: `رتبه، درصد و معدل قبول‌شده‌های روزانهٔ سهمیهٔ آزاد ${name}`,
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
