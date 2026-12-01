// Builds "rank by percentage of one box" data articles (specialised package,
// maths, language) from analysis/metric_stats.json: set 1277, free quota, 1403
// and 1404 cards with best in-quota rank <= 3000; groups >= 10.
import { int, pct, text, h2, h3, LINKS, envelope, SRC_1406, load } from "./fmt.mjs";

const S = load("../analysis/metric_stats.json", import.meta.url);

export function metricArticle({ key, slug, name, seoName, subjectCodes = [], bandLabels, intro, note, y1406, faqLead, lessons = [], faq = [] }) {
  const rows = S[key];
  const ok = rows.map((r, i) => ({ ...r, label: bandLabels[i] })).filter((r) => r.rank);
  const small = rows.map((r, i) => ({ ...r, label: bandLabels[i] })).filter((r) => !r.rank);
  const first = ok[0], last = ok[ok.length - 1];
  const fmtRank = (r) => `${int(r.rank[0])} تا ${int(r.rank[2])}`;
  const blocks = [];

  blocks.push(text(intro));
  blocks.push(text(
    `این آمار از روی ${int(S.n)} کارنامهٔ سهمیهٔ آزاد ارشد مهندسی کامپیوتر (مجموعهٔ ۱۲۷۷) در سال‌های ۱۴۰۳ (${int(S.byYear["1403"])} کارنامه) و ۱۴۰۴ (${int(S.byYear["1404"])} کارنامه) با بهترین رتبهٔ ۳۰۰۰ یا بهتر استخراج شده است. دلیل انتخاب این دو سال، مشخص بودن تعداد تست‌ها و شباهت بیشتر ساختار آن‌ها به ۱۴۰۶ است. در اینجا «درصد تخصصی» به میانگین چهار بخش تخصصی با وزن تعداد تست همان سال اشاره دارد و فقط گروه‌هایی با دست‌کم ۱۰ کارنامه گزارش شده‌اند.`,
  ));
  blocks.push(text("پیش از خواندن جدول‌ها یک نکته را در نظر بگیر: این کارنامه‌ها بیشتر متعلق به داوطلبانی هستند که رتبهٔ خوبی گرفته و کارنامه‌شان را منتشر کرده‌اند. بنابراین این عددها ترتیب و نسبت میان گروه‌ها را نشان می‌دهند، نه احتمال قطعی قبولی؛ و چون درصد درس‌ها معمولاً با هم بالا و پایین می‌روند، هر رابطه نشان‌دهندهٔ همبستگی است، نه اثر مستقل یک درس به‌تنهایی."));

  blocks.push(h2(`رتبه به‌ازای درصد ${name}`));
  blocks.push(text(`کارنامه‌ها را بر اساس درصد ${name} دسته‌بندی کرده‌ایم و میانهٔ بهترین رتبهٔ هر گروه را آورده‌ایم. دو ستون آخر نیز میانهٔ دو بستهٔ دیگر را نشان می‌دهند تا ببینی هر گروه در سایر درس‌ها چه وضعیتی داشته است:`));
  blocks.push({
    type: "table",
    headers: [`درصد ${name}`, "تعداد کارنامه", "میانهٔ بهترین رتبه", "نیمهٔ وسط رتبه", "میانهٔ تخصصی", "میانهٔ ریاضی", "میانهٔ زبان"],
    rows: ok.map((r) => [r.label, int(r.n), int(r.rank[1]), fmtRank(r), pct(r.spec), pct(r.math), pct(r.lang)]),
  });
  if (small.length) blocks.push(text(`گروه‌های ${small.map((r) => `«${r.label}» (${int(r.n)} کارنامه)`).join(" و ")} کمتر از ۱۰ کارنامه داشتند و برای حفظ دقت آماری در جدول نیامده‌اند.`));
  blocks.push(text(note));

  const yr = rows.map((r, i) => ({ ...r, label: bandLabels[i] })).filter((r) => r.y1403 && (r.y1403[1] != null || r.y1404[1] != null));
  if (yr.length) {
    blocks.push(h2(`مقایسهٔ همان درصد ${name} در ۱۴۰۳ و ۱۴۰۴`));
    blocks.push(text("در جدول زیر میانهٔ بهترین رتبهٔ هر بازه را به تفکیک دو سال ۱۴۰۳ و ۱۴۰۴ می‌بینی. خط تیره (—) به‌معنای داشتن کمتر از ۱۰ کارنامه در آن سال است:"));
    blocks.push({ type: "table", headers: [`درصد ${name}`, "۱۴۰۳: تعداد", "۱۴۰۳: میانهٔ رتبه", "۱۴۰۴: تعداد", "۱۴۰۴: میانهٔ رتبه"], rows: yr.map((r) => [r.label, int(r.y1403[0]), r.y1403[1] == null ? "—" : int(r.y1403[1]), int(r.y1404[0]), r.y1404[1] == null ? "—" : int(r.y1404[1])]) });
  }
  if (lessons.length) { blocks.push(h2("این جدول‌ها چه می‌گویند؟")); for (const p of lessons) blocks.push(text(p)); }

  blocks.push(h2("چطور از این جدول استفاده کنی؟"));
  blocks.push(text(`• درصد ${name} آزمون‌های آزمایشی‌ات را پیدا کن و ردیف متناظرش را بخوان؛ حتماً به ستون «نیمهٔ وسط» دقت کن، نه فقط به عدد میانه.
• دو ستون آخر را هم بررسی کن: اگر در درس‌های دیگر از میانهٔ آن ردیف عقب‌تری، رتبهٔ واقعی‌ات معمولاً پایین‌تر از میانه قرار می‌گیرد.
• عددهای این جدول مربوط به ساختار پیش از ۱۴۰۶ هستند و با تغییر ضرایب ۱۴۰۶ نباید مستقیم مقایسه شوند.
• برای برآورد دقیق‌تر با ترکیب هر شش درصد و معدل خودت، سراغ ابزار تخمین رتبه برو.`));
  blocks.push(h2("در ۱۴۰۶ چه چیزی عوض می‌شود؟"));
  blocks.push(text(y1406));

  blocks.push(h2("پرسش‌های پرتکرار"));
  blocks.push(h3(faqLead.q1));
  blocks.push(text(faqLead.a1));
  for (const [q, a] of faq) { blocks.push(h3(q)); blocks.push(text(a)); }
  blocks.push(h3(`با ${faqLead.lowLabel} معمولاً چه رتبه‌ای به دست می‌آمد؟`));
  blocks.push(text(`در کارنامه‌های دستهٔ «${first.label}»، میانهٔ بهترین رتبه برابر ${int(first.rank[1])} بوده و بازهٔ میانی از ${fmtRank(first)} کشیده شده است (${int(first.n)} کارنامه).`));
  blocks.push(h3(`با ${faqLead.highLabel} چه رتبه‌ای به دست می‌آمد؟`));
  blocks.push(text(`در کارنامه‌های دستهٔ «${last.label}»، میانهٔ بهترین رتبه برابر ${int(last.rank[1])} بوده و بازهٔ میانی بین ${fmtRank(last)} قرار داشته است (${int(last.n)} کارنامه).`));
  blocks.push(h3("آیا این رابطه به‌معنای اثر مستقل یک درس است؟"));
  blocks.push(text("نه، داوطلبانی که در یک درس درصد بالاتری می‌زنند معمولاً در بقیهٔ درس‌ها هم عملکرد بهتری دارند. به همین دلیل در جدول بالا میانهٔ دو بستهٔ دیگر را هم کنارش آورده‌ایم."));
  blocks.push(h3("آیا این جدول نمایندهٔ همهٔ شرکت‌کنندگان کنکور است؟"));
  blocks.push(text("نه؛ این نمونه فقط شامل کارنامه‌های منتشرشده با رتبهٔ ۳۰۰۰ یا بهتر است و نمی‌توان از روی آن احتمال قطعی رتبه یا قبولی را برای همهٔ داوطلبان حساب کرد."));
  blocks.push(h3("مبنای آماری این جدول چند کارنامه بوده است؟"));
  blocks.push(text(`این آمار بر پایهٔ ${int(S.n)} کارنامه از دو سال ۱۴۰۳ و ۱۴۰۴ تهیه شده و کوچک‌ترین گروه جدول دست‌کم ${int(Math.min(...ok.map((r) => r.n)))} کارنامه داشته است.`));

  blocks.push(h2("قدم بعدی"));
  blocks.push(text(`درصدهای آزمون آزمایشی‌ات را در ابزار تخمین رتبه وارد کن تا اثر هم‌زمان ${name} و سایر درس‌ها را ببینی. اگر می‌خواهی دقیق‌تر بدانی کدام درس بیشترین بازده را برای ارتقای رتبه‌ات دارد، در بخش مشاوره کنارت هستیم.`));
  blocks.push({ type: "link_group", items: [LINKS.calc, LINKS.value, LINKS.skip, LINKS.top, LINKS.net, LINKS.consult] });

  const answer = `در کارنامه‌های ۱۴۰۳ و ۱۴۰۴ ارشد کامپیوتر، میانهٔ بهترین رتبهٔ داوطلبان دستهٔ «${first.label}» در ${name} برابر ${int(first.rank[1])} و دستهٔ «${last.label}» برابر ${int(last.rank[1])} بوده است. ${answerTail(key, ok)} این آمار فقط از کارنامه‌های منتشرشده به دست آمده و همبستگی را نشان می‌دهد، نه اثر مستقل یک درس.`;

  return envelope({
    slug,
    title: `رتبه به‌ازای درصد ${name} در ارشد کامپیوتر: ${int(S.n)} کارنامه ۱۴۰۳ و ۱۴۰۴`,
    summary: `کارنامه‌های ۱۴۰۳ و ۱۴۰۴ ارشد مهندسی کامپیوتر را بر اساس درصد ${name} دسته‌بندی کردیم و میانهٔ رتبه و درصد دو درس دیگر هر دسته را آوردیم.`,
    answer,
    blocks,
    tags: [name, "تحلیل داده"],
    subjectCodes,
    seoTitle: `رتبه به‌ازای درصد ${seoName || name}: ارشد کامپیوتر`,
    seoDescription: `با چند درصد ${name} چه رتبه‌ای در ارشد کامپیوتر می‌آوردند؟ میانهٔ رتبه و نیمهٔ وسط هر دسته از ${int(S.n)} کارنامهٔ ۱۴۰۳ و ۱۴۰۴.`,
    claim: `میانهٔ رتبهٔ کارنامه‌ها به تفکیک درصد ${name}`,
    extraSources: [SRC_1406],
    validity: { exam_year: 1406, time_sensitive: true, source_checked_at: "2026-09-29T00:00:00.000Z", review_due_at: "2026-12-15T00:00:00.000Z" },
  });
}

function answerTail(key, ok) {
  const mid = ok[Math.floor(ok.length / 2)];
  if (key === "spec") return "هر ۱۰ واحد درصد تخصصی رتبه را حدود ۲ تا ۴ برابر بهتر می‌کرد.";
  if (key === "math") return "این گروه‌ها در زبان و تخصصی هم فرق داشتند، پس همهٔ فاصله به ریاضی برنمی‌گردد.";
  return "رابطهٔ زبان با رتبه در این دو سال ضعیف و تا حدی غیریکنواخت بود.";
}
