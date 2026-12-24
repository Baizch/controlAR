FROM node:26.15.1-trixie-slim

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/frontend/package.json apps/frontend/package.json
COPY apps/backend/package.json apps/backend/package.json
COPY packages/shared/package.json packages/shared/package.json

RUN npm install --global pnpm@12.30.1 && pnpm install --frozen-lockfile

COPY . .
RUN pnpm --filter @controlar/shared build && pnpm --filter @controlar/backend build
