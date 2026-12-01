// Builds one "coefficient code N of the master's computer engineering exam"
// data article from analysis/code_stats.json (aggregates of report cards, set
// 1277, 1400-1405; groups >= 10, category counts and medians >= 5).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const STATS = JSON.parse(readFileSync(fileURLToPath(new URL("../analysis/code_stats.json", import.meta.url)), "utf8"));
const FA = "۰۱۲۳۴۵۶۷۸۹";
const fa = (v) => String(v).replace(/\d/g, (d) => FA[d]).replace(/\./g, "٫");
const int = (v) => fa(Math.round(v));
const two = (v) => fa(v.toFixed(2));
const pct = (v) => `${int(v)}٪`;
const text = (t) => ({ type: "text", text: t });
const h2 = (t) => ({ type: "heading", level: 2, text: t });
const h3 = (t) => ({ type: "heading", level: 3, text: t });
const NAMES = ["زبان", "ریاضی", "نظریه و سیگنال", "داده‌ساختار، الگوریتم و هوش", "منطقی و معماری", "سیستم عامل، شبکه و پایگاه داده"];
const UNI = { "صنعتی شریف": "شریف", "تهران": "دانشگاه تهران", "امیرکبیر": "امیرکبیر", "علم و صنعت": "علم و صنعت", "شهید بهشتی": "شهید بهشتی", "خواجه‌نصیر": "خواجه‌نصیر", "تربیت مدرس": "تربیت مدرس", "فردوسی مشهد": "فردوسی مشهد", "خوارزمی": "خوارزمی", "صنعتی اصفهان": "صنعتی اصفهان", "الزهرا": "الزهرا", "تبریز": "دانشگاه تبریز", "دانشگاه اصفهان": "دانشگاه اصفهان", "مالک اشتر": "مالک اشتر", "شیراز": "دانشگاه شیراز", "آزاد علوم و تحقیقات": "آزاد علوم و تحقیقات", "امیرکبیر (واحد گرمسار)": "امیرکبیر (واحد گرمسار)" };
const uni = (u) => UNI[u] || u;
const BL = (b) => b.split("-").map(int).join(" تا ");

