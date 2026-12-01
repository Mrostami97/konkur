import Link from "next/link";
import { Fragment, type JSX } from "react";
import "katex/dist/katex.min.css";
import { API_URL } from "../lib/api";
import { splitMath } from "../lib/math-text";
import { renderLatex } from "../lib/math-render";
import { VideoPlayer } from "./video/VideoPlayer";
import { canonicalHref } from "../lib/merged-pages";

type Block = { type: string; [key: string]: unknown };
type Asset = { media_key: string; checksum: string; width?: number; height?: number };

function findAsset(assets: Asset[], mediaKey: string): Asset | undefined {
  return assets.find((a) => a.media_key === mediaKey);
}

function mediaUrl(assets: Asset[], mediaKey: string): string | null {
  const asset = findAsset(assets, mediaKey);
  if (!asset) return null;
  return `${API_URL}/media/${asset.checksum.replace("sha256:", "")}`;
}

/** Text with inline ($...$) and display ($...$) formulas typeset in place.
 * Exported for the plain-text fields an article also has, such as its quick
 * answer, which would otherwise print the dollar signs and the LaTeX. */
/**
 * Digits in running Persian text read in Persian, like the formulas: "O(1)"
 * and "بخش 7.2" become "O(۱)" and "بخش ۷٫۲". A number glued to Latin letters
 * (IPv4, SHA-256, 2n) stays as written, since it is part of a name or term.
 */
function persianTextDigits(value: string) {
  return value.replace(/(?<![A-Za-z0-9_])(?<![A-Za-z]-)[0-9]+(?:\.[0-9]+)?(?![A-Za-z0-9_])/g, (number) =>
    number.replace(/[0-9]/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]).replace(".", "٫"),
  );
}

const PERSIAN_LETTERS = /[\u0621-\u064A\u067E\u0686\u0698\u06A9\u06AF\u06CC]/;

/**
 * A line that carries formulas (e.g. two equations separated by a comma,
 * `$D_1 = Q_1^+$, $D_0 = Q_0^+$`) and no Persian prose reads left-to-right;
 * in an RTL paragraph the comma and second equation would flip backwards.
 */
function isLtrMathLine(value: string): boolean {
  const segments = splitMath(value);
  if (!segments.some((segment) => segment.kind === "math")) return false;
  return segments.every((segment) => segment.kind === "math" || !PERSIAN_LETTERS.test(segment.value));
}

export function RichText({ text }: { text: string }) {
  return (
    <>
      {splitMath(text).map((segment, index) =>
        segment.kind === "text" ? (
          persianTextDigits(segment.value)
        ) : (
          <span
            key={index}
            className={segment.display ? "cb-dmath" : "cb-imath"}
            dir="ltr"
            // eslint-disable-next-line react/no-danger
            dangerouslySetInnerHTML={{ __html: renderLatex(segment.value, segment.display) }}
          />
        ),
      )}
    </>
  );
}

// Authored text marks bullets with "• " and steps with "۱." / "1." at the start
// of a line. HTML would collapse those lines into one paragraph, so each line
// becomes its own paragraph and runs of two or more marked lines become a real
// list. A single marked line (an answer option, say) stays a plain paragraph.
const BULLET = /^[•▪◦]\s*/;
const NUMBERED = /^([0-9۰-۹]+)[.)]\s*/;
const toAsciiDigits = (value: string) => value.replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)));

/** A ```fenced``` run of code inside a text block (questions quote programs). */
const CODE_FENCE = /```[^\n]*\n([\s\S]*?)```/g;

function renderText(text: string, key: number) {
  if (text.includes("```")) {
    const parts: JSX.Element[] = [];
    let last = 0;
    for (const match of text.matchAll(CODE_FENCE)) {
      const before = text.slice(last, match.index);
      if (before.trim()) parts.push(renderProse(before, parts.length));
      parts.push(<pre key={parts.length} className="cb-code" dir="ltr"><code>{match[1].replace(/\s+$/, "")}</code></pre>);
      last = (match.index ?? 0) + match[0].length;
    }
    const rest = text.slice(last);
    if (rest.trim()) parts.push(renderProse(rest, parts.length));
    if (parts.length) return <Fragment key={key}>{parts}</Fragment>;
  }
  return renderProse(text, key);
}

