"use client";

import { useState } from "react";
import { DocumentReader } from "../../../components/DocumentReader";
import type { BookletHostedFile } from "../../../content/exam-booklet-archive";
import { API_URL } from "../../../lib/api";

const ROLE_BADGE: Record<BookletHostedFile["role"], { label: string; tone: string }> = {
  booklet: { label: "دفترچهٔ سؤال", tone: "booklet" },
  "key-final": { label: "کلید نهایی", tone: "final" },
  "key-initial": { label: "کلید اولیه", tone: "initial" },
  key: { label: "کلید", tone: "final" },
  correction: { label: "اصلاحیه", tone: "correction" },
};

export function HostedBookletFiles({
  files,
  contextTitle,
}: {
  files: readonly BookletHostedFile[];
  contextTitle: string;
}) {
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const active = files.find((item) => item.slug === activeSlug) ?? null;

  if (files.length === 0) return null;

  return (
    <div className="ba-hosted">
      <ul className="ba-source-list" aria-label="فایل‌های قابل مشاهده و دانلود روی سایت">
        {files.map((file, index) => {
          const badge = ROLE_BADGE[file.role];
          const isOpen = active?.slug === file.slug;
          const downloadHref = `${API_URL}/resources/${encodeURIComponent(file.slug)}/content?download=1`;
          return (
            <li className={`ba-source ba-file${isOpen ? " ba-file-active" : ""}`} key={file.slug}>
              <div className="ba-file-meta">
                <div className="ba-file-head">
                  <span className="ba-role-badge" data-role={badge.tone}>{badge.label}</span>
                  <strong>{file.label}</strong>
                </div>
                <small>{file.detail}</small>
              </div>
              <div className="ba-file-actions">
                <button
                  type="button"
                  className={`button ${index === 0 || isOpen ? "button-primary" : "button-secondary"}`}
                  aria-expanded={isOpen}
                  onClick={() => setActiveSlug(isOpen ? null : file.slug)}
                >
                  {isOpen ? "بستن نمایشگر" : "مشاهده در سایت"}
                </button>
                <a
                  href={downloadHref}
                  className="button button-secondary"
                  download
                  aria-label={`دانلود PDF ${file.label} ${contextTitle}`}
                >
                  دانلود PDF ↓
                </a>
              </div>
            </li>
          );
        })}
      </ul>

      {active && (
        <div className="ba-reader-box" role="region" aria-label={`نمایشگر ${active.label}`}>
          <div className="ba-reader-head">
            <div>
              <strong>{active.label} — {contextTitle}</strong>
              <small>{active.detail}</small>
            </div>
            <div className="ba-file-actions">
              <a
                href={`${API_URL}/resources/${encodeURIComponent(active.slug)}/content?download=1`}
                className="button button-secondary"
                download
              >
                دانلود PDF ↓
              </a>
              <button
                type="button"
                className="button button-secondary"
                onClick={() => setActiveSlug(null)}
              >
                بستن ✕
              </button>
            </div>
          </div>
          <DocumentReader
            key={active.slug}
            slug={active.slug}
            title={`${active.label} ${contextTitle}`}
            variant="booklet"
          />
        </div>
      )}
    </div>
  );
}
