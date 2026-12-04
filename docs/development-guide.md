# TenantOS Development Guide

## Prerequisites
- Node.js >= 20
- pnpm >= 9
- Docker (for local MongoDB and Redis)

## Quick Start
1. Copy `.env.example` to `.env` and adjust secrets if needed.
2. Start local MongoDB & Redis:
   ```bash
   docker compose up -d
   ```
3. Install dependencies:
   ```bash
   pnpm install
   ```
4. Run both apps in development mode:
   ```bash
   pnpm dev
   ```

## Quality Checks
- `pnpm typecheck` — Strict TypeScript check across all workspaces
- `pnpm lint` — ESLint across all packages and apps
- `pnpm format:check` — Prettier formatting check
- `pnpm test` — Run Vitest suites
- `pnpm build` — Build shared packages, API, and Web SPA

See [GIT_WORKFLOW.md](./GIT_WORKFLOW.md) for branching and PR rules.
