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

/** «پرسش‌های پرتکرار»، «پرسش‌های رایج»، «سؤال‌هایی که احتمالاً داری» -- not «سؤال ۶۸». */
const FAQ_TITLE = /^(پرسش|سؤال|سوال)‌?(ها|های|هایی)(\s|$)/;

function cleanLatexFragment(raw: string): string {
  return raw
    .replace(/\\sqrt\s*\{([^}]+)\}/g, "√($1)")
    .replace(/\\sqrt\s+([A-Za-z0-9\u06F0-\u06F9]+)/g, "√$1")
    .replace(/\\sqrt([0-9\u06F0-\u06F9])/g, "√$1")
    .replace(/\\(?:d|t)?frac\s*\{([^}]+)\}\s*\{([^}]+)\}/g, "($1)/($2)")
    .replace(/\\(?:d|t)?frac\s+([A-Za-z0-9\u06F0-\u06F9])\s*([A-Za-z0-9\u06F0-\u06F9])/g, "($1/$2)")
    .replace(/\\(?:d|t)?frac([A-Za-z0-9\u06F0-\u06F9])([A-Za-z0-9\u06F0-\u06F9])/g, "($1/$2)")
    .replace(/\\binom\s*\{([^}]+)\}\s*\{([^}]+)\}/g, "C($1, $2)")
    .replace(/\\(?:text|mathrm|mathbf|mathcal|mathbb|operatorname|textbf|textit|mathsf)\s*\{([^}]+)\}/g, "$1")
    .replace(/\\(?:overline|bar|hat|tilde|vec)\s*\{([^}]+)\}/g, "$1")
    .replace(/\\(?:left|right|big|Big|bigg|Bigg)(?![A-Za-z])/g, "")
    .replace(/\\(?:quad|qquad)(?![A-Za-z])/g, " ")
    .replace(/\\(?:log|ln|lg|mod|bmod|pmod|min|max|sin|cos|tan|det|dim|gcd|lcm|lim|exp|Pr)(?![A-Za-z])/g, (m) => m.slice(1))
    .replace(/\\(?:Theta|Omega|Sigma|Delta|Gamma|Lambda|Pi|Phi|Psi|alpha|beta|gamma|delta|varepsilon|epsilon|theta|lambda|mu|pi|sigma|tau|omega|varphi|phi|cdot|times|div|pm|mp|le|leq|ge|geq|ne|neq|approx|equiv|sim|cong|infty|to|rightarrow|leftarrow|leftrightarrow|Rightarrow|Leftarrow|Leftrightarrow|mapsto|lfloor|rfloor|lceil|rceil|ldots|cdots|dots|sum|prod|int|in|notin|subset|subseteq|supset|supseteq|cup|cap|emptyset|varnothing|forall|exists|prime|lor|land|lnot|neg|oplus|otimes|mid|parallel|perp|star|ast|circ|bullet)(?![A-Za-z])/g, (m) => ({
      "\\Theta": "Θ",
      "\\Omega": "Ω",
      "\\Sigma": "Σ",
      "\\Delta": "Δ",
      "\\Gamma": "Γ",
      "\\Lambda": "Λ",
      "\\Pi": "Π",
      "\\Phi": "Φ",
      "\\Psi": "Ψ",
      "\\alpha": "α",
      "\\beta": "β",
      "\\gamma": "γ",
      "\\delta": "δ",
      "\\varepsilon": "ε",
      "\\epsilon": "ε",
      "\\theta": "θ",
      "\\lambda": "λ",
      "\\mu": "μ",
      "\\pi": "π",
      "\\sigma": "σ",
      "\\tau": "τ",
      "\\omega": "ω",
      "\\varphi": "φ",
      "\\phi": "φ",
      "\\cdot": "·",
      "\\times": "×",
      "\\div": "÷",
      "\\pm": "±",
      "\\mp": "∓",
      "\\le": "≤",
      "\\leq": "≤",
      "\\ge": "≥",
      "\\geq": "≥",
      "\\ne": "≠",
      "\\neq": "≠",
      "\\approx": "≈",
      "\\equiv": "≡",
      "\\sim": "~",
      "\\cong": "≅",
      "\\infty": "∞",
      "\\to": "→",
      "\\rightarrow": "→",
      "\\leftarrow": "←",
      "\\leftrightarrow": "↔",
      "\\Rightarrow": "⇒",
      "\\Leftarrow": "⇐",
      "\\Leftrightarrow": "⇔",
      "\\mapsto": "↦",
      "\\lfloor": "⌊",
      "\\rfloor": "⌋",
      "\\lceil": "⌈",
      "\\rceil": "⌉",
      "\\ldots": "…",
      "\\cdots": "…",
      "\\dots": "…",
      "\\sum": "∑",
      "\\prod": "∏",
      "\\int": "∫",
      "\\in": "∈",
      "\\notin": "∉",
      "\\subset": "⊂",
      "\\subseteq": "⊆",
      "\\supset": "⊃",
      "\\supseteq": "⊇",
      "\\cup": "∪",
      "\\cap": "∩",
      "\\emptyset": "∅",
      "\\varnothing": "∅",
      "\\forall": "∀",
      "\\exists": "∃",
      "\\prime": "′",
      "\\lor": "∨",
      "\\land": "∧",
      "\\lnot": "¬",
      "\\neg": "¬",
      "\\oplus": "⊕",
      "\\otimes": "⊗",
      "\\mid": "|",
      "\\parallel": "∥",
      "\\perp": "⊥",
      "\\star": "⋆",
      "\\ast": "*",
      "\\circ": "∘",
      "\\bullet": "•",
    })[m] ?? m)
    .replace(/\\([{}%_&#])/g, "$1")
    .replace(/\\[,;! ]/g, " ")
    .replace(/\\\\/g, " ")
    .replace(/\\[A-Za-z]+/g, "")
    .replace(/[{}]/g, "");
}

/** Converts inline/display LaTeX and Markdown markers into clean readable plain text for JSON-LD. */
export function plainMathText(value: string): string {
  return value
    .replace(/دام[\u200c\s]*های[\u200c\s]*تستی/g, "اشتباهات رایج")
    .replace(/دام[\u200c\s]*تستی/g, "اشتباه رایج")
    .replace(/\*\*([^*\n]+)\*\*/g, "$1")
    .replace(/\$\$([\s\S]*?)\$\$|\$([^$\n]+)\$/g, (_, display, inline) => cleanLatexFragment(String(display ?? inline ?? "")))
    .replace(/\s+/g, " ")
    .trim();
}

/** Converts inline LaTeX / Markdown markers into plain readable text for JSON-LD answers. */
function plainFaqText(value: string): string {
  return plainMathText(value);
}

export function extractFaqPairs(blocks: readonly Block[]): FaqPair[] {
  const hasExplicitFaqSection = blocks.some(
    (block) => block.type === "heading" && Number(block.level) <= 2 && FAQ_TITLE.test(String(block.text ?? "").trim()),
  );
  const pairs: FaqPair[] = [];
  let inFaqSection = !hasExplicitFaqSection;
  let current: { question: string; parts: string[] } | null = null;
  const close = () => {
    if (current) {
      const answer = plainFaqText(current.parts.join(" "));
      if (answer) pairs.push({ question: current.question, answer });
    }
    current = null;
  };
  for (const block of blocks) {
    if (block.type === "heading") {
      close();
      const level = Number(block.level);
      const text = String(block.text ?? "").trim();
      if (hasExplicitFaqSection && level <= 2) {
        inFaqSection = FAQ_TITLE.test(text);
      } else if (inFaqSection && level === 3 && QUESTION_END.test(text)) {
        current = { question: plainFaqText(text), parts: [] };
      }
    } else if (current && block.type === "text" && typeof block.text === "string") {
      current.parts.push(block.text.replace(/^[•\-]\s*/gm, ""));
    }
  }
  close();
  return pairs;
}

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
