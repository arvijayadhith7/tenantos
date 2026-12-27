# TenantOS — Detailed Project Specification & Engineering Blueprint

## 1. Overall Concept
**TenantOS** is an enterprise-grade, multi-tenant B2B SaaS platform. Multiple organizations (tenants) share a single deployed application while maintaining strict isolation of their users, business data, roles, permissions, branding, and workspace configurations.

---

## 2. UI/UX Design & Frontend Architecture (`apps/web`)
Built with **React, TypeScript, Vite, Styled Components, React Router, TanStack Query, Axios, and Lucide React**:
- **Design System:** Clean SaaS light-neutral palette (`#f8fafc` canvas, `#ffffff` elevated cards, `#0f172a` primary text, `#2563eb` accent, `#e2e8f0` subtle borders), consistent `6px`/`8px`/`12px` radii, responsive CSS Grid/Flexbox layouts with mobile drawer navigation.
- **Core Screens (10 Views):**
  1. **Login** (`/login`) — Global email/password sign-in with Zod validation.
  2. **Registration** (`/register`) — Global user onboarding.
  3. **Forgot Password** (`/forgot-password`) — Account recovery request.
  4. **Workspace Selection** (`/workspaces`) — Lists active tenant memberships and switches tenant-scoped JWT context.
  5. **Tenant Dashboard** (`/dashboard`) — Active workspace summary, user identity, and backend health probe.
  6. **User Management** (`/users`) — Lists and manages members within the active tenant.
  7. **Roles & Permissions** (`/roles`) — Manages tenant-scoped RBAC roles and `resource:action` permissions.
  8. **Branding Settings** (`/branding`) — White-label display name, logo URL, and hex color configuration.
  9. **Platform Super Admin** (`/platform-admin`) — Cross-tenant lifecycle overview (restricted to `isPlatformAdmin`).
  10. **Profile & Account Settings** (`/profile`) — Global user profile management.

---

## 3. Backend Modular-Monolith Architecture (`apps/api`)
Built with **Node.js, Express.js, TypeScript, Mongoose, Zod, and JWT**:
- **Domain Modules:** `auth`, `users`, `tenants`, `memberships`, `invitations`, `rbac`, `branding`, `projects`, `audit`, `platform`.
- **10-Step Request Lifecycle (Tenant-Scoped):**
  1. Incoming request
  2. Canonical hostname validation
  3. Trusted tenant resolution via `tenant_registry` / `tenant_domains`
  4. Global user authentication (JWT Bearer)
  5. Active membership verification (`memberships`)
  6. Bind authenticated user + tenant context onto request
  7. Dynamic RBAC evaluation (`authorization.middleware` + Redis cache)
  8. Resolve isolated tenant `mongoose.Connection` (`TenantConnectionManager`)
  9. Execute controller/service on tenant-bound models
  10. Record audit event (`tenant_audit_logs` / `platform_audit_logs`)

---

## 4. Authentication System
- **Global User Identity:** Users authenticate once globally (`users` collection in Platform DB).
- **JWT + Refresh Token Rotation:** Short-lived access tokens (`15m`) + rotated refresh tokens (`7d`) stored hashed in `refresh_tokens`.
- **Workspace Switching:** Issuing a tenant-scoped token verifies active `memberships` and `active` tenant status before binding `tenantId`.

---

## 5. Database Design & Isolation (RLS / Database-per-Tenant)
- **Central Platform DB (`tenantos_platform`):** `users`, `tenants`, `memberships`, `tenant_registry` (stores `secretRef` only — never raw DB passwords), `tenant_domains`, `invitations`, `refresh_tokens`, `platform_audit_logs`.
- **Isolated Tenant DBs (`tenantos_t_<slug>`):** `roles`, `permissions`, `role_permissions`, `user_roles`, `branding`, `projects`, `settings`, `tenant_audit_logs`.
- **Row-Level & Connection-Level Isolation:**
  - Every tenant gets a dedicated MongoDB database and connection pool (`TenantConnectionManager`).
  - Tenant Mongoose schemas are registered strictly per `Connection` — never via the global Mongoose registry.
  - Client-supplied `tenantId` or `databaseName` values are never trusted.

---

## 6. Security Testing Process
Every PR targeting `develop` or `main` should verify:
1. **Cross-Tenant Isolation:** Token scoped to Tenant A cannot read/write Tenant B resources.
2. **Suspended Tenant Blocking:** Requests to a `suspended` or `archived` tenant are rejected (`403 Forbidden`).
3. **RBAC Enforcement:** Users without `resource:action` permission receive `403 Forbidden` regardless of UI state.
4. **Session & Token Security:** Expired/tampered JWTs and reused refresh tokens are rejected (`401 Unauthorized`).
5. **Secret & Hygiene CI:** `.env` files, private keys, and conflict markers are blocked by `.github/workflows/ci.yml`.

---

## 7. Development & Git Workflow
- **Branches:** `main` (production) ← `develop` (integration) ← `feature/{vijay,nitin,akhilesh,hariram}`.
- **Standards:** Strict TypeScript, Zod validation, centralized error handling, no force-push or direct push to `main`, daily meaningful commits on individual branches.
