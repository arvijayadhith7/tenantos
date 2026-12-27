# TenantOS Team Responsibilities & Strict Ownership

| Role | Member | Branch | Owned Modules & Scope |
| :--- | :--- | :--- | :--- |
| **Team Lead** | Vijay | `feature/vijay` | System architecture, monorepo structure, `apps/web/`, `packages/shared-types/`, `packages/shared-utils/`, `packages/api-contracts/`, frontend-backend integration, testing coordination, Docker & Nginx, documentation, PR reviews & merges |
| **Member 1** | Nitin | `feature/nitin` | Global user identity, registration & login, password hashing, JWT authentication, refresh token rotation, membership management, company switching (`apps/api/src/modules/auth/`, `users/`, `memberships/`) |
| **Member 2** | Akhilesh Tiwari | `feature/akhilesh` | Tenant registry, tenant resolver, Database-per-Tenant, `TenantConnectionManager`, tenant provisioning & lifecycle (`apps/api/src/modules/tenants/`, `apps/api/src/infrastructure/database/`) |
| **Member 3** | Hariram | `feature/hariram` | Role & permission models, dynamic RBAC algorithm, authorization middleware, Redis permission cache, audit logging, security testing (`apps/api/src/modules/rbac/`, `audit/`, `authorization.middleware`) |

## Coordination Rules
- Do not independently overwrite modules owned by another member.
- Shared files (`packages/*`, `docs/*`, root configs) must be updated through reviewed Pull Requests.
