# TenantOS

Enterprise-grade, multi-tenant B2B SaaS platform built as a **modular monolith** with **Database-per-Tenant** isolation on MongoDB.

## Tech Stack
- **Frontend (`apps/web`):** React, TypeScript, Vite, Styled Components, React Router, TanStack Query, Axios, Lucide React
- **Backend (`apps/api`):** Node.js, Express, TypeScript, Mongoose, Zod, JWT, Redis
- **Shared Packages (`packages/*`):** `shared-types`, `shared-utils`, `api-contracts`
- **Infrastructure (`infrastructure/`):** Docker, Nginx, MongoDB, Redis, Prometheus, GitHub Actions

## Getting Started

```bash
# 1. Copy environment variables (never commit .env)
cp .env.example .env

# 2. Start MongoDB & Redis
docker compose up -d

# 3. Install dependencies
pnpm install

# 4. Run frontend & backend concurrently
pnpm dev
```

- **Frontend:** `http://localhost:5173`
- **Backend API:** `http://localhost:4000`
- **Health Check:** `http://localhost:4000/health`

## Workspace Commands

| Command | Description |
| :--- | :--- |
| `pnpm dev` | Run `apps/web` and `apps/api` in watch mode |
| `pnpm dev:web` | Run frontend dev server only |
| `pnpm dev:api` | Run backend API server only |
| `pnpm typecheck` | Run TypeScript type checks across all workspaces |
| `pnpm lint` | Run ESLint across the repository |
| `pnpm format:check` | Check Prettier formatting |
| `pnpm test` | Run all test suites |
| `pnpm build` | Build packages, API, and Web production bundles |

## Documentation
- [Architecture](docs/architecture.md)
- [System Design](docs/system-design.md)
- [Database Design](docs/database-design.md)
- [API Documentation](docs/api-documentation.md)
- [Security Model](docs/security-model.md)
- [Development Guide](docs/development-guide.md)
- [Git Workflow](docs/GIT_WORKFLOW.md)
