// Past-exam question text comes from the booklet PDFs with the printed line
// breaks still in it, so a sentence arrives cut into lines and a formula the
// booklet printed in the sentence arrives as a display formula on its own.
// This joins what the PDF wrapped and leaves alone what is really separate:
// list items (- , • , ۱) , الف -), lines after a full stop or colon, and code.
// Booklets also dash a statement with a kashida «ـ» or a minus sign «−».

const LIST_ITEM = /^([-–—−ـ•▪◦]\s|[0-9۰-۹]+\s*[.)\-–]\s|(الف|ب|ج|د|ه)\s*[-–)]|I{1,3}V?\s*[.)]|\$\$\\begin)/;
const ENDS_SENTENCE = /[.:؟?!؛]$/;
const CODE_FENCE = /(```[^\n]*\n[\s\S]*?```)/g;

function tidyProse(text: string) {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const joined: string[] = [];
  for (const line of lines) {
    const previous = joined[joined.length - 1];
    if (previous !== undefined && !ENDS_SENTENCE.test(previous) && !LIST_ITEM.test(line)) joined[joined.length - 1] = `${previous} ${line}`;
    else joined.push(line);
  }
  // A $$formula$$ sharing its line with words was part of the sentence.
  return joined
    .map((line) => (line.replace(/\$\$[^$\n]+\$\$/g, "").trim() ? line.replace(/\$\$([^$\n]+)\$\$/g, (_, formula: string) => `$${formula}$`) : line))
    .join("\n");
}

export function tidyQuestionText(text: string) {
  return text
    .split(CODE_FENCE)
    .map((part) => (part.startsWith("```") ? part : tidyProse(part)))
    .filter((part) => part.trim())
    .join("\n");
}

type Block = { type: string; [key: string]: unknown };

const PERSIAN_LETTERS = /[\u0621-\u064A\u067E\u0686\u0698\u06A9\u06AF\u06CC]/;

/** True when text blocks contain readable text with no Persian letters (pure Latin/English). */
export function isLatinBlocks(blocks?: Block[]): boolean {
  if (!blocks?.length) return false;
  const texts = blocks
    .filter((block) => block.type === "text")
    .map((block) => String(block.text ?? "").trim())
    .filter(Boolean);
  if (texts.length === 0) return false;
  return texts.every((text) => !PERSIAN_LETTERS.test(text));
}

/** Text blocks of a question stem or passage, tidied for reading. */
export function tidyQuestionBlocks<T extends Block>(blocks: T[]): T[] {
  return blocks.map((block) => (block.type === "text" && typeof block.text === "string" ? { ...block, text: tidyQuestionText(block.text) } : block));
}

/**
 * An option that carries its booklet crop shows the crop alone: the typed
 * text beside it is a transcription of the same formula or code, and set
 * right-to-left it reads jumbled. The text stays as the image's alt text.
 */
export function optionBlocks<T extends Block>(blocks: T[]): T[] {
  if (!blocks.some((block) => block.type === "image")) return blocks;
  const text = blocks
    .filter((block) => block.type === "text")
    .map((block) => String(block.text ?? ""))
    .join(" ")
    .trim();
  return blocks
    .filter((block) => block.type !== "text")
    .map((block) => (block.type === "image" && !block.alt && text ? { ...block, alt: text } : block));
}

/** Roughly how long an option reads once its formula is typeset. */
function visibleLength(blocks: Block[]) {
  return blocks
    .map((block) => String(block.text ?? ""))
    .join(" ")
    // Typewriter text (code in an option) keeps its spaces and sets wide; it never wraps.
    .replace(/\\texttt\{([^}]*)\}/g, (_, code: string) => code + code.slice(0, Math.ceil(code.length / 2)))
    .replace(/\\(?:frac|dfrac|tfrac|mathrm|mathbf|text|operatorname)\s*\{?/g, "")
    .replace(/\\[a-zA-Z]+/g, "x")
    .replace(/[{}$^_\\]/g, "")
    .replace(/\s+/g, " ")
    .trim().length;
}

/**
 * How the four options sit: one row when all are short («C++», «$\frac56n$»),
 * two by two when medium or holding a figure, one under another when long or
 * multi-line -- so a question never squeezes tall formulas or wastes a screen.
 */
export function optionLayout(options: { blocks: Block[] }[]): "row" | "grid" | "stack" {
  const texts = options.map((option) => optionBlocks(option.blocks).map((block) => String(block.text ?? "")).join("\n"));
  if (texts.some((text) => text.includes("```"))) {
    const widest = Math.max(...texts.flatMap((text) => text.replace(/```[^\n]*/g, "").split("\n").map((line) => line.length)));
    return widest <= 44 ? "grid" : "stack";
  }
  if (texts.some((text) => text.includes("\n"))) return "stack";
  const longest = Math.max(...options.map((option) => visibleLength(optionBlocks(option.blocks))));
  if (options.some((option) => optionBlocks(option.blocks).some((block) => block.type !== "text"))) return "grid";
  if (longest <= 16) return "row";
  if (longest <= 48) return "grid";
  return "stack";
}
