import { apiFetch } from "./api";

export interface PublicSessionUser {
  id?: string;
  phone?: string;
  roles?: string[];
}

let pendingSession: Promise<PublicSessionUser | null> | null = null;
let cachedUser: PublicSessionUser | null | undefined;
let cachedAt = 0;

/** Short dedup window so sibling widgets mounting on the same public page share one `/auth/session` call. */
const SESSION_CACHE_MS = 3_000;

/**
 * Checks whether the current browser has an active session via `/auth/session`,
 * which returns HTTP 200 `{ user: null }` for anonymous visitors instead of 401.
 * Public pages must call this before issuing `/me/*` requests so guests and
 * search crawlers (Googlebot) never receive 401 responses on public URLs.
 */
export function getPublicSession(): Promise<PublicSessionUser | null> {
  const now = Date.now();
  if (cachedUser !== undefined && now - cachedAt < SESSION_CACHE_MS) {
    return Promise.resolve(cachedUser);
  }
  if (pendingSession) return pendingSession;

  pendingSession = apiFetch<{ user: PublicSessionUser | null }>("/auth/session")
    .then((res) => {
      const user = res?.user ?? null;
      cachedUser = user;
      cachedAt = Date.now();
      return user;
    })
    .catch(() => null)
    .finally(() => {
      pendingSession = null;
    });

  return pendingSession;
}
