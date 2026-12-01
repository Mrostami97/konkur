// Builds an "how many kinds of report card does a rank band have" data article
// from analysis/archetype_stats.json: four types by maths and language strength
// (thresholds are round numbers near the band's medians); set 1277, free quota,
// 1400-1405; groups >= 10.
import { fa, int, dec, pct, text, h2, h3, LINKS, envelope, load } from "./fmt.mjs";

const S = load("../analysis/archetype_stats.json", import.meta.url);
const T = [["both", "ریاضی و زبان هر دو قوی"], ["math", "فقط ریاضی قوی"], ["lang", "فقط زبان قوی"], ["neither", "ریاضی و زبان هر دو ضعیف"]];

export function archetypeArticle({ key, slug, band, title, seoTitle, intro, notes }) {
  const d = S[key], c = d.cfg;
  const share = (t) => d.types[t].share * 100;
  const blocks = [];
  const early = (t) => (100 * d.types[t].nEarly) / d.early, late = (t) => (100 * d.types[t].nLate) / d.late;

  blocks.push(text(intro));
  blocks.push(text(
    `این دسته‌بندی از روی ${int(d.n)} کارنامهٔ سهمیهٔ آزاد ارشد مهندسی کامپیوتر (مجموعهٔ ۱۲۷۷) در سال‌های ۱۴۰۰ تا ۱۴۰۵ انجام شده که بهترین رتبهٔ آن‌ها ${band} بوده است. برای مقایسهٔ روشن‌تر، هر کارنامه را با دو آستانه در یکی از چهار گروه قرار داده‌ایم: ریاضی ${int(c.math)}٪ به بالا و زبان ${int(c.lang)}٪ به بالا را عملکرد قوی گرفته‌ایم. این مرزها عددهای گرد و نزدیک به میانهٔ همین گروه‌اند (نه قانون رسمی) و تنها آمار تجمیعی گروه‌های دارای دست‌کم ۱۰ کارنامه گزارش شده است.`,
  ));

  blocks.push(h2("چهار الگوی اصلی کارنامه"));
  blocks.push({
    type: "table",
    headers: ["نوع کارنامه", "تعداد", "سهم", "میانهٔ رتبه", "میانگین چهار تخصصی", "میانهٔ ریاضی", "میانهٔ زبان", "میانهٔ معدل"],
    rows: T.map(([t, label]) => {
      const v = d.types[t];
      return [label, int(v.n), pct(100 * v.share), v.rank ? int(v.rank[1]) : "—", v.spec ? pct(v.spec[1]) : "—", v.math != null ? pct(v.math) : "—", v.lang != null ? pct(v.lang) : "—", v.gpa ? dec(v.gpa) : "—"];
    }),
  });
  blocks.push(text(notes.types));

  blocks.push(h2("تغییر این ترکیب در سال‌های اخیر"));
  blocks.push(text(`در جدول زیر می‌توانی سهم هر الگو را در سال‌های ۱۴۰۰ تا ۱۴۰۳ (${int(d.early)} کارنامه) با سال‌های ۱۴۰۴ و ۱۴۰۵ (${int(d.late)} کارنامه) مقایسه کنی:`));
  blocks.push({
    type: "table",
    headers: ["نوع کارنامه", "۱۴۰۰ تا ۱۴۰۳", "۱۴۰۴ و ۱۴۰۵"],
    rows: T.map(([t, label]) => [label, `${int(d.types[t].nEarly)} کارنامه (${pct(early(t))})`, `${int(d.types[t].nLate)} کارنامه (${pct(late(t))})`]),
  });
  blocks.push(text(notes.shift));
  if (d.perYear) {
    const few = (n) => (n < 5 ? "کمتر از ۵" : int(n));
    blocks.push(text("آمار سال‌به‌سال برای سال‌هایی که دست‌کم ۱۰ کارنامه داشته‌اند نیز در جدول زیر آمده است (تعدادهای کمتر از ۵ دقیق گزارش نشده‌اند):"));
    blocks.push({ type: "table", headers: ["سال", "تعداد", ...T.map((t) => t[1])], rows: Object.entries(d.perYear).map(([y, v]) => [fa(y), int(v.n), ...T.map(([t]) => few(v[t]))]) });
  }

  const CODE = { 1: "شبکه", 2: "هوش مصنوعی", 3: "معماری", 4: "نرم‌افزار" };
  const SP = ["نظریه و سیگنال", "داده‌ساختار، الگوریتم و هوش", "منطقی و معماری", "سیستم عامل، شبکه و پایگاه داده"];
  blocks.push(h2("عملکرد هر گروه در درس‌های تخصصی"));
  blocks.push(text("در این جدول، میانهٔ چهار بخش تخصصی هر الگو و کدی را می‌بینی که بیشترین بهترین رتبه را برای آن گروه ساخته است:"));
  blocks.push({
    type: "table",
    headers: ["نوع کارنامه", ...SP, "رایج‌ترین بهترین کد"],
    rows: T.filter(([t]) => d.types[t].specBoxes).map(([t, label]) => {
      const bc = Object.entries(d.types[t].bestCode).sort((a, b) => b[1] - a[1])[0];
      return [label, ...d.types[t].specBoxes.map(pct), `${CODE[bc[0]]} (${int(bc[1])} از ${int(d.types[t].n)})`];
    }),
  });
  if (notes.boxes) blocks.push(text(notes.boxes));

  blocks.push(h2("از این دسته‌بندی چه نتیجه‌ای بگیریم؟"));
  blocks.push(text(notes.use));

  blocks.push(h2("پرسش‌های پرتکرار"));
  for (const [q, a] of notes.faq || []) { blocks.push(h3(q)); blocks.push(text(a)); }
  blocks.push(h3(`در رتبه‌های ${band} کدام الگوی کارنامه رایج‌تر است؟`));
  const big = T.map(([t, label]) => [t, label]).sort((a, b) => d.types[b[0]].share - d.types[a[0]].share)[0];
  blocks.push(text(`بزرگ‌ترین گروه، «${big[1]}» است که ${int(d.types[big[0]].n)} کارنامه از مجموع ${int(d.n)} کارنامه (${pct(share(big[0]))}) را شامل می‌شود.`));
  blocks.push(h3(`چند درصد رتبه‌های ${band} هم ریاضی و هم زبان ضعیف داشته‌اند؟`));
  blocks.push(text(`در مجموع شش سال، ${pct(share("neither"))} کارنامه‌ها در این گروه قرار داشته‌اند. این سهم از ${pct(early("neither"))} در سال‌های ۱۴۰۰ تا ۱۴۰۳ به ${pct(late("neither"))} در ۱۴۰۴ و ۱۴۰۵ رسیده است.`));
  blocks.push(h3("چند درصد هر دو درس ریاضی و زبان را قوی زده‌اند؟"));
  blocks.push(text(`در کل شش سال، سهم این گروه برابر ${pct(share("both"))} بوده است که از ${pct(early("both"))} در ۱۴۰۰ تا ۱۴۰۳ به ${pct(late("both"))} در ۱۴۰۴ و ۱۴۰۵ تغییر کرده است.`));
  blocks.push(h3("وضعیت کارنامه‌های با ریاضی قوی و زبان ضعیف چطور بوده است؟"));
  blocks.push(text(`این الگو ${pct(share("math"))} از کارنامه‌ها را تشکیل می‌دهد و میانهٔ رتبهٔ آن‌ها برابر ${d.types.math.rank ? int(d.types.math.rank[1]) : "—"} بوده است.`));
  blocks.push(h3("آیا این آستانه‌های درصد معیار رسمی سنجش‌اند؟"));
  blocks.push(text(`نه، آستانه‌های ${int(c.math)}٪ برای ریاضی و ${int(c.lang)}٪ برای زبان صرفاً عددهای گرد و نزدیک به میانهٔ همین گروه‌ها هستند و با تغییر آستانه، درصد سهم‌ها کمی جابه‌جا می‌شود.`));
  blocks.push(h3("این آمار از روی چند کارنامه محاسبه شده است؟"));
  blocks.push(text(`مجموعاً ${int(d.n)} کارنامهٔ منتشرشده بررسی شده است که ${int(d.early)} کارنامه مربوط به ۱۴۰۰ تا ۱۴۰۳ و ${int(d.late)} کارنامه مربوط به ۱۴۰۴ و ۱۴۰۵ است.`));

  blocks.push(h2("قدم بعدی"));
  blocks.push(text("ببین کارنامهٔ فعلی تو به کدام یک از این چهار الگو نزدیک‌تر است و با تغییر ضرایب ۱۴۰۶ چه تأثیری می‌گیرد. اگر می‌خواهی بر اساس همین نقاط قوت و ضعف برنامه بچینی، در بخش مشاوره همراه تو هستیم."));
  blocks.push({ type: "link_group", items: [LINKS.calc, { label: "ضرایب ۱۴۰۶: چه کسانی جلو می‌افتند؟", href: "/articles/who-wins-under-1406-weights" }, LINKS.skip, LINKS.lang, LINKS.top, LINKS.consult] });

  const answer = `در کارنامه‌های ۱۴۰۰ تا ۱۴۰۵، ${pct(share("neither"))} از رتبه‌های ${band} هر دو درس ریاضی (زیر ${int(c.math)}٪) و زبان (زیر ${int(c.lang)}٪) را ضعیف و ${pct(share("both"))} هر دو را قوی زده بودند. این الگو در دو سال اخیر عوض شده است: سهم گروه «هر دو ضعیف» از ${pct(early("neither"))} در ۱۴۰۰ تا ۱۴۰۳ به ${pct(late("neither"))} در ۱۴۰۴ و ۱۴۰۵ رسید و سهم «هر دو قوی» از ${pct(early("both"))} به ${pct(late("both"))} تغییر کرد.`;

  return envelope({
    slug,
    title,
    summary: `رتبه‌های ${band} ارشد مهندسی کامپیوتر را بر اساس قوی یا ضعیف بودن ریاضی و زبان به چهار نوع کارنامه تقسیم کردیم: سهم هر نوع، رتبه و درصدهایش و تغییرش در ۱۴۰۰ تا ۱۴۰۵.`,
    answer,
    blocks,
    tags: ["ریاضی", "زبان", "تحلیل داده"],
    seoTitle,
    seoDescription: `رتبه‌های ${band} ارشد مهندسی کامپیوتر چه نوع کارنامه‌ای دارند؟ چهار نوع بر اساس ریاضی و زبان، سهم و درصدهای هر نوع و تغییر ۱۴۰۰ تا ۱۴۰۵.`,
    claim: `سهم و میانه‌های چهار نوع کارنامه در رتبه‌های ${band}`,
    validity: { exam_year: 1406, time_sensitive: true, source_checked_at: "2026-09-29T00:00:00.000Z", review_due_at: "2026-12-15T00:00:00.000Z" },
  });
}
