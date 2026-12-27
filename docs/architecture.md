# TenantOS System Architecture

TenantOS is a **Multi-Tenant B2B SaaS** platform structured as a **modular monolith** in a `pnpm` workspace monorepo.

## High-Level Architecture

```mermaid
flowchart LR
  Client["React + Vite SPA (apps/web)"] -->|HTTPS / REST| Nginx["Nginx Reverse Proxy"]
  Nginx -->|/api/v1/*| API["Express Modular Monolith (apps/api)"]
  API -->|Global Identity & Registry| PlatformDB[("MongoDB: Platform DB")]
  API -->|Isolated Tenant Data| TenantDB[("MongoDB: Tenant DBs (1 per tenant)")]
  API -->|RBAC Permission Cache| Redis[("Redis Cache")]
```

## Monorepo Layout
- `apps/web`: React + TypeScript + Vite + Styled Components + React Router + Axios frontend.
- `apps/api`: Node.js + Express + TypeScript + Mongoose + Zod modular monolith backend.
- `packages/shared-types`: Shared TypeScript domain interfaces and response types.
- `packages/shared-utils`: Shared `AppError` hierarchy, slug normalization, and deterministic DB naming.
- `packages/api-contracts`: Shared Zod validation schemas and request/response contracts.
- `infrastructure/`: Dockerfiles, Nginx config, MongoDB init scripts, and monitoring configs.

## Backend Request Pipeline (Tenant-Scoped)
1. Incoming request arrives at Express.
2. Validate canonical hostname (`Host` header / verified custom domain).
3. Resolve tenant via trusted `tenant_registry` and `tenant_domains` (never trust client-supplied tenant IDs).
4. Authenticate global user via JWT Bearer token.
5. Validate active tenant membership in Platform DB (`memberships`).
6. Bind authenticated user + resolved tenant context onto the request.
7. Evaluate user permissions (`authorization.middleware` + Redis permission cache).
8. Resolve the isolated tenant `mongoose.Connection` from `TenantConnectionManager`.
9. Execute the controller/service operation using tenant-connection-bound models.
10. Record audit events in `tenant_audit_logs` or `platform_audit_logs`.
