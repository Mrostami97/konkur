"use client";

import Link from "next/link";
import { useState } from "react";
import { apiFetch } from "../lib/api";

type Activity = { kind: "signup" } | { kind: "purchase"; href: string; product: string; name?: string };
type Pick = { title: string; href: string };

// The recent feed includes sign-ups and manually granted access. Show only
// distinct learning resources, without names of students, timestamps or claims of sales.
function learningPicks(feed: Activity[]) {
  const links = new Map<string, Pick>();
  for (const event of feed) {
    if (event.kind !== "purchase") continue;
    const href = event.href === "/questions" ? "/questions/subjects" : event.href;
    if (!/^\/(?:questions\/subjects|consultations|courses(?:\/[\w-]+)?|resources\/[\w-]+)$/.test(href)) continue;
    const title = event.name || event.product;
    if (title && !links.has(href)) links.set(href, { href, title });
    if (links.size === 4) break;
  }
  return [...links.values()];
}

export function RecentActivity() {
  const [picks, setPicks] = useState<Pick[] | null>(null);
  const [state, setState] = useState<"idle" | "loading" | "done" | "failed">("idle");

  async function load() {
    setState("loading");
    try {
      setPicks(learningPicks(await apiFetch<Activity[]>("/site/activity")));
      setState("done");
    } catch {
      setState("failed");
    }
  }

  return (
    <details className="hx-recent" onToggle={(event) => {
      if (event.currentTarget.open && state === "idle") void load();
    }}>
      <summary>داوطلب‌ها اخیراً چه منابعی را انتخاب کرده‌اند؟</summary>
      <div role="status">
        {state === "loading" && "در حال دریافت فهرست…"}
        {state === "failed" && <>فهرست دریافت نشد. <button type="button" onClick={load}>تلاش دوباره</button></>}
        {picks?.length === 0 && <>فعلاً انتخاب تازه‌ای ثبت نشده. <Link href="/products">همهٔ محصولات ←</Link></>}
      </div>
      {picks && picks.length > 0 && (
        <ul>{picks.map(({ title, href }) => <li key={href}><Link href={href} prefetch={false}>{title} ←</Link></li>)}</ul>
      )}
    </details>
  );
}
