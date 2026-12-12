import { useSyncExternalStore } from "react";

interface Entry {
  path: string;
  title: string;
  section?: string;
}

const KEY = "kk-reading-list-v1";
const CHANGED = "kk-reading-list-change";

function snapshot() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

const readingPath = /^\/(articles|guides)\/[\p{L}\p{N}\p{M}\u200c_-]+$/u;

function entries(value: string | null): Entry[] {
  try {
    const rows: unknown = value && JSON.parse(value);
    if (!Array.isArray(rows)) return [];
    return rows.filter((row) => (
      typeof row?.path === "string" && readingPath.test(row.path)
      && typeof row.title === "string"
      && (row.section === undefined || (typeof row.section === "string" && /^(?:section-\d+|faq)$/.test(row.section)))
    ));
  } catch {
    return [];
  }
}

function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener(CHANGED, refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener(CHANGED, refresh);
  };
}

export function useReadingList() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  return entries(raw);
}

function change(update: (current: Entry[]) => Entry[]) {
  try {
    const current = entries(snapshot());
    const next = update(current);
    if (next === current) return true;
    if (next.length) localStorage.setItem(KEY, JSON.stringify(next));
    else localStorage.removeItem(KEY);
    window.dispatchEvent(new Event(CHANGED));
    return true;
  } catch {
    return false;
  }
}

export function saveReading(entry: Entry) {
  if (!readingPath.test(entry.path)) return false;
  return change((current) => [entry, ...current.filter((item) => item.path !== entry.path)]);
}

export function removeReading(path: string) {
  return change((current) => current.filter((item) => item.path !== path));
}

// Read again just before writing so removing a bookmark in a second tab
// cannot bring it back when a pending reading-position update runs.
export function rememberSection(path: string, section: string) {
  return change((current) => {
    const saved = current.find((item) => item.path === path);
    if (!saved || saved.section === section) return current;
    return [{ ...saved, section }, ...current.filter((item) => item !== saved)];
  });
}
