FROM node:22-alpine AS base
WORKDIR /app
RUN corepack enable

COPY pnpm-workspace.yaml package.json pnpm-lock.yaml* ./
COPY packages ./packages
COPY apps/api ./apps/api

RUN pnpm install --frozen-lockfile || pnpm install
RUN pnpm --filter @tenantos/api build

EXPOSE 4000
CMD ["node", "apps/api/dist/server.js"]
