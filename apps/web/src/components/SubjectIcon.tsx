/**
 * The site's icons: Solar "Bold Duotone" by 480 Design (CC BY 4.0,
 * https://www.figma.com/community/file/1166831539721848736), chosen by the
 * owner on 2026-10-18 over the line icons drawn here before.
 *
 * The 45 unique symbols live once in /icons/solar-sprite.v1.svg (immutable
 * browser/CDN cache) instead of repeating 70 KB+ of inline SVG paths on every
 * page's HTML, RSC payload and client JS bundle. Each <symbol> uses
 * fill="currentColor" and opacity=".5" for its second tone, which inherit
 * through same-origin <use href> in every modern browser.
 */
export const ICON_SPRITE_URL = "/icons/solar-sprite.v1.svg";

/** Maps every public GlyphName to its canonical symbol id inside solar-sprite.v1.svg. */
export const GLYPH_SYMBOLS = {
  tree: "tree",
  branch: "branch",
  chip: "chip",
  cylinder: "cylinder",
  matrix: "matrix",
  code: "code",
  graph: "graph",
  hub: "hub",
  curve: "curve",
  gate: "gate",
  automaton: "automaton",
  dfa: "automaton",
  terminal: "terminal",
  logicChip: "gate",
  glyph: "glyph",
  neural: "neural",
  layers: "layers",
  flow: "flow",
  compass: "compass",
  pace: "pace",
  flag: "flag",
  play: "play",
  trophy: "trophy",
  target: "target",
  list: "list",
  calendar: "calendar",
  building: "building",
  chat: "chat",
  book: "book",
  spark: "spark",
  shield: "shield",
  star: "star",
  hint: "hint",
  focus: "focus",
  unfocus: "unfocus",
  arrowLeft: "arrowLeft",
  arrowRight: "arrowRight",
  filter: "filter",
  zoom: "zoom",
  note: "note",
  keyboard: "keyboard",
  checkCircle: "checkCircle",
  closeCircle: "closeCircle",
  restart: "restart",
  lock: "lock",
  doc: "doc",
  bolt: "bolt",
} as const;

export type GlyphName = keyof typeof GLYPH_SYMBOLS;

export const SUBJECT_GLYPH: Record<string, GlyphName> = {
  english: "glyph",
  "discrete-math": "graph",
  statistics: "curve",
  "linear-algebra": "matrix",
  "programming-fundamentals": "code",
  "digital-logic": "gate",
  "computer-architecture": "chip",
  "data-structures-algorithms": "tree",
  "data-structures": "tree",
  algorithms: "branch",
  automata: "dfa",
  "operating-systems": "terminal",
  "artificial-intelligence": "neural",
  "computer-networks": "hub",
  databases: "cylinder",
  "software-engineering": "layers",
  "it-management": "flow",
};

/**
 * Colour family per subject, by the exam package it sits in -- so the tint
 * carries a grouping a candidate needs, instead of decorating the grid at
 * random. Maths is violet, the core computing subjects teal, hardware blue,
 * language amber, the IT track rose.
 */
export const SUBJECT_TONE: Record<string, "violet" | "teal" | "blue" | "amber" | "rose"> = {
  "discrete-math": "violet",
  statistics: "violet",
  "linear-algebra": "violet",
  english: "amber",
  "programming-fundamentals": "teal",
  "data-structures-algorithms": "teal",
  "data-structures": "teal",
  algorithms: "teal",
  automata: "teal",
  "artificial-intelligence": "teal",
  "digital-logic": "blue",
  "computer-architecture": "blue",
  "operating-systems": "blue",
  "computer-networks": "rose",
  databases: "rose",
  "software-engineering": "rose",
  "it-management": "rose",
};

export function Glyph({ name, className }: { name: GlyphName; className?: string }) {
  const symbolId = GLYPH_SYMBOLS[name];
  return (
    <svg
      className={className ? `glyph ${className}` : "glyph"}
      viewBox="0 0 24 24"
      aria-hidden="true"
      focusable="false"
    >
      <use href={`${ICON_SPRITE_URL}#glyph-${symbolId}`} />
    </svg>
  );
}

export function SubjectGlyph({ slug, className }: { slug: string; className?: string }) {
  return <Glyph name={SUBJECT_GLYPH[slug] ?? "book"} className={className} />;
}
