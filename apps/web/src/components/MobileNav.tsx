"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useComingSoon } from "../lib/availability";

// Use the same stroke and optical size across all five small touch targets.
const TABS = [
  { href: "/", label: "خانه", path: "M3 10a2 2 0 0 1 .8-1.6l7-5.3a2 2 0 0 1 2.4 0l7 5.3A2 2 0 0 1 21 10v8a3 3 0 0 1-3 3h-3v-6a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v6H6a3 3 0 0 1-3-3Z" },
  { href: "/courses", label: "دوره‌ها", path: "m2 9 10-5 10 5-10 5-10-5Zm4 2v5.5q6 5 12 0V11m4-2v7" },
  { href: "/questions/subjects", label: "بانک تست", path: "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 2h10M8 13l3 3 5-6", main: true },
  { href: "/free-videos", label: "رایگان", path: "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM10 8l6 4-6 4V8Z" },
  { href: "/account", label: "حساب من", path: "M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21a8 7 0 0 1 16 0" },
];

/** The phone tab bar; a tab whose section is not live yet carries a dot. */
export function MobileNav() {
  const soon = useComingSoon();
  const pathname = usePathname() ?? "/";
  const isActive = (href: string) => {
    if (href === "/questions/subjects") return pathname === "/daily" || pathname === "/questions" || pathname.startsWith("/questions/");
    return pathname === href || pathname.startsWith(`${href}/`);
  };
  return (
    <nav className="mobile-nav" aria-label="ناوبری موبایل">
      {TABS.map((tab) => {
        const pending = soon.has(tab.href);
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={tab.main ? "mobile-nav-main" : undefined}
            data-soon={pending || undefined}
            aria-current={isActive(tab.href) ? "page" : undefined}
            aria-label={pending ? `${tab.label} (به‌زودی)` : undefined}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={tab.path} />
            </svg>
            <small>{tab.label}</small>
          </Link>
        );
      })}
    </nav>
  );
}