function renderProse(text: string, key: number) {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  if (lines.length <= 1) return <p key={key} dir={isLtrMathLine(text) ? "ltr" : undefined}><RichText text={text} /></p>;
  const kindOf = (line: string) => (BULLET.test(line) ? "ul" : NUMBERED.test(line) ? "ol" : "p");
  const groups: { kind: "ul" | "ol" | "p"; lines: string[] }[] = [];
  for (const line of lines) {
    const kind = kindOf(line);
    const last = groups[groups.length - 1];
    if (last && last.kind === kind && kind !== "p") last.lines.push(line);
    else groups.push({ kind, lines: [line] });
  }
  return (
    <Fragment key={key}>
      {groups.map((group, groupIndex) => {
        if (group.kind === "p" || group.lines.length < 2) {
          return group.lines.map((line, lineIndex) => (
            <p key={`${groupIndex}-${lineIndex}`} dir={isLtrMathLine(line) ? "ltr" : undefined}><RichText text={line} /></p>
          ));
        }
        const marker = group.kind === "ul" ? BULLET : NUMBERED;
        const items = group.lines.map((line) => line.replace(marker, ""));
        if (group.kind === "ul") {
          return (
            <ul key={groupIndex} className="cb-list">
              {items.map((item, i) => <li key={i}><RichText text={item} /></li>)}
            </ul>
          );
        }
        const start = Number(toAsciiDigits(group.lines[0].match(NUMBERED)?.[1] ?? "1"));
        return (
          <ol key={groupIndex} className="cb-list" start={start}>
            {items.map((item, i) => <li key={i}><RichText text={item} /></li>)}
          </ol>
        );
      })}
    </Fragment>
  );
}

type KeyMark = "deleted" | "positive" | "multi" | "initial";
type KeyItem = { n: number; answer: number[]; mark?: KeyMark; note?: string };
const faDigits = (value: number | string) => String(value).replace(/[0-9]/g, (digit) => "۰۱۲۳۴۵۶۷۸۹"[Number(digit)]);
const KEY_MARKS: Record<KeyMark, { badge: string; legend: string }> = {
  deleted: { badge: "حذف", legend: "در کلید نهایی حذف شد؛ برای هیچ‌کس حساب نشد" },
  multi: { badge: "دوکلیدی", legend: "بیش از یک گزینه درست اعلام شد" },
  positive: { badge: "تأثیر مثبت", legend: "پاسخ فقط به نفع داوطلب حساب شد" },
  initial: { badge: "اولیه", legend: "پاسخ از کلید اولیه" },
};

function keyItems(value: unknown): KeyItem[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((raw) => {
    if (!raw || typeof raw !== "object") return [];
    const item = raw as { n?: unknown; answer?: unknown; mark?: unknown; note?: unknown };
    if (typeof item.n !== "number") return [];
    const answer = Array.isArray(item.answer) ? item.answer.filter((o): o is number => typeof o === "number") : [];
    const mark = typeof item.mark === "string" && item.mark in KEY_MARKS ? (item.mark as KeyMark) : undefined;
    return [{ n: item.n, answer, mark, note: typeof item.note === "string" ? item.note : undefined }];
  });
}

/**
 * A whole answer key drawn like the answer sheet itself: four bubbles per
 * question, the accepted ones filled, and the final key's changes named on
 * the cell instead of in a footnote.
 */
