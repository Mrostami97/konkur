// Builds one "what does rank ~X of the master's computer engineering exam look
// like" data article from analysis/rank_window_stats.json (aggregates of report
// cards, set 1277, free quota; band = best in-quota rank over the four codes;
// groups >= 10, category counts >= 5). Weighted averages are from the public
// rank model (GPA 17.5).
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const STATS = JSON.parse(readFileSync(fileURLToPath(new URL("../analysis/rank_window_stats.json", import.meta.url)), "utf8"));
const FA = "۰۱۲۳۴۵۶۷۸۹";
const fa = (v) => String(v).replace(/\d/g, (d) => FA[d]).replace(/\./g, "٫");
const int = (v) => fa(Math.round(v));
const dec = (v) => fa(v.toFixed(1));
const pct = (v) => `${int(v)}٪`;
const text = (t) => ({ type: "text", text: t });
const h2 = (t) => ({ type: "heading", level: 2, text: t });
const h3 = (t) => ({ type: "heading", level: 3, text: t });
const NAMES = ["زبان", "ریاضی", "نظریه و سیگنال", "داده‌ساختار، الگوریتم و هوش", "منطقی و معماری", "سیستم عامل، شبکه و پایگاه داده"];
const UNI = { "صنعتی شریف": "شریف", "تهران": "دانشگاه تهران", "امیرکبیر": "امیرکبیر", "علم و صنعت": "علم و صنعت", "شهید بهشتی": "شهید بهشتی", "خواجه‌نصیر": "خواجه‌نصیر", "تربیت مدرس": "تربیت مدرس", "فردوسی مشهد": "فردوسی مشهد", "خوارزمی": "خوارزمی", "صنعتی اصفهان": "صنعتی اصفهان", "الزهرا": "الزهرا", "تبریز": "دانشگاه تبریز", "دانشگاه اصفهان": "دانشگاه اصفهان", "مالک اشتر": "مالک اشتر", "شیراز": "دانشگاه شیراز" };
const uni = (u) => UNI[u] || u;
const CODE = { 1: "شبکه و امنیت", 2: "هوش مصنوعی", 3: "معماری", 4: "نرم‌افزار و بقیه" };
const list = (obj) => Object.entries(obj).sort((a, b) => b[1] - a[1]);

