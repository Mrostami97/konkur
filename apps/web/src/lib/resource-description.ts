// A handout's public description is typed as plain text in the admin panel:
// paragraphs, "•" bullets, a short line ending in ":" above each part, and
// often a run of questions and answers under «پرسش‌های پرتکرار». Rendered as
// is, all of that became one wall of identical paragraphs (worst on a phone,
// where a question could not be told from its answer). This reads the same
// text into parts the page can lay out: an intro, titled sections and the
// question/answer pairs. Import-free so the node tests can load it.

export interface DescriptionSection {
  /** Empty for a plain paragraph that sits between two titled parts. */
  title: string;
  /** The section's lines joined by newlines, bullets and numbering intact. */
  text: string;
}

export interface DescriptionFaq {
  question: string;
  answer: string;
}

export interface ParsedDescription {
  intro: string;
  sections: DescriptionSection[];
  faq: DescriptionFaq[];
}

const FAQ_HEADING = /^(?:پرسش‌های|پرسش های|سؤال‌های|سوال‌های|سؤالات|سوالات)\s+(?:پرتکرار|پر تکرار|رایج|متداول)\s*[:：]?$/;
const QUESTION_END = /[؟?]$/;
const LIST_ITEM = /^(?:[•▪◦]|[0-9۰-۹]+[.)])\s*/;
const COLON_END = /[:：]$/;
/** A part's title is one short line; anything longer ending in a colon is a sentence. */
const SECTION_TITLE_MAX = 60;

function isSectionTitle(line: string, next: string | undefined) {
  if (!COLON_END.test(line) || line.length > SECTION_TITLE_MAX || LIST_ITEM.test(line)) return false;
  // A title introduces something: there must be a line under it, and not another title.
  return next !== undefined && !COLON_END.test(next);
}

const linesOf = (text: string) => text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);

export function parseResourceDescription(description: string | null | undefined): ParsedDescription {
  const source = String(description ?? "");
  const faqMatch = source.split(/\r?\n/).findIndex((line) => FAQ_HEADING.test(line.trim()));
  const rawLines = source.split(/\r?\n/);
  const bodyText = faqMatch === -1 ? source : rawLines.slice(0, faqMatch).join("\n");
  const faqLines = faqMatch === -1 ? [] : linesOf(rawLines.slice(faqMatch + 1).join("\n"));

  // Blank lines separate the parts, so a paragraph after a list is not swallowed by the list's title.
  const parts: { title: string; lines: string[] }[] = [];
  for (const block of bodyText.split(/\r?\n\s*\r?\n/)) {
    const lines = linesOf(block);
    let current: { title: string; lines: string[] } | null = null;
    lines.forEach((line, index) => {
      if (isSectionTitle(line, lines[index + 1])) {
        current = { title: line.replace(/\s*[:：]$/, ""), lines: [] };
        parts.push(current);
      } else if (current) {
        current.lines.push(line);
      } else {
        current = { title: "", lines: [line] };
        parts.push(current);
      }
    });
  }

  const firstTitled = parts.findIndex((part) => part.title);
  const introParts = firstTitled === -1 ? parts : parts.slice(0, firstTitled);
  const sectionParts = firstTitled === -1 ? [] : parts.slice(firstTitled);

  const faq: DescriptionFaq[] = [];
  let open: { question: string; parts: string[] } | null = null;
  const close = () => {
    if (open && open.parts.length > 0) faq.push({ question: open.question, answer: open.parts.join(" ") });
    open = null;
  };
  const stray: string[] = [];
  for (const line of faqLines) {
    if (QUESTION_END.test(line)) {
      close();
      open = { question: line, parts: [] };
    } else if (open) {
      open.parts.push(line.replace(LIST_ITEM, ""));
    } else {
      stray.push(line);
    }
  }
  close();
  if (stray.length > 0) sectionParts.push({ title: "", lines: stray });

  return {
    intro: introParts.flatMap((part) => part.lines).join("\n"),
    sections: sectionParts.filter((part) => part.lines.length > 0).map((part) => ({ title: part.title, text: part.lines.join("\n") })),
    faq,
  };
}

/**
 * A title typed as «نام جزوه | توضیح کوتاه» is a name and a tagline. The name
 * alone is the heading, the breadcrumb and the search title; the tagline is a
 * line under it. A title without the bar is all name.
 */
export function splitResourceTitle(title: string): { name: string; tagline: string | null } {
  const [name, ...rest] = title.split(/\s+[|｜]\s+/);
  const tagline = rest.join("، ").trim();
  return { name: name.trim() || title, tagline: tagline || null };
}
