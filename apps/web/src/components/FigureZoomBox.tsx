"use client";

import { useEffect, useState, type MouseEvent, type ReactNode } from "react";

/**
 * Click-to-zoom lightbox for figures inside question cards (subject sample
 * questions, exam simulator, exam report, daily quiz). Figures stay compact
 * inside their card so a question and its four options fit one screen; tapping
 * any diagram opens it full-size.
 */
export function FigureZoomBox({
  children,
  className,
  dir,
  lang,
}: {
  children: ReactNode;
  className?: string;
  dir?: "ltr" | "rtl";
  lang?: string;
}) {
  const [zoom, setZoom] = useState<{ src: string; alt: string } | null>(null);

  useEffect(() => {
    if (!zoom) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setZoom(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [zoom]);

  function onClick(event: MouseEvent<HTMLDivElement>) {
    const target = event.target as HTMLElement;
    if (target instanceof HTMLImageElement && target.closest(".cb-figure")) {
      event.preventDefault();
      event.stopPropagation();
      setZoom({ src: target.currentSrc || target.src, alt: target.alt || "" });
    }
  }

  return (
    <>
      <div className={className} dir={dir} lang={lang} onClick={onClick}>
        {children}
      </div>
      {zoom && (
        <div className="cb-zoom" role="dialog" aria-modal="true" aria-label="نمای بزرگ تصویر" onClick={() => setZoom(null)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={zoom.src} alt={zoom.alt} />
          <button type="button" className="cb-zoom-close" aria-label="بستن" onClick={() => setZoom(null)}>×</button>
        </div>
      )}
    </>
  );
}