export function rankWindowArticle({ key, slug, rank, note, lessons = [], faq = [] }) {
  const d = STATS[key];
  const { lo, hi, center } = d;
  const win = `${int(lo)} تا ${int(hi)}`;
  const blocks = [];
  const yrsN = Object.entries(d.byYear).filter(([, n]) => n);

  const openTemplates = [
    `اگر می‌خواهی بدانی یک کارنامهٔ حدود رتبهٔ ${int(rank)} در کنکور ارشد مهندسی کامپیوتر چه درصدهایی داشته و به کدام دانشگاه‌ها رسیده است، بهترین مرجع، کارنامه‌های واقعی سال‌های گذشته است. در این صفحه ${int(d.n)} کارنامهٔ سهمیهٔ آزاد از سال‌های ۱۴۰۰ تا ۱۴۰۵ را بررسی کرده‌ایم که بهترین رتبهٔ آن‌ها در میان چهار کد ضریب در بازهٔ ${win} بوده است.`,
    `رسیدن به رتبهٔ حدود ${int(rank)} در ارشد مهندسی کامپیوتر دقیقاً چه کارنامه‌ای می‌خواهد و چه انتخاب‌هایی پیش رویت می‌گذارد؟ برای پاسخ دقیق، ${int(d.n)} کارنامهٔ واقعی سهمیهٔ آزاد از کنکورهای ۱۴۰۰ تا ۱۴۰۵ را که بهترین رتبهٔ آن‌ها بین ${win} بوده کنار هم گذاشته‌ایم.`,
    `خیلی از داوطلب‌ها رتبهٔ ${int(rank)} را هدف می‌گیرند، اما تصویر روشنی از درصدهای لازم و دانشگاه‌های در دسترس این رتبه ندارند. در این تحلیل، از روی ${int(d.n)} کارنامهٔ واقعی سهمیهٔ آزاد (سال‌های ۱۴۰۰ تا ۱۴۰۵) با بهترین رتبهٔ ${win}، الگوی درصدها و قبولی‌های این بازه را استخراج کرده‌ایم.`,
    `در این صفحه سراغ کارنامهٔ داوطلب‌هایی رفته‌ایم که در کنکور ارشد مهندسی کامپیوتر (مجموعهٔ ۱۲۷۷) به بهترین رتبهٔ بین ${win} رسیده‌اند. این آمار از ${int(d.n)} کارنامهٔ سهمیهٔ آزاد در سال‌های ۱۴۰۰ تا ۱۴۰۵ به دست آمده و نشان می‌دهد برای رتبهٔ حدود ${int(rank)} چه ترکیبی از درصدها و معدل رایج بوده است.`,
  ];
  const rankIdx = [10, 20, 50, 100, 200, 300, 500, 1000].indexOf(rank);
  blocks.push(text(openTemplates[(rankIdx >= 0 ? rankIdx : 0) % openTemplates.length]));
  blocks.push(text(
    `این ${int(d.n)} کارنامه مربوط به سال‌های ${yrsN.map(([y, n]) => `${fa(y)} (${int(n)} کارنامه)`).join("، ")} هستند. برای حفظ اعتبار آماری، فقط آمار تجمیعی گزارش شده است و تنها گروه‌هایی با دست‌کم ۱۰ کارنامه و دانشگاه‌ها یا گرایش‌هایی با حداقل ۵ قبولی در جدول‌ها آمده‌اند.`,
  ));

  blocks.push(h2(`میانگین وزنی لازم برای رتبهٔ ${int(center)} در هر سال`));
  blocks.push(text("جدول زیر بر پایهٔ مدل ابزار تخمین رتبه و با فرض معدل ۱۷٫۵ محاسبه شده است و نشان می‌دهد در هر سال چه میانگین وزنی برای رسیدن به رتبهٔ میانی این بازه کافی بوده است. خط تیره (—) یعنی آن رتبه در دامنهٔ کارنامه‌های ثبت‌شدهٔ همان سال قرار نداشته است."));
  const years = ["1400", "1401", "1402", "1403", "1404", "1405"];
  blocks.push({
    type: "table",
    headers: ["کد ضریب", ...years.map(fa)],
    rows: [["هوش مصنوعی", ...years.map((y) => (d.need["2"][y] == null ? "—" : pct(d.need["2"][y])))], ["نرم‌افزار", ...years.map((y) => (d.need["4"][y] == null ? "—" : pct(d.need["4"][y])))]],
  });
  blocks.push(text("فراموش نکن که ضرایب کنکور ۱۴۰۶ تغییر کرده است (زبان ۱، ریاضی ۲ و بستهٔ تخصصی ۴). بنابراین برای تخمین دقیق سال جدید، درصدهایت را مستقیم در ابزار تخمین رتبه وارد کن."));

  blocks.push(h2(`الگوی درصدها در رتبه‌های ${win}`));
  blocks.push(text("در جدول زیر، میانهٔ درصد هر درس را در کنار بازهٔ میانی (از چارک اول تا چارک سوم) می‌بینی تا هم حد وسط و هم پراکندگی واقعی کارنامه‌ها مشخص باشد."));
  const rows = NAMES.map((n, i) => [n, pct(d.box[i][1]), `${int(d.box[i][0])} تا ${int(d.box[i][2])}٪`]);
  rows.push(["میانگین چهار تخصصی", pct(d.spec[1]), `${int(d.spec[0])} تا ${int(d.spec[2])}٪`]);
  rows.push(["معدل", dec(d.gpa[1]), `${dec(d.gpa[0])} تا ${dec(d.gpa[2])}`]);
  blocks.push({ type: "table", headers: ["درس", "میانه", "نیمهٔ وسط"], rows });
  blocks.push(text(
    `در این بازه، ${pct(100 * d.zeroMath)} از کارنامه‌ها ریاضی صفر یا منفی و ${pct(100 * d.zeroLang)} زبان صفر یا منفی داشته‌اند. همچنین ${pct(100 * d.ge19)} معدل ۱۹ یا بالاتر و ${pct(100 * d.lt16)} معدل زیر ۱۶ ثبت کرده‌اند. ${note}`,
  ));

  const codes = list(d.bestCode);
  const few = (n) => (n < 5 ? "کمتر از ۵" : int(n));
  const py = Object.entries(d.perYear || {});
  if (py.length) {
    blocks.push(h2(`روند کارنامهٔ رتبه‌های ${win} به تفکیک سال`));
    blocks.push(text("در سال‌هایی که دست‌کم ۱۰ کارنامه در این بازه داشته‌ایم، میانهٔ میانگین چهار درس تخصصی، ریاضی، زبان و معدل به‌صورت زیر بوده است:"));
    blocks.push({ type: "table", headers: ["سال", "تعداد", "میانگین چهار تخصصی", "ریاضی", "زبان", "معدل"], rows: py.map(([y, [n, sp, m, l, g]]) => [fa(y), int(n), pct(sp), pct(m), pct(l), dec(g)]) });
  }
  if (d.net1404) {
    const T = [25, 20, 10, 20, 20, 20];
    blocks.push(h2(`تعداد تست خالص رتبه‌های ${win} در ۱۴۰۴`));
    blocks.push(text(`در جدول زیر میانهٔ تست خالص (پاسخ درست منهای یک‌سوم غلط) هر درس را از روی ${int(d.net1404[0])} کارنامهٔ سال ۱۴۰۴ این بازه می‌بینی. چون میانهٔ هر درس جداگانه حساب شده، جمع این عددها برابر میانهٔ کل دفترچه نیست و هر سطر را باید مستقل خواند.`));
    blocks.push({ type: "table", headers: ["درس", "تعداد تست", "میانهٔ تست خالص"], rows: NAMES.map((n, i) => [n, int(T[i]), fa(d.net1404[1][i].toFixed(1))]) });
  }
  if (d.early && d.late) {
    blocks.push(h2("این بازه در سال‌های اخیر چه تغییری کرده است؟"));
    blocks.push(text("اگر ریاضی ۱۵٪ به بالا و زبان ۳۰٪ به بالا را به‌عنوان عملکرد قوی در نظر بگیریم، ترکیب کارنامه‌های این بازه از ۱۴۰۰ تا ۱۴۰۳ نسبت به ۱۴۰۴ و ۱۴۰۵ تغییر محسوسی کرده است:"));
    blocks.push({ type: "table", headers: ["دوره", "تعداد کارنامه", "ریاضی و زبان هر دو قوی", "ریاضی و زبان هر دو ضعیف"], rows: [["۱۴۰۰ تا ۱۴۰۳", d.early], ["۱۴۰۴ و ۱۴۰۵", d.late]].map(([l, [n, b, ne]]) => [l, int(n), `${few(b)}${b >= 5 ? ` (${pct((100 * b) / n)})` : ""}`, `${few(ne)}${ne >= 5 ? ` (${pct((100 * ne) / n)})` : ""}`]) });
  }

  blocks.push(h2("کدام کد ضریب بیشترین بهترین رتبه را ساخت؟"));
  blocks.push(text("هر کارنامه در سال‌های ۱۴۰۰ تا ۱۴۰۵ چهار رتبهٔ مجزا برای چهار کد ضریب داشته است. جدول زیر نشان می‌دهد داوطلبان این بازه بیشتر در کدام کد به بهترین رتبهٔ خود رسیده‌اند:"));
  blocks.push({ type: "table", headers: ["کد ضریب", "تعداد کارنامه", "سهم"], rows: codes.map(([c, n]) => [CODE[c], int(n), pct((100 * n) / d.n)]) });

  const unis = list(d.admUni), progs = list(d.admProg), pairs = list(d.admPairs);
  if (unis.length) {
    blocks.push(h2("این رتبه‌ها کجا قبول شدند؟"));
    blocks.push(text(
      `از میان ${int(d.admN)} کارنامهٔ قبولی روزانهٔ سهمیهٔ آزاد که رتبهٔ آن‌ها در کد همان گرایش بین ${win} بود، توزیع دانشگاه‌ها و گرایش‌ها را در جدول‌های زیر آورده‌ایم (فقط مواردی با دست‌کم ۵ قبولی). توجه کن که اینجا رتبهٔ کد همان گرایش قبول‌شده ملاک است، نه لزوماً بهترین رتبهٔ کل کارنامه.`,
    ));
    blocks.push({ type: "table", headers: ["دانشگاه", "تعداد قبولی"], rows: unis.map(([u, n]) => [uni(u), int(n)]) });
    if (progs.length) blocks.push({ type: "table", headers: ["گرایش", "تعداد قبولی"], rows: progs.map(([p, n]) => [p, int(n)]) });
    if (pairs.length) {
      blocks.push(text("پرتکرارترین ترکیب‌های گرایش و دانشگاه در این بازهٔ رتبه به‌شرح زیر بوده است:"));
      blocks.push({ type: "table", headers: ["گرایش", "دانشگاه", "تعداد قبولی"], rows: pairs.map(([k, n]) => { const [p, u] = k.split("|"); return [p, uni(u), int(n)]; }) });
    }
    blocks.push(text("البته این آمار فقط از کارنامه‌های منتشرشده استخراج شده است. چون همهٔ قبول‌شده‌ها کارنامه‌شان را به اشتراک نمی‌گذارند و ظرفیت دانشگاه‌ها هر سال تغییر می‌کند، این فهرست را به‌عنوان تصویر واقعی بازار رقابت بخوان، نه لیست کامل قبولی‌ها."));
  }

  if (lessons.length) { blocks.push(h2(`اگر هدفت رتبهٔ ${int(rank)} است`)); for (const p of lessons) blocks.push(text(p)); }

  blocks.push(h2("پرسش‌های پرتکرار"));
  for (const [q, a] of faq) { blocks.push(h3(q)); blocks.push(text(a)); }
  blocks.push(h3(`رتبهٔ ${int(rank)} ارشد کامپیوتر به چند درصد نیاز دارد؟`));
  blocks.push(text(`میانهٔ میانگین چهار درس تخصصی در رتبه‌های ${win} حدود ${pct(d.spec[1])} بوده است (بازهٔ میانی از ${int(d.spec[0])} تا ${int(d.spec[2])}٪). اگر بخواهی میانگین وزنی کل را ببینی، در سال ۱۴۰۴ با معدل ۱۷٫۵ در کد هوش مصنوعی حدود ${pct(d.need["2"]["1404"] ?? 0)} لازم بود${d.need["2"]["1404"] == null ? "؛ البته آن سال این رتبه در دامنهٔ داده‌های ما قرار نداشت" : ""}.`));
  blocks.push(h3(`با رتبهٔ ${int(rank)} کدام دانشگاه‌ها در دسترس‌اند؟`));
  blocks.push(text(unis.length
    ? `در کارنامه‌های قبولی این بازه، بیشترین سهم به ${unis.slice(0, 3).map(([u, n]) => `${uni(u)} (${int(n)} کارنامه)`).join("، ")} تعلق داشته است. البته بین گرایش‌های هر دانشگاه فاصلهٔ زیادی هست که جزئیاتش در جدول بالا آمده است.`
    : "در این بازهٔ رتبه، دانشگاهی با دست‌کم ۵ کارنامهٔ قبولی ثبت‌شده نداریم."));
  blocks.push(h3(`معدل داوطلبان در رتبه‌های ${win} چقدر بوده است؟`));
  blocks.push(text(`میانهٔ معدل کارنامه‌های این بازه برابر ${dec(d.gpa[1])} بوده و نیمی از داوطلبان معدلی بین ${dec(d.gpa[0])} تا ${dec(d.gpa[2])} داشته‌اند.`));
  blocks.push(h3(`آیا با ریاضی صفر می‌شود به رتبهٔ ${int(rank)} رسید؟`));
  blocks.push(text(`در سال‌های ۱۴۰۰ تا ۱۴۰۵، حدود ${pct(100 * d.zeroMath)} از کارنامه‌های این بازه ریاضی صفر یا منفی داشتند. اما با افزایش ضریب ریاضی به ۲ از ۷ در کنکور ۱۴۰۶، نباید این آمار را مستقیم به آزمون پیشِ رو تعمیم داد.`));
  blocks.push(h3(`رتبهٔ ${int(rank)} در کدام کد ضریب بیشتر به دست آمده است؟`));
  blocks.push(text(`بیشترین تعداد بهترین رتبه در این بازه مربوط به کد ${CODE[codes[0][0]]} بوده است (${int(codes[0][1])} از ${int(d.n)} کارنامه، معادل ${pct((100 * codes[0][1]) / d.n)}) و پس از آن کد ${CODE[codes[1][0]]} با ${int(codes[1][1])} کارنامه قرار دارد. بهترین کد هر فرد به درس‌های نقطهٔ قوت او بستگی دارد و ابزار تخمین رتبه، هر چهار کد را هم‌زمان برایت حساب می‌کند.`));
  blocks.push(h3("این آمار بر پایهٔ چند کارنامه به دست آمده است؟"));
  blocks.push(text(`در مجموع ${int(d.n)} کارنامه با بهترین رتبهٔ ${win} تحلیل شده است که به تفکیک سال شامل ${yrsN.map(([y, n]) => `${int(n)} کارنامه در ${fa(y)}`).join("، ")} می‌شود.`));

  const RANK_SERIES = [10, 20, 50, 100, 200, 300, 500, 1000];
  const rankIndex = RANK_SERIES.indexOf(rank);
  const neighborRanks = [
    ...(rankIndex > 0 ? [RANK_SERIES[rankIndex - 1]] : []),
    ...(rankIndex >= 0 && rankIndex < RANK_SERIES.length - 1 ? [RANK_SERIES[rankIndex + 1]] : []),
  ];

  blocks.push(h2("قدم بعدی"));
  blocks.push(text(`برای اینکه ببینی الان چقدر با رتبهٔ ${int(rank)} فاصله داری، درصدهای آخرین آزمون آزمایشی‌ات را در ابزار تخمین رتبه وارد کن و با جدول‌های بالا مقایسه کن. اگر هم برای بستن این فاصله نیاز به برنامهٔ شخصی داری، در بخش مشاوره کنارت هستیم.`));
  blocks.push({
    type: "link_group",
    items: [
      { label: "ابزار تخمین رتبهٔ ارشد مهندسی کامپیوتر", href: "/rank-calculator/master-computer-engineering" },
      ...neighborRanks.map((r) => ({ label: `کارنامه و قبولی‌های رتبهٔ ${int(r)}`, href: `/articles/master-computer-rank-${r}-report-card` })),
      { label: "رتبهٔ زیر ۱۰۰ چند درصد می‌خواهد؟", href: "/articles/top-rank-percentages" },
      { label: "برای هر رتبه چند تست خالص لازم است؟", href: "/articles/net-tests-per-rank" },
      { label: "رتبهٔ قبولی ارشد کامپیوتر به تفکیک دانشگاه", href: "/articles/admitted-ranks-by-university" },
      { label: "کدام کد ضریب بهتر است؟", href: "/articles/coefficient-codes-explained" },
      { label: "مشاوره", href: "/consultations" },
    ],
  });

  const topU = unis.slice(0, 3).map(([u]) => uni(u)).join("، ");
  const answer = `در ${int(d.n)} کارنامهٔ سهمیهٔ آزاد ارشد مهندسی کامپیوتر با رتبهٔ ${win}، میانهٔ میانگین چهار درس تخصصی برابر ${pct(d.spec[1])}، ریاضی ${pct(d.box[1][1])}، زبان ${pct(d.box[0][1])} و معدل ${dec(d.gpa[1])} بوده است. در این میان، ${pct(100 * d.zeroMath)} ریاضی را صفر یا منفی زده بودند.${unis.length ? ` بیشترین قبولی‌های ثبت‌شده در این بازه متعلق به ${topU} بوده است.` : ""}`;

  return {
    schema_version: "article.v2",
    external_id: `kunkurcomputer-data-${slug}`,
    content_type: "article",
    title: `رتبهٔ ${int(rank)} ارشد کامپیوتر (رتبه‌های ${win}): کارنامه و دانشگاه‌های قبولی`,
    slug,
    summary: `کارنامهٔ معمول رتبه‌های ${win} ارشد مهندسی کامپیوتر، میانگین وزنی لازم در هر سال و دانشگاه‌ها و گرایش‌هایی که این رتبه‌ها در آن‌ها قبول شدند؛ از ${int(d.n)} کارنامهٔ ۱۴۰۰ تا ۱۴۰۵.`,
    quick_answer: answer,
    content_blocks: blocks,
    taxonomy: { major: ["کامپیوتر و IT"], tags: ["کارنامه و رتبه", "رتبهٔ قبولی", "تحلیل داده"], degrees: ["master"], fields: ["کامپیوتر و IT"], subject_codes: [], topic_codes: [] },
    seo: {
      title: `رتبهٔ ${int(rank)} ارشد کامپیوتر: کارنامه و دانشگاه قبولی`,
      description: `رتبهٔ ${int(rank)} ارشد مهندسی کامپیوتر چند درصد است و کجا قبول می‌شود؟ کارنامهٔ معمول رتبه‌های ${win}، میانگین وزنی هر سال و دانشگاه‌های قبولی.`,
    },
    validity: { exam_year: 1406, time_sensitive: false },
    sources: [
      {
        source_external_id: "editorial-source-08110ffe99548a591190",
        relation: "SUPPORTS",
        locator: "کارنامه‌های ارشد مهندسی کامپیوتر ۱۴۰۰ تا ۱۴۰۵ کانال Konkur_answer و کارنامه‌های عمومی؛ فقط آمار تجمیعی",
        claim: `کارنامهٔ معمول و قبولی‌های رتبه‌های ${win} در سهمیهٔ آزاد`,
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