function AnswerKey({ block }: { block: Block }) {
  const groups = (Array.isArray(block.groups) ? block.groups : []).map((raw) => {
    const group = (raw ?? {}) as { title?: unknown; items?: unknown };
    return { title: typeof group.title === "string" ? group.title : null, items: keyItems(group.items) };
  }).filter((group) => group.items.length > 0);
  if (groups.length === 0) return null;
  const used = (Object.keys(KEY_MARKS) as KeyMark[]).filter((mark) => groups.some((group) => group.items.some((item) => item.mark === mark)));
  const options = Math.max(4, ...groups.flatMap((group) => group.items.flatMap((item) => item.answer)));
  const caption = typeof block.caption === "string" ? block.caption : null;
  return (
    <figure className="cb-key">
      {groups.map((group, groupIndex) => (
        <div key={groupIndex} className="cb-key-group">
          {group.title && (
            <p className="cb-key-title">
              <RichText text={group.title} />
              <span>{faDigits(group.items[0].n)} تا {faDigits(group.items[group.items.length - 1].n)}</span>
            </p>
          )}
          <ol className="cb-key-grid">
            {group.items.map((item) => {
              const label = item.mark === "deleted"
                ? `سؤال ${faDigits(item.n)}: حذف شد`
                : `سؤال ${faDigits(item.n)}: گزینهٔ ${item.answer.map(faDigits).join(" و ")}${item.mark ? `، ${KEY_MARKS[item.mark].badge}` : ""}`;
              return (
                <li key={item.n} className="cb-key-cell" data-mark={item.mark} aria-label={label} title={item.note ?? label}>
                  <b className="cb-key-n">{faDigits(item.n)}</b>
                  <span className="cb-key-bubbles" aria-hidden="true">
                    {Array.from({ length: options }, (_, i) => i + 1).map((option) => (
                      <i key={option} data-on={item.mark !== "deleted" && item.answer.includes(option) ? "" : undefined}>{faDigits(option)}</i>
                    ))}
                  </span>
                  {item.mark && <em className="cb-key-badge" aria-hidden="true">{KEY_MARKS[item.mark].badge}</em>}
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
                <li key={mark} data-mark={mark}><em>{KEY_MARKS[mark].badge}</em> {KEY_MARKS[mark].legend}</li>
              ))}
            </ul>
          )}
          {caption && <RichText text={caption} />}
        </figcaption>
      )}
    </figure>
  );
}

