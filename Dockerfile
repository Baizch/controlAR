FROM node:26.15.1-trixie-slim AS app

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/frontend/package.json apps/frontend/package.json
COPY apps/backend/package.json apps/backend/package.json
COPY packages/shared/package.json packages/shared/package.json

RUN npm install --global pnpm@12.30.1 && pnpm install --frozen-lockfile

COPY . .
RUN pnpm --filter @controlar/shared build && pnpm --filter @controlar/backend build

# Keep this tag aligned with @playwright/test in apps/frontend/package.json.
FROM mcr.microsoft.com/playwright:v1.66.1-noble AS e2e
WORKDIR /app
COPY --from=app /usr/local/ /usr/local/
COPY --from=app /app/ /app/
