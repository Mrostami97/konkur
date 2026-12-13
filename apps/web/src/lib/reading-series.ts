import type { RelatedArticleCandidate } from "./related-articles";

export type ReadingSeries = {
  title: string;
  hint: string;
  links: { href: string; label: string; current: boolean }[];
};

const ranks = [10, 20, 50, 100, 200, 300, 500, 1000];
const subjects = [
  ["english", "زبان"],
  ["discrete-math", "ریاضی گسسته"],
  ["statistics", "آمار و احتمال"],
  ["data-structures-algorithms", "ساختمان داده و الگوریتم"],
  ["artificial-intelligence", "هوش مصنوعی"],
  ["digital-logic", "مدار منطقی"],
  ["computer-architecture", "معماری کامپیوتر"],
  ["operating-systems", "سیستم عامل"],
  ["automata", "نظریه زبان‌ها و ماشین‌ها"],
];
const number = (n: number) => n.toLocaleString("fa-IR", { useGrouping: false });

/** Destinations must be present in the public, unmerged catalog. */
export function readingSeries(current: string, articles: Pick<RelatedArticleCandidate, "slug" | "contentType">[]): ReadingSeries | null {
  const available = new Set(articles.filter((item) => item.contentType === "ARTICLE").map((item) => item.slug));
  const links: ReadingSeries["links"] = [];
  function add(slug: string, label: string) {
    if (available.has(slug)) links.push({ href: `/articles/${slug}`, label, current: slug === current });
  }

  if (["master-computer-admitted-ranks-full-table", "master-computer-rank-and-percentage-guide", "rank-300-to-1000-admissions",
    "admitted-ranks-by-university", "admission-percentages-by-university", "master-ai-admission-ranks",
    "small-orientations-bioinformatics-algorithms-data-science", "master-computer-sharif-admission",
    ...ranks.map((rank) => `master-computer-rank-${rank}-report-card`)].includes(current)) {
    for (const rank of ranks) add(`master-computer-rank-${rank}-report-card`, `رتبهٔ ${number(rank)}`);
    add("master-computer-admitted-ranks-full-table", "جدول قبولی دانشگاه‌ها");
    if (links.length < 2) return null;
    return {
      title: "کارنامه‌های ارشد کامپیوتر به تفکیک رتبه",
      hint: "نزدیک‌ترین رتبه را انتخاب کن تا درصدها و قبولی‌های همان بازه را ببینی.",
      links,
    };
  }

  for (const year of [1404, 1405]) {
    const prefix = `konkur-${year}-`;
    const overview = prefix + "computer-engineering-solutions";
    const analysis = `exam-${year}-analysis`;
    const subject = subjects.find(([key]) => current === prefix + key + "-solutions");
    if (current !== analysis && current !== overview && !subject) continue;
    if (subject) {
      const other = year === 1404 ? 1405 : 1404;
      add(`konkur-${other}-${subject[0]}-solutions`, `${subject[1]} ${number(other)}`);
    } else {
      for (const [slug, label] of subjects) add(prefix + slug + "-solutions", label);
    }
    add(overview, `همهٔ درس‌های ${number(year)}`);
    add(analysis, "تحلیل و کلید آزمون");
    if (links.length < 2) return null;
    return {
      title: subject ? `تمرین بیشتر برای ${subject[1]}` : `پاسخ تشریحی کنکور ارشد کامپیوتر ${number(year)} به تفکیک درس`,
      hint: subject ? "برای مقایسهٔ سؤال‌ها و مرور پاسخ‌ها، یکی از این بخش‌ها را انتخاب کن." : "برای دیدن راه‌حل سؤال‌ها درس مورد نظرت را انتخاب کن.",
      links,
    };
  }
  return null;
}
