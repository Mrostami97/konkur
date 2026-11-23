FROM node:24-bookworm-slim AS base
RUN corepack enable
WORKDIR /repo

FROM base AS deps
COPY pnpm-workspace.yaml package.json pnpm-lock.yaml ./
COPY patches patches
COPY apps/web/package.json apps/web/package.json
RUN pnpm install --frozen-lockfile --filter @konkurcom/web...

FROM deps AS build
COPY apps/web apps/web
ENV NEXT_OUTPUT_MODE=standalone
RUN pnpm --filter @konkurcom/web run build

FROM base AS runtime
ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
WORKDIR /app

# Next's standalone output contains only the server files and traced runtime
# dependencies. Keeping static/public assets beside the generated monorepo
# server avoids shipping the full pnpm store and source tree (previously
# ~1.65 GB on the VPS).
COPY --chown=node:node --from=build /repo/apps/web/.next/standalone ./
COPY --chown=node:node --from=build /repo/apps/web/.next/static ./apps/web/.next/static
COPY --chown=node:node --from=build /repo/apps/web/public ./apps/web/public
COPY --chown=node:node ops/check-deploy-gateway.mjs ./ops/check-deploy-gateway.mjs
USER node
EXPOSE 3000
CMD ["node", "apps/web/server.js"]
