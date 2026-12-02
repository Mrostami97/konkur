"use client";

export type KeyMark = "deleted" | "positive" | "multi" | "initial";
export type KeyItem = { n: number; answer: number[]; mark?: KeyMark; note?: string };
export type KeyGroup = { title: string | null; items: KeyItem[] };

const faDigits = (value: number | string) =>
  String(value).replace(/[0-9]/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);

function persianTextDigits(value: string) {
  return value.replace(/(?<![A-Za-z0-9_])(?<![A-Za-z]-)[0-9]+(?:\.[0-9]+)?(?![A-Za-z0-9_])/g, (number) =>
    number.replace(/[0-9]/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]).replace(".", "٫"),
  );
}

export const KEY_MARKS: Record<KeyMark, { badge: string; legend: string }> = {
  deleted: { badge: "حذف", legend: "در کلید نهایی حذف شد؛ برای هیچ‌کس حساب نشد" },
  multi: { badge: "دوکلیدی", legend: "بیش از یک گزینه درست اعلام شد" },
  positive: { badge: "تأثیر مثبت", legend: "پاسخ فقط به نفع داوطلب حساب شد" },
  initial: { badge: "اولیه", legend: "پاسخ از کلید اولیه" },
};

/**
 * A whole answer key drawn like the answer sheet itself: four bubbles per
 * question, the accepted ones filled, and the final key's changes named on
 * the cell instead of in a footnote. Kept as a Client Component so Next.js
 * still SSRs the full accessible HTML for crawlers while serializing only the
 * compact `groups` prop in the RSC flight payload instead of thousands of
 * duplicate DOM-node descriptors (~830 KB saved on /articles/master-computer-answer-keys).
 */
export function AnswerKeySheet({ groups, caption }: { groups: KeyGroup[]; caption: string | null }) {
  if (groups.length === 0) return null;
  const used = (Object.keys(KEY_MARKS) as KeyMark[]).filter((mark) =>
    groups.some((group) => group.items.some((item) => item.mark === mark)),
  );
  const options = Math.max(4, ...groups.flatMap((group) => group.items.flatMap((item) => item.answer)));
  return (
    <figure className="cb-key">
      {groups.map((group, groupIndex) => (
        <div key={groupIndex} className="cb-key-group">
          {group.title && (
            <p className="cb-key-title">
              {persianTextDigits(group.title)}
              <span>
                {faDigits(group.items[0].n)} تا {faDigits(group.items[group.items.length - 1].n)}
              </span>
            </p>
          )}
          <ol className="cb-key-grid">
            {group.items.map((item) => {
              const label =
                item.mark === "deleted"
                  ? `سؤال ${faDigits(item.n)}: حذف شد`
                  : `سؤال ${faDigits(item.n)}: گزینهٔ ${item.answer.map(faDigits).join(" و ")}${item.mark ? `، ${KEY_MARKS[item.mark].badge}` : ""}`;
              return (
                <li key={item.n} className="cb-key-cell" data-mark={item.mark} aria-label={label} title={item.note ?? label}>
                  <b className="cb-key-n">{faDigits(item.n)}</b>
                  <span className="cb-key-bubbles" aria-hidden="true">
                    {Array.from({ length: options }, (_, i) => i + 1).map((option) => (
                      <i key={option} data-on={item.mark !== "deleted" && item.answer.includes(option) ? "" : undefined}>
                        {faDigits(option)}
                      </i>
                    ))}
                  </span>
                  {item.mark && (
                    <em className="cb-key-badge" aria-hidden="true">
                      {KEY_MARKS[item.mark].badge}
                    </em>
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      ))}
      {(used.length > 0 || caption) && (
        <figcaption>
          {used.length > 0 && (
            <ul className="cb-key-legend">
              {used.map((mark) => (
                <li key={mark} data-mark={mark}>
                  <em>{KEY_MARKS[mark].badge}</em> {KEY_MARKS[mark].legend}
                </li>
              ))}
            </ul>
          )}
          {caption && persianTextDigits(caption)}
        </figcaption>
      )}
    </figure>
  );
}
