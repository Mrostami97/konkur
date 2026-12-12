// The homepage uses a short, text-only public sample. Full rendering, including
// formulas, stays on /daily so the entry page doesn't need the math stylesheet.
type Block = { type: string; text?: string };
export type PublicSample = {
  isSample: boolean;
  examDegree: string;
  examCode: string | null;
  examYear: number;
  questionNumber: number | null;
  keyState: string;
  passage: unknown;
  assets: unknown[];
  correctOption: number;
  acceptedOptions?: number[];
  stemBlocks: Block[];
  options: { number: number; blocks: Block[] }[];
  solutionBlocks: Block[];
};

export type PracticeCard = {
  year: number;
  examCode: string;
  number: number;
  stem: string;
  options: string[];
  solution: string;
  answer: number;
};

function plain(blocks: Block[], limit: number) {
  if (!Array.isArray(blocks) || !blocks.every((block) => block.type === "text" && typeof block.text === "string")) return "";
  const value = blocks.map((block) => block.text).join("\n").trim();
  return value.length <= limit && !/[$\\<>]/.test(value) ? value : "";
}

/** Keep the original question, option order, key, explanation and booklet reference together. */
export function practiceCards(samples: PublicSample[] | null): PracticeCard[] {
  if (!Array.isArray(samples)) return [];
  const cards: PracticeCard[] = [];
  for (const q of samples) {
    if (!q?.isSample || q.examDegree !== "MASTER" || !["1277", "1276", "1209"].includes(q.examCode ?? "")) continue;
    if (q.passage || q.assets?.length || q.keyState !== "NORMAL" || !q.questionNumber || !q.examYear) continue;
    if (q.options?.length !== 4 || !q.options.every((option, i) => option.number === i + 1)) continue;
    if (![1, 2, 3, 4].includes(q.correctOption) || q.acceptedOptions?.some((n) => n !== q.correctOption)) continue;
    const stem = plain(q.stemBlocks, 170);
    const options = q.options.map((option) => plain(option.blocks, 62));
    const solution = plain(q.solutionBlocks, 640);
    if (!stem || !options.every(Boolean) || !solution) continue;
    cards.push({
      year: q.examYear, examCode: q.examCode!, number: q.questionNumber,
      stem, options, solution, answer: q.correctOption,
    });
  }
  // Prefer 1277, then the most recent paper, with shorter options first.
  return cards.sort((a, b) => Number(b.examCode === "1277") - Number(a.examCode === "1277")
    || b.year - a.year || a.options.join("").length - b.options.join("").length).slice(0, 3);
}
