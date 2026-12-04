# TenantOS API Documentation

Base URL: `/api/v1`

## Health Checks
- `GET /health` — Liveness probe (`200 OK`)
- `GET /health/ready` — Readiness probe checking Platform MongoDB connectivity (`200 OK` or `503 Service Unavailable`)

## Core Modules
- `/api/v1/auth` — `POST /register`, `POST /login`, `POST /refresh`
- `/api/v1/users` — `GET /me`
- `/api/v1/tenants` — `GET /`, `POST /`
- `/api/v1/memberships` — `GET /me`
- `/api/v1/invitations` — `GET /` (tenant-scoped, `invitations:read`)
- `/api/v1/rbac` — `GET /roles` (tenant-scoped, `rbac:read`)
- `/api/v1/branding` — `GET /` (tenant-scoped)
- `/api/v1/projects` — `GET /` (tenant-scoped, `projects:read`)
- `/api/v1/audit` — `GET /logs` (tenant-scoped, `audit:read`)
- `/api/v1/platform` — `GET /overview` (platform admin only)
