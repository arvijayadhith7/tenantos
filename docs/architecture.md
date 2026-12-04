# TenantOS Architecture

TenantOS is structured as a **modular monolith** in a `pnpm` workspace monorepo:

- `apps/web` — React + TypeScript + Vite SPA with Styled Components, React Router, and TanStack Query.
- `apps/api` — Node.js + Express + TypeScript modular backend with strict module boundaries.
- `packages/shared-types` — Cross-app TypeScript interfaces and domain types.
- `packages/shared-utils` — Shared error classes and deterministic tenant naming helpers.
- `packages/api-contracts` — Shared Zod schemas for request/response validation.
- `infrastructure/` — Docker, Nginx, MongoDB initialization, and Prometheus monitoring configs.
