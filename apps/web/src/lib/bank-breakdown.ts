export interface BankSubject { slug: string; title: string; count: number }

// Preserve usable touch targets while accounting for all questions in the bank.
export function bankBreakdown(subjects: BankSubject[]) {
  const ordered = subjects.filter(({ count }) => count > 0).sort((a, b) => b.count - a.count);
  const sum = (items: BankSubject[]) => items.reduce((n, item) => n + item.count, 0);
  const total = sum(ordered);
  const featured = ordered.filter(({ count }) => count / total >= .035).slice(0, 8);
  let rest = ordered.slice(featured.length);
  if (rest.length && sum(rest) / total < .035) {
    rest = ordered.slice(featured.length - 1);
    featured.pop();
  }
  const sectors = [...featured];
  if (rest.length) sectors.push({ slug: "", count: sum(rest), title: rest.length.toLocaleString("fa-IR") + " درس دیگر" });
  let offset = 0;
  const slices = sectors.map((item) => {
    const share = item.count / total;
    const start = offset;
    offset += share;
    const angle = 2 * Math.PI * (start + share / 2);
    return {
      ...item, share, start,
      x: (50 + 38 * Math.sin(angle)).toFixed(3) + "%",
      y: (50 - 38 * Math.cos(angle)).toFixed(3) + "%",
    };
  });
  return { total, slices, featured };
}