function renderBlock(
  block: Block,
  index: number,
  assets: Asset[],
  figureAlt?: string,
  eagerFirstFigure = false,
  figureMode: "article" | "question" = "article",
  eagerFigures = false,
) {
  switch (block.type) {
    case "heading": {
      const level = typeof block.level === "number" ? block.level : 2;
      const Tag = (`h${Math.min(Math.max(level, 1), 6)}` as unknown) as keyof JSX.IntrinsicElements;
      return <Tag key={index}><RichText text={String(block.text ?? "")} /></Tag>;
    }
    case "text":
      return renderText(String(block.text ?? ""), index);
    case "quote":
      return (
        <blockquote key={index} className="cb-quote">
          <RichText text={String(block.text ?? "")} />
          {typeof block.cite === "string" && <footer>— {block.cite}</footer>}
        </blockquote>
      );
    case "image":
    case "chart": {
      const mediaKey = String(block.media_key ?? "");
      const asset = findAsset(assets, mediaKey);
      const url = asset ? `${API_URL}/media/${asset.checksum.replace("sha256:", "")}` : null;
      if (!url) {
        // A student sees a plain note; the missing key stays in a tooltip
        // for whoever authored the content.
        return (
          <p key={index} className="cb-missing" title={mediaKey}>
            تصویر این بخش بارگذاری نشد.
          </p>
        );
      }
      const caption = typeof block.caption === "string" ? block.caption : null;
      const isHeroWide = figureMode === "article" && Boolean(asset?.width && asset.width >= 1000);
      const eager = eagerFigures || (eagerFirstFigure && isHeroWide);
      return (
        <figure key={index} className={isHeroWide ? "cb-figure cb-figure-wide" : "cb-figure"}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={url}
            alt={figureText(block, figureAlt)}
            width={asset?.width}
            height={asset?.height}
            loading={eager ? "eager" : "lazy"}
            fetchPriority={eagerFirstFigure && isHeroWide ? "high" : undefined}
            decoding="async"
          />
          {caption && <figcaption><RichText text={caption} /></figcaption>}
        </figure>
      );
    }
    case "video": {
      // An uploaded video (media_key) is served by the API in byte ranges;
      // older imported blocks carry a plain url.
      const src = block.media_key ? mediaUrl(assets, String(block.media_key)) : String(block.url ?? "");
      if (!src) {
        return (
          <p key={index} className="cb-missing" title={String(block.media_key)}>
            ویدیوی این بخش بارگذاری نشد.
          </p>
        );
      }
      const caption = typeof block.caption === "string" && block.caption.trim() ? block.caption : null;
      return (
        <figure key={index} className="cb-figure">
          <VideoPlayer src={src} title={caption ?? undefined} />
          {caption && <figcaption>{caption}</figcaption>}
        </figure>
      );
    }
    case "table": {
      const rows = Array.isArray(block.rows) ? (block.rows as string[][]) : [];
      const headers = Array.isArray(block.headers) ? (block.headers as string[]) : [];
      // Wide tables scroll sideways on a phone instead of squeezing every
      // column to a few characters.
      return (
        <div key={index} className="cb-table">
        <table data-wide={headers.length >= 4 || undefined}>
          {headers.length > 0 && (
            <thead>
              <tr>
                {headers.map((h, i) => (
                  <th key={i}>
                    <RichText text={String(h)} />
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex}>
                    <RichText text={String(cell)} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      );
    }
    case "answer_key":
      return <AnswerKey key={index} block={block} />;
    case "latex":
      return (
        <div
          key={index}
          className="cb-math"
          dir="ltr"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: renderLatex(String(block.latex ?? "")) }}
        />
      );
    case "link_group": {
      const items = Array.isArray(block.items)
        ? block.items.filter((item): item is { label: string; href: string } => {
          if (!item || typeof item !== "object") return false;
          const candidate = item as { label?: unknown; href?: unknown };
          return typeof candidate.label === "string"
            && typeof candidate.href === "string"
            && /^\/[A-Za-z0-9][A-Za-z0-9/_-]*(?:[?#][^\s]*)?$/.test(candidate.href);
        })
        : [];
      if (items.length === 0) return null;
      return (
        // A group, not a <nav> landmark: an article can hold several of these, and
        // several landmarks with one name are indistinguishable to a screen reader.
        <div key={index} role="group" aria-label="مطالب مرتبط">
          <ul>
            {items.map((item) => (
              <li key={`${item.href}-${item.label}`}>
                <Link className="text-link" href={canonicalHref(item.href)}>{item.label}</Link>
              </li>
            ))}
          </ul>
        </div>
      );
    }
    default:
      return null;
  }
}

/**
 * A figure's alt text: its own alt, else its caption, else what the caller says
 * the figure belongs to («شکل صورت تست …»). A question's figures carry no alt of
 * their own, and an image without a description is lost to search and to a
 * screen reader alike.
 */
function figureText(block: Block, figureAlt?: string) {
  for (const value of [block.alt, block.caption, figureAlt]) {
    if (typeof value === "string" && value.trim()) return value.trim();
  }
  return "";
}

export function ContentBlocks({
  blocks,
  assets = [],
  figureAlt,
  eagerFirstFigure = false,
  figureMode = "article",
  eagerFigures = false,
}: {
  blocks: Block[];
  assets?: Asset[];
  figureAlt?: string;
  eagerFirstFigure?: boolean;
  figureMode?: "article" | "question";
  eagerFigures?: boolean;
}) {
  const firstFigureIdx = eagerFirstFigure
    ? blocks.findIndex((b) => (b.type === "image" || b.type === "chart") && typeof b.media_key === "string")
    : -1;
  return (
    <div className="cb">
      {blocks.map((block, index) => renderBlock(block, index, assets, figureAlt, index === firstFigureIdx, figureMode, eagerFigures))}
    </div>
  );
}

/**
 * Short text (a test option) inline, with its formulas: no paragraph or
 * wrapper elements, so it can sit inside a button. Anything that is not
 * text or a formula falls back to the full block renderer.
 */
export function InlineBlocks({
  blocks,
  assets = [],
  figureAlt,
  figureMode = "question",
  eagerFigures = false,
}: {
  blocks: Block[];
  assets?: Asset[];
  figureAlt?: string;
  figureMode?: "article" | "question";
  eagerFigures?: boolean;
}) {
  if (blocks.some((block) => block.type !== "text" && block.type !== "latex")) {
    return <ContentBlocks blocks={blocks} assets={assets} figureAlt={figureAlt} figureMode={figureMode} eagerFigures={eagerFigures} />;
  }
  const combinedText = blocks.filter((b) => b.type === "text").map((b) => String(b.text ?? "")).join(" ");
  const hasOnlyMathOrLatin = blocks.some((b) => b.type === "latex" || isLtrMathLine(String(b.text ?? ""))) && !PERSIAN_LETTERS.test(combinedText);
  const content = (
    <>
      {blocks.map((block, index) =>
        block.type === "latex" ? (
          // eslint-disable-next-line react/no-danger
          <span key={index} className="cb-imath" dir="ltr" dangerouslySetInnerHTML={{ __html: renderLatex(String(block.latex ?? ""), false) }} />
        ) : (
          <RichText key={index} text={String(block.text ?? "").replace(/\s*\n\s*/g, " ")} />
        ),
      )}
    </>
  );
  return hasOnlyMathOrLatin ? <span className="cb-ltr-line" dir="ltr">{content}</span> : content;
}
