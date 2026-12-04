# TenantOS API Contracts

All request/response contracts are typed in `@tenantos/shared-types` and validated with Zod in `@tenantos/api-contracts`.

## Implementation Status Legend
- **Pending (Member 1 — Auth/Users/Memberships)**: Contracts defined; backend implementation owned by Member 1.
- **Pending (Member 2 — Multi-Tenancy)**: Contracts defined; backend implementation owned by Member 2.
- **Pending (Member 3 — RBAC & Audit)**: Contracts defined; backend implementation owned by Member 3.

## Endpoints & Contracts

| Area | Method & Path | Owner | Status |
| :--- | :--- | :--- | :--- |
| Health | `GET /health` | Team Lead | Contract & Integration Ready |
| Auth | `POST /api/v1/auth/register` | Member 1 | Pending Backend |
| Auth | `POST /api/v1/auth/login` | Member 1 | Pending Backend |
| Auth | `POST /api/v1/auth/refresh` | Member 1 | Pending Backend |
| Auth | `POST /api/v1/auth/logout` | Member 1 | Pending Backend |
| Auth | `POST /api/v1/auth/forgot-password` | Member 1 | Pending Backend |
| Users | `GET /api/v1/users/me` | Member 1 | Pending Backend |
| Users | `PATCH /api/v1/users/me` | Member 1 | Pending Backend |
| Workspaces | `GET /api/v1/memberships/me` | Member 1 | Pending Backend |
| Workspaces | `POST /api/v1/auth/switch-tenant` | Member 1 | Pending Backend |
| Tenants | `GET /api/v1/tenants` | Member 2 | Pending Backend |
| Tenants | `POST /api/v1/tenants` | Member 2 | Pending Backend |
| Branding | `GET / PUT /api/v1/branding` | Member 2 / Lead | Pending Backend |
| RBAC | `GET / POST /api/v1/rbac/roles` | Member 3 | Pending Backend |
| RBAC | `GET /api/v1/rbac/permissions` | Member 3 | Pending Backend |
| Audit | `GET /api/v1/audit/logs` | Member 3 | Pending Backend |
