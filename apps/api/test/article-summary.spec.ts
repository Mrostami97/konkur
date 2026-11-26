import { estimateReadingMinutes, summaryMediaBlocks } from "../src/modules/content/article-summary";

describe("article summary projection", () => {
  it("strips prose, tables, headings and formulas while preserving image/chart figure refs", () => {
    const blocks = [
      { type: "heading", level: 2, text: "بخش اول" },
      { type: "text", text: "این متن طولانی باید از خروجی خلاصه حذف شود." },
      { type: "chart", media_key: "chart-1", alt: "نمودار توزیع", caption: "توضیح نمودار", extra: "ignored" },
      { type: "table", headers: ["درس"], rows: [["الگوریتم"]] },
      { type: "image", media_key: "img-2", alt: "تصویر کلید" },
      { type: "image", alt: "بدون کلید رسانه" },
    ];
    expect(summaryMediaBlocks(blocks)).toEqual([
      { type: "chart", media_key: "chart-1", alt: "نمودار توزیع", caption: "توضیح نمودار" },
      { type: "image", media_key: "img-2", alt: "تصویر کلید" },
    ]);
    expect(summaryMediaBlocks(null)).toEqual([]);
  });

  it("computes readingMinutes at 200 WPM with a 2-minute floor", () => {
    expect(estimateReadingMinutes([{ type: "text", text: "متن کوتاه" }])).toBe(2);
    const words600 = Array.from({ length: 600 }, () => "واژه").join(" ");
    expect(estimateReadingMinutes([{ type: "text", text: words600 }])).toBe(3);
  });
});