export function codeArticle({ code, slug, label, short, intro, note, lessons = [], faq = [] }) {
  const d = STATS[code];
  const W = d.weights, sumW = W.reduce((a, b) => a + b, 0);
  const share = (100 * d.nBest) / d.nTop;
  const blocks = [];
  const progs = Object.entries(d.admProg).sort((a, b) => a[1][1] - b[1][1]);
  const unis = Object.entries(d.admUni).sort((a, b) => a[1][1] - b[1][1]);

  blocks.push(text(intro));
  blocks.push(text(
    `این بررسی از روی ${int(d.nTop)} کارنامهٔ سهمیهٔ آزاد ارشد مهندسی کامپیوتر (مجموعهٔ ۱۲۷۷) در سال‌های ۱۴۰۰ تا ۱۴۰۵ با بهترین رتبهٔ ۳۰۰۰ یا بهتر و همچنین ${int(d.admTotal)} کارنامهٔ قبولی روزانه انجام شده است. منظور از «بهترین کد»، کدی است که کمترین عدد رتبه را به همان کارنامه داده است (و در حالت تساوی، کد با شمارهٔ کوچک‌تر). فقط آمار تجمیعی گزارش شده و گروه‌های کمتر از حد نصاب در جدول نیامده‌اند.`,
  ));

  blocks.push(h2(`وزن هر درس در ${short}`));
  blocks.push(text(`در کنکورهای ۱۴۰۰ تا ۱۴۰۵، میانگین وزنی این کد از ضرب درصد هر درس در ضریب زیر و تقسیم مجموع بر ${int(sumW)} به دست می‌آمد:`));
  blocks.push({ type: "table", headers: ["درس", "ضریب", "سهم از میانگین وزنی"], rows: NAMES.map((n, i) => [n, int(W[i]), pct((100 * W[i]) / sumW)]) });
  blocks.push(text("توجه کن که در ساختار رسمی ۱۴۰۶ این چهار کد جداگانه حذف شده‌اند و مجموعهٔ ۱۲۷۷ یک ترکیب واحد دارد (زبان ۱، ریاضیات ۲ و بستهٔ تخصصی ۴). بنابراین این تحلیل برای خواندن دقیق کارنامه‌ها و رتبه‌های سال‌های ۱۴۰۰ تا ۱۴۰۵ کاربرد دارد."));

  blocks.push(h2("چه کارنامه‌هایی در این کد بهترین رتبه را گرفته‌اند؟"));
  blocks.push(text(`برای ${int(d.nBest)} کارنامه از مجموع ${int(d.nTop)} کارنامه (${pct(share)})، بهترین رتبه در ${short} ثبت شده است. جدول زیر سهم این کد را در هر بازهٔ رتبه نشان می‌دهد:`));
  blocks.push({
    type: "table",
    headers: ["گروه رتبه", "کارنامه‌هایی که بهترین رتبه‌شان در این کد است", "کل کارنامه‌ها", "سهم"],
    rows: Object.entries(d.bandShare).map(([b, [n, t]]) => [BL(b), int(n), int(t), pct((100 * n) / t)]),
  });
  if (d.box) {
    blocks.push(text("برای دیدن تفاوت الگوی درصدها، میانهٔ کارنامه‌هایی را که بهترین رتبه‌شان در این کد بوده کنار سایر کارنامه‌ها گذاشته‌ایم:"));
    blocks.push({ type: "table", headers: ["درس", "بهترین کد همین است", "بقیه"], rows: NAMES.map((n, i) => [n, pct(d.box[i][1]), pct(d.boxOthers[i])]) });
  }
  blocks.push(text(note));

  if (d.byYear) {
    blocks.push(h2(`سهم ${short} به تفکیک سال`));
    blocks.push({ type: "table", headers: ["سال", "کارنامه‌هایی که بهترین رتبه‌شان در این کد است", "کل کارنامه‌ها", "سهم"], rows: Object.entries(d.byYear).map(([y, [n, t]]) => [fa(y), int(n), int(t), pct((100 * n) / t)]) });
  }
  const bc = Object.entries(d.bandCard || {});
  if (bc.length) {
    blocks.push(h2(`کارنامهٔ کسانی که ${short} بهترین کدشان بود`));
    blocks.push(text("در جدول زیر، میانهٔ درصد هر درس را برای داوطلبانی می‌بینی که بهترین رتبه‌شان در این کد رقم خورده است (فقط گروه‌هایی با دست‌کم ۱۰ کارنامه):"));
    blocks.push({ type: "table", headers: ["گروه رتبه", "تعداد", ...NAMES], rows: bc.map(([b, [n, ...p]]) => [BL(b), int(n), ...p.map(pct)]) });
  }
  const pc = Object.entries(d.progCard || {}).sort((a, b) => b[1][0] - a[1][0]);
  if (pc.length) {
    blocks.push(text("آمار قبول‌شده‌های همین کد به تفکیک گرایش (با دست‌کم ۱۰ کارنامه) نیز در جدول زیر آمده است:"));
    blocks.push({ type: "table", headers: ["گرایش", "تعداد", "میانگین چهار تخصصی", "ریاضی", "زبان"], rows: pc.map(([p, [n, sp, m, l]]) => [p, int(n), pct(sp), pct(m), pct(l)]) });
  }
  if (lessons.length) { blocks.push(h2(`${short} به کار چه کسی می‌آید؟`)); for (const p of lessons) blocks.push(text(p)); }

  blocks.push(h2("اگر این کد بهترین کدت نباشد چقدر عقب می‌افتی؟"));
  blocks.push(text(
    `نسبت رتبهٔ این کد به بهترین رتبهٔ همان کارنامه، به‌طور میانه ${two(d.ratio[1])} برابر بوده است (بازهٔ میانی ${two(d.ratio[0])} تا ${two(d.ratio[2])} برابر). در رتبه‌های زیر ۱۰۰ نیز این میانه به ${two(d.ratioTop100[1])} برابر می‌رسد (بازهٔ میانی ${two(d.ratioTop100[0])} تا ${two(d.ratioTop100[2])}). به زبان ساده، اگر بهترین رتبه‌ات ۱۰۰ بوده باشد، رتبهٔ این کد معمولاً حوالی ${int(100 * d.ratioTop100[1])} قرار می‌گرفت.`,
  ));

  blocks.push(h2("میانگین وزنی لازم برای رتبه‌های ۱۰۰، ۳۰۰ و ۱۰۰۰"));
  blocks.push(text("اعداد جدول زیر از مدل ابزار تخمین رتبه با فرض معدل ۱۷٫۵ استخراج شده‌اند. خط تیره (—) به‌معنای خارج بودن آن رتبه از دامنهٔ داده‌های همان سال است."));
  const yrs = ["1400", "1401", "1402", "1403", "1404", "1405"];
  blocks.push({
    type: "table",
    headers: ["رتبه", ...yrs.map(fa)],
    rows: Object.entries(d.need).map(([r, ys]) => [int(r), ...yrs.map((y) => (ys[y] == null ? "—" : pct(ys[y])))]),
  });

  blocks.push(h2("این کد به کدام گرایش‌ها و دانشگاه‌ها می‌رسد؟"));
  blocks.push(text(`از مجموع ${int(d.admTotal)} قبولی روزانهٔ سهمیهٔ آزاد، ${int(d.admN)} قبولی (${pct((100 * d.admN) / d.admTotal)}) از طریق همین کد انجام شده است. در دو جدول زیر، گرایش‌ها و دانشگاه‌هایی را می‌بینی که دست‌کم ۵ کارنامه داشته‌اند:`));
  blocks.push({ type: "table", headers: ["گرایش", "تعداد کارنامهٔ قبولی", "میانهٔ رتبهٔ قبولی"], rows: progs.map(([p, [n, m]]) => [p, int(n), int(m)]) });
  blocks.push({ type: "table", headers: ["دانشگاه", "تعداد کارنامهٔ قبولی", "میانهٔ رتبهٔ قبولی"], rows: unis.map(([u, [n, m]]) => [uni(u), int(n), int(m)]) });
  blocks.push(text("چون همهٔ رتبه‌های این بخش در همین کد و برای همین گرایش‌ها سنجیده شده‌اند، مقایسه بین دانشگاه‌ها معتبر است، اما نباید آن‌ها را مستقیم با رتبه‌های کدهای دیگر مقایسه کرد."));

  blocks.push(h2("پرسش‌های پرتکرار"));
  for (const [q, a] of faq) { blocks.push(h3(q)); blocks.push(text(a)); }
  blocks.push(h3(`ضریب ${int(code)} ارشد کامپیوتر برای کدام گرایش‌ها بود؟`));
  blocks.push(text(`این کد برای گرایش‌های ${progs.map(([p]) => p).join("، ")} به کار می‌رفت و ${int(d.admN)} قبولی روزانهٔ سهمیهٔ آزاد در داده‌های ما با همین کد ثبت شده است.`));
  blocks.push(h3(`وزن درس‌ها در کد ${int(code)} چطور تعریف می‌شد؟`));
  blocks.push(text(`در این کد ضریب زبان ${int(W[0])}، ریاضی ${int(W[1])}، نظریه و سیگنال ${int(W[2])}، داده‌ساختار و الگوریتم و هوش ${int(W[3])}، منطقی و معماری ${int(W[4])} و سیستم عامل و شبکه و پایگاه داده ${int(W[5])} بود (با مجموع ضرایب ${int(sumW)}).`));
  blocks.push(h3("چند درصد کارنامه‌ها بهترین رتبه‌شان را در این کد گرفته‌اند؟"));
  blocks.push(text(`در کل داده‌ها، ${pct(share)} کارنامه‌ها (${int(d.nBest)} از ${int(d.nTop)}) بهترین رتبه‌شان را در این کد به دست آورده‌اند. این سهم در میان رتبه‌های ۱ تا ۱۰۰ برابر ${pct((100 * d.bandShare["1-100"][0]) / d.bandShare["1-100"][1])} بوده است.`));
  blocks.push(h3(`برای رتبهٔ ۱۰۰ در کد ${int(code)} چه میانگین وزنی لازم بود؟`));
  blocks.push(text(`بر پایهٔ مدل ابزار تخمین رتبه با معدل ۱۷٫۵، در سال ۱۴۰۴ حدود ${pct(d.need["100"]["1404"])} و در سال ۱۴۰۳ حدود ${pct(d.need["100"]["1403"])} میانگین وزنی لازم بوده است.`));
  blocks.push(h3("اگر این کد بهترین کد من نباشد، رتبه‌ام چقدر بدتر می‌شود؟"));
  blocks.push(text(`به‌طور میانه، رتبه در این کد حدود ${two(d.ratio[1])} برابر بهترین رتبهٔ کارنامه بوده است. در میان رتبه‌های زیر ۱۰۰، این نسبت به‌طور میانه برابر ${two(d.ratioTop100[1])} ثبت شده است.`));
  blocks.push(h3("تکلیف این کد در کنکور ۱۴۰۶ چیست؟"));
  blocks.push(text("در جدول رسمی ۱۴۰۶، مجموعهٔ ۱۲۷۷ فقط یک ترکیب ضریب یکپارچه دارد و این چهار کد جداگانه حذف شده‌اند. در نتیجه، رتبهٔ همهٔ گرایش‌ها از روی همان ترکیب واحد محاسبه می‌شود."));

  const CODE_ORIENTATION_LINKS = {
    1: [
      { label: "رتبهٔ قبولی گرایش شبکه‌های کامپیوتری", href: "/articles/master-networks-admission-ranks" },
      { label: "رتبهٔ قبولی گرایش رایانش امن", href: "/articles/master-secure-computing-admission-ranks" },
    ],
    2: [{ label: "رتبهٔ قبولی گرایش هوش مصنوعی", href: "/articles/master-ai-admission-ranks" }],
    3: [{ label: "رتبهٔ قبولی گرایش معماری سیستم‌های کامپیوتری", href: "/articles/master-architecture-admission-ranks" }],
    4: [
      { label: "رتبهٔ قبولی گرایش مهندسی نرم‌افزار", href: "/articles/master-software-admission-ranks" },
      { label: "قبولی بیوانفورماتیک، الگوریتم و علم داده", href: "/articles/small-orientations-bioinformatics-algorithms-data-science" },
    ],
  };

  blocks.push(h2("قدم بعدی"));
  blocks.push(text(`درصدهای آزمون‌های آزمایشی‌ات را در ابزار تخمین رتبه وارد کن تا جایگاهت را در کنار ضرایب سال‌های گذشته و ساختار جدید ۱۴۰۶ ببینی. اگر برای انتخاب گرایش و چیدمان مطالعه نیاز به هم‌فکری داری، در بخش مشاوره همراه تو هستیم.`));
  blocks.push({
    type: "link_group",
    items: [
      { label: "ابزار تخمین رتبهٔ ارشد مهندسی کامپیوتر", href: "/rank-calculator/master-computer-engineering" },
      ...(CODE_ORIENTATION_LINKS[code] ?? []),
      { label: "کد ضریب ارشد کامپیوتر: کدام بهتر است؟", href: "/articles/coefficient-codes-explained" },
      { label: "گرایش‌های ارشد کامپیوتر", href: "/articles/master-computer-orientations" },
      { label: "رتبهٔ قبولی به تفکیک دانشگاه", href: "/articles/admitted-ranks-by-university" },
      { label: "تعداد تست و ضریب دروس", href: "/articles/questions-and-coefficients" },
      { label: "مشاوره", href: "/consultations" },
    ],
  });

  const answer = `کد ضریب ${int(code)} ارشد مهندسی کامپیوتر (${label}) در سال‌های ۱۴۰۰ تا ۱۴۰۵ وزن‌های ${W.map(int).join("، ")} را از زبان تا سیستم عامل، شبکه و پایگاه داده داشت (مجموع ${int(sumW)}). برای ${pct(share)} کارنامه‌ها بهترین رتبه در همین کد رقم خورد و ${int(d.admN)} قبولی روزانه با آن ثبت شد. در سال ۱۴۰۴، رتبهٔ ۱۰۰ این کد حدود ${pct(d.need["100"]["1404"])} میانگین وزنی می‌خواست.`;

  return {
    schema_version: "article.v2",
    external_id: `kunkurcomputer-data-${slug}`,
    content_type: "article",
    title: `کد ضریب ${int(code)} ارشد کامپیوتر (${label}): وزن دروس، رتبه و گرایش‌ها`,
    slug,
    summary: `کد ضریب ${int(code)} ارشد مهندسی کامپیوتر (${label}): وزن هر درس، سهم ${pct(share)} کارنامه‌هایی که این کد بهترینشان بود، میانگین وزنی هر رتبه و گرایش‌ها و دانشگاه‌های این کد (۱۴۰۰ تا ۱۴۰۵).`,
    quick_answer: answer,
    content_blocks: blocks,
    taxonomy: { major: ["کامپیوتر و IT"], tags: ["کد ضریب", "کارنامه و رتبه", "تحلیل داده"], degrees: ["master"], fields: ["کامپیوتر و IT"], subject_codes: [], topic_codes: [] },
    seo: {
      title: `کد ضریب ${int(code)} ارشد کامپیوتر: وزن دروس و رتبه`,
      description: `کد ضریب ${int(code)} ارشد مهندسی کامپیوتر (${label}): وزن هر درس، کدام کارنامه‌ها با آن بهتر می‌شوند، میانگین وزنی هر رتبه و گرایش‌ها؛ ۱۴۰۰ تا ۱۴۰۵.`,
    },
    validity: { exam_year: 1406, time_sensitive: false },
    sources: [
      {
        source_external_id: "editorial-source-08110ffe99548a591190",
        relation: "SUPPORTS",
        locator: "کارنامه‌های ارشد مهندسی کامپیوتر ۱۴۰۰ تا ۱۴۰۵ کانال Konkur_answer و کارنامه‌های عمومی؛ فقط آمار تجمیعی",
        claim: `وزن‌ها، سهم کارنامه‌ها و قبولی‌ها در کد ضریب ${int(code)}`,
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
