"use client";

import { useState } from "react";
import Link from "next/link";

interface CiteDataBoxProps {
  /** Canonical full URL of the data/tool page being cited. */
  url: string;
  /** Descriptive Persian anchor text for HTML/Markdown citation snippets. */
  label: string;
  /** Optional open-source GitHub repository URL with raw CSV datasets. */
  datasetRepoUrl?: string;
}

type CopyKind = "url" | "html" | "md";

/**
 * Compact citation & embed box on flagship data/tool pages (/budget,
 * /rank-calculator, /guides/booklets-and-answer-keys) so blogs, channels,
 * and students can cite and link back cleanly in one click.
 */
export function CiteDataBox({
  url,
  label,
  datasetRepoUrl = "https://github.com/Mrostami97/konkur-computer-1406",
}: CiteDataBoxProps) {
  const [copied, setCopied] = useState<CopyKind | null>(null);
  const htmlSnippet = `<a href="${url}" rel="noopener">${label}</a>`;
  const mdSnippet = `[${label}](${url})`;

  async function copy(kind: CopyKind, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(kind);
      window.setTimeout(() => setCopied((current) => (current === kind ? null : current)), 2200);
    } catch {
      // Clipboard API unavailable (e.g., non-HTTPS preview); users can still copy from the visible <code> snippet.
    }
  }

  return (
    <details
      className="cite-data-box"
      style={{
        marginTop: "1.25rem",
        padding: "0.95rem 1.15rem",
        border: "1px solid var(--line, #e2e8f0)",
        borderRadius: "var(--radius-lg, 14px)",
        background: "var(--surface, #fff)",
      }}
    >
      <summary
        style={{
          cursor: "pointer",
          fontWeight: 700,
          color: "var(--ink, #0f172a)",
          fontSize: "var(--text-sm, 0.92rem)",
          lineHeight: 1.8,
        }}
      >
        استناد، اشتراک‌گذاری و دانلود دیتای باز (CC BY 4.0)
      </summary>
      <div style={{ marginTop: "0.75rem", display: "grid", gap: "0.65rem", fontSize: "var(--text-xs, 0.85rem)", color: "var(--ink-700, #334155)" }}>
        <p style={{ margin: 0, lineHeight: 1.9 }}>
          استفاده از این آمارها و ابزارها در وبلاگ‌ها، کانال‌ها و پژوهش‌های آموزشی با ذکر منبع آزاد است. می‌توانید لینک یا کد استناد آماده را کپی کنید:
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.45rem" }}>
          <button
            type="button"
            className="ds-btn ds-btn-secondary ds-btn-sm"
            onClick={() => copy("url", url)}
          >
            {copied === "url" ? "لینک کپی شد ✓" : "کپی لینک مستقیم"}
          </button>
          <button
            type="button"
            className="ds-btn ds-btn-secondary ds-btn-sm"
            onClick={() => copy("md", mdSnippet)}
          >
            {copied === "md" ? "Markdown کپی شد ✓" : "کپی لینک Markdown"}
          </button>
          <button
            type="button"
            className="ds-btn ds-btn-secondary ds-btn-sm"
            onClick={() => copy("html", htmlSnippet)}
          >
            {copied === "html" ? "کد HTML کپی شد ✓" : "کپی کد HTML"}
          </button>
        </div>
        <code
          dir="ltr"
          style={{
            display: "block",
            padding: "0.55rem 0.75rem",
            borderRadius: "8px",
            background: "var(--surface-sunken, #f1f5f9)",
            color: "var(--ink, #0f172a)",
            fontSize: "0.78rem",
            overflowX: "auto",
            whiteSpace: "nowrap",
          }}
        >
          {htmlSnippet}
        </code>
        <p style={{ margin: 0, lineHeight: 1.8 }}>
          فایل‌های CSV دیتای باز در{" "}
          <a href={datasetRepoUrl} target="_blank" rel="noopener noreferrer">
            گیت‌هاب کنکور کامپیوتر
          </a>
          ،{" "}
          <a href="https://zenodo.org/records/25152419" target="_blank" rel="noopener noreferrer">
            آرشیو علمی Zenodo (DOI)
          </a>{" "}
          و{" "}
          <a href="https://www.kaggle.com/datasets/muhammadrostami/iran-computer-engineering-exam-konkur-1386-1405" target="_blank" rel="noopener noreferrer">
            Kaggle
          </a>{" "}
          و شرایط انتشار در <Link href="/source-policy">سیاست منبع و حق نشر</Link> در دسترس است.
        </p>
      </div>
    </details>
  );
}
