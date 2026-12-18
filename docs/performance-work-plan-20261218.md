# Performance work plan — 2026-12-18

## Scope
Improve public-page delivery and first-load performance without changing canonical URLs, content, review workflow, access control, or public SEO semantics. Measure the live baseline first, then apply only changes that preserve the current `origin/main` behavior.

## Dependencies and contracts
- No database migration or breaking API contract change. The homepage may use
  an additive, purpose-built public read projection while the existing article
  list contract remains unchanged for SEO hubs, feeds, and discovery pages.
- Preserve the existing Next.js public routes, metadata, sitemaps, RSS, robots, and JSON-LD.
- Preserve the current API cache and revalidation semantics.

## Implementation candidates
- Reduce above-the-fold image bytes and ensure responsive `next/image` delivery with explicit dimensions and priority only for the true LCP asset.
- Avoid loading non-critical browser code before first interaction.
- Improve static asset cache headers where the app controls them.
- Keep the home page's server data fetches parallel and cached, with the
  smallest public article projection needed by its reading shelf and search.

## Verification
- `pnpm --filter @konkurcom/web typecheck`
- `pnpm --filter @konkurcom/web test`
- `pnpm --filter @konkurcom/web build`
- Inspect generated HTML/headers and compare a representative local production response.
- Re-probe the live domain after deployment if deployment access is available.

## Risks
- Image or font changes can shift CLS or Persian text rendering.
- A source-only change cannot affect production until the normal deployment workflow runs.
- This session will not add bulk SEO pages or alter competitor-derived copy.
