// Builds FAQPage structured data from an article's own visible content: every
// H3 heading phrased as a question, answered by the text blocks under it. No
// extra authoring is needed and nothing appears in the markup that the reader
// cannot see on the page.

type Block = { type?: unknown; level?: unknown; text?: unknown };

export interface FaqPair {
  question: string;
  answer: string;
}

const QUESTION_END = /[؟?]\s*$/;

export function extractFaqPairs(blocks: readonly Block[]): FaqPair[] {
  const pairs: FaqPair[] = [];
  let current: { question: string; parts: string[] } | null = null;
  const close = () => {
    if (current) {
      const answer = current.parts.join(" ").replace(/\s+/g, " ").trim();
      if (answer) pairs.push({ question: current.question, answer });
    }
    current = null;
  };
  for (const block of blocks) {
    if (block.type === "heading") {
      close();
      const text = String(block.text ?? "").trim();
      if (Number(block.level) === 3 && QUESTION_END.test(text)) current = { question: text, parts: [] };
    } else if (current && block.type === "text" && typeof block.text === "string") {
      current.parts.push(block.text.replace(/^[•\-]\s*/gm, ""));
    }
  }
  close();
  return pairs;
}

/** «پرسش‌های پرتکرار»، «پرسش‌های رایج»، «سؤال‌هایی که احتمالاً داری» -- not «سؤال ۶۸». */
const FAQ_TITLE = /^(پرسش|سؤال|سوال)‌?(ها|های|هایی)(\s|$)/;

/**
 * Folds the question headings (level 3, ending in «؟») that follow a
 * «پرسش‌های پرتکرار» heading into that section, so the page shows one
 * question-and-answer block -- the same questions its FAQPage data lists --
 * instead of a separate numbered section per question. A FAQ heading with no
 * question under it stays an ordinary section.
 */
export function groupFaqSections<S extends { level: number; title: string }>(sections: readonly S[]): (S & { faq?: S[] })[] {
  const result: (S & { faq?: S[] })[] = [];
  let open: (S & { faq: S[] }) | null = null;
  for (const section of sections) {
    if (open && section.level === 3 && QUESTION_END.test(section.title.trim())) {
      open.faq.push(section);
      continue;
    }
    open = null;
    if (section.level <= 2 && FAQ_TITLE.test(section.title.trim())) {
      open = { ...section, faq: [] };
      result.push(open);
    } else {
      result.push(section);
    }
  }
  return result.map((section) => (section.faq && section.faq.length === 0 ? { ...section, faq: undefined } : section));
}

/** FAQPage schema, or null when the page has fewer than two answered questions. */
export function faqPageSchema(blocks: readonly Block[], pageUrl: string): Record<string, unknown> | null {
  return faqSchemaFromPairs(extractFaqPairs(blocks), pageUrl);
}

/** FAQPage schema from question/answer pairs the page shows as they are. */
export function faqSchemaFromPairs(pairs: readonly FaqPair[], pageUrl: string): Record<string, unknown> | null {
  if (pairs.length < 2) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${pageUrl}#faq`,
    inLanguage: "fa-IR",
    mainEntity: pairs.map((pair) => ({
      "@type": "Question",
      name: pair.question,
      acceptedAnswer: { "@type": "Answer", text: pair.answer },
    })),
  };
}
