import type { NextFunction, Request, Response } from "express";

const INDEXABLE_API_ASSET_PATTERNS = [
  /^\/media\/[a-f0-9]{64}$/i,
  /^\/resources\/[^/]+\/content$/i,
] as const;

/**
 * Robots.txt intentionally allows crawling /api/ so Googlebot can fetch public
 * article charts, course covers, avatars (/media/<sha256>) and hosted exam
 * booklet PDFs (/resources/<slug>/content). Every other API route returns raw
 * JSON or redirects and must carry X-Robots-Tag: noindex, nofollow so raw API
 * payloads are never indexed alongside the web pages.
 */
export function isIndexableApiAssetPath(path: string): boolean {
  const normalized = path.replace(/\/+$/, "");
  return INDEXABLE_API_ASSET_PATTERNS.some((pattern) => pattern.test(normalized));
}

/**
 * Every API response defaults to "never store". The site sits behind a CDN
 * whose default policy caches responses that do not forbid it, and most of
 * this API answers per person: a session, a library, an order, whether a
 * handout is readable. One cached copy of those could be served to someone
 * else. An endpoint that is safe to cache says so itself with @Header,
 * which runs after this and replaces it.
 */
export function noStoreByDefault(request: Request, response: Response, next: NextFunction) {
  response.setHeader("Cache-Control", "private, no-store");
  // NestJS mounts `.forRoutes("*")` as an Express wildcard prefix where `request.path`
  // is collapsed to `"/"` and the full matched route lives in `request.originalUrl`
  // (or `request.baseUrl + request.path`). Read `originalUrl` first so public media
  // and hosted booklet PDFs are never accidentally stamped `X-Robots-Tag: noindex`.
  const rawUrl = request.originalUrl || `${request.baseUrl ?? ""}${request.path ?? ""}`;
  const path = rawUrl.split("?")[0] || "/";
  if (!isIndexableApiAssetPath(path)) {
    response.setHeader("X-Robots-Tag", "noindex, nofollow");
  }
  next();
}
