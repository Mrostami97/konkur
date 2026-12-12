"use client";

import { useEffect, useState, type ReactNode } from "react";
import { toPersianDigits } from "../../lib/format";

export type ProductTabKey = "all" | "banks" | "handouts" | "courses" | "bundles";

export interface ProductTabMeta {
  key: ProductTabKey;
  label: string;
  count: number;
}

const HASH_TO_TAB: Record<string, Exclude<ProductTabKey, "all">> = {
  "#handouts": "handouts",
  "#question-bank": "banks",
  "#video-courses": "courses",
  "#bundles": "bundles",
};

/**
 * Lightweight client shell over server-rendered product sections.
 * Keeps every product card, price, and description in the initial SSR HTML
 * while letting visitors filter instantaneously by product category.
 */
export function ProductsFilterShell({
  tabs,
  banksSection,
  handoutsSection,
  coursesSection,
  bundlesSection,
}: {
  tabs: ProductTabMeta[];
  banksSection: ReactNode;
  handoutsSection: ReactNode;
  coursesSection: ReactNode;
  bundlesSection?: ReactNode;
}) {
  const [active, setActive] = useState<ProductTabKey>("all");

  // If a hero pillar link or deep-link jumps to a section hash while another
  // filter tab is active, reveal all sections so the target anchor is present.
  useEffect(() => {
    const syncHash = () => {
      const target = HASH_TO_TAB[window.location.hash];
      if (!target || !tabs.some((tab) => tab.key === target)) return;
      setActive((current) => (current === "all" || current === target ? current : "all"));
      requestAnimationFrame(() => {
        document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ behavior: "instant" });
      });
    };
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [tabs]);

  function select(key: ProductTabKey) {
    // Drop a previous section anchor when filtering so a second click on
    // the same hero link still updates the hash and reveals its section.
    if (HASH_TO_TAB[window.location.hash]) {
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    }
    setActive(key);
  }

  const show = (key: Exclude<ProductTabKey, "all">) => active === "all" || active === key;

  return (
    <>
      <div className="pr-tabs-bar">
        <div className="pr-wrap">
          <div className="pr-tabs" role="group" aria-label="دسته‌بندی محصولات">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                aria-pressed={active === tab.key}
                aria-controls="pr-results"
                className="pr-tab"
                data-active={active === tab.key || undefined}
                onClick={() => select(tab.key)}
              >
                <span>{tab.label}</span>
                <span className="pr-tab-count tnum">{toPersianDigits(tab.count)}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="pr-wrap pr-sections" id="pr-results">
        {show("handouts") && handoutsSection}
        {show("banks") && banksSection}
        {show("courses") && coursesSection}
        {show("bundles") && bundlesSection}
      </div>
    </>
  );
}
