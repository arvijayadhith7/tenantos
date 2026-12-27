<p align="center">
  <img src="docs/assets/tenantos-banner.svg" alt="TenantOS Banner" width="100%" />
</p>

<h1 align="center">TenantOS: Enterprise Multi-Tenant B2B SaaS Engine</h1>

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/Node.js-Express-339933?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js" />
  <img src="https://img.shields.io/badge/MongoDB-Database_per_Tenant-47A248?style=for-the-badge&logo=mongodb&logoColor=white" alt="MongoDB" />
  <img src="https://img.shields.io/badge/Redis-RBAC_Cache-DC382D?style=for-the-badge&logo=redis&logoColor=white" alt="Redis" />
  <img src="https://img.shields.io/badge/pnpm-Monorepo-F69220?style=for-the-badge&logo=pnpm&logoColor=white" alt="pnpm" />
</p>

**TenantOS** is an enterprise-grade **Multi-Tenant B2B SaaS platform** built as a modular monolith in a `pnpm` workspace. It enables multiple organizations to share a single deployed application while enforcing strict isolation of their databases, users, roles, permissions, branding, and workspace configurations.

---

## Core Architecture & Capabilities

| Core Feature | Description |
| :--- | :--- |
| **Database-per-Tenant Isolation** | Dedicated MongoDB database per organization via `TenantConnectionManager` and connection-scoped Mongoose models. |
| **Global User Identity & JWT** | Single global account (`users`) with `scrypt` password hashing, JWT access tokens, refresh token rotation, and company switching. |
| **Trusted Tenant Resolution** | Resolves active tenants strictly from verified domains or signed JWT claims — never trusting client-supplied tenant IDs. |
| **Dynamic RBAC & Redis Cache** | Fine-grained `resource:action` permissions evaluated per tenant with tenant-scoped Redis permission caching. |
| **White-Label Branding** | Per-tenant workspace display name, logo, and theme color configuration. |
| **Audit & Security Trail** | Separate `platform_audit_logs` and `tenant_audit_logs` for compliance and security monitoring. |

---

## Quick Start

### Prerequisites
- **Node.js** `>= 20`
- **pnpm** `>= 9`
- **MongoDB** & **Redis** (local or Docker)

### Setup & Verification

```bash
# 1. Clone the repository
git clone https://github.com/arvijayadhith7/tenantos.git
cd tenantos

# 2. Copy environment template (never commit .env)
cp .env.example .env

# 3. Install workspace dependencies
pnpm install

# 4. Build, typecheck, and lint shared packages
pnpm build
pnpm typecheck
pnpm lint
```

---

## Documentation

| Resource | Description |
| :--- | :--- |
| [Project Specification](docs/PROJECT_SPECIFICATION.md) | Complete system specification, UI/UX plan, RLS model, and security testing process |
| [Architecture](docs/architecture.md) | High-level modular monolith architecture and 10-step request lifecycle |
| [Database Design](docs/database-design.md) | Central Platform DB and Isolated Tenant DB schemas & ER diagram |
| [API Contracts](docs/api-contracts.md) | Endpoint inventory, ownership, and implementation status |
| [Authentication Flow](docs/authentication-flow.md) | Global identity, JWT issuance, and workspace switching sequence |
| [Tenant Isolation](docs/tenant-isolation.md) | Database-per-Tenant connection management and secret resolution |
| [RBAC Flow](docs/rbac-flow.md) | Dynamic role-permission evaluation and Redis caching |
| [Team Responsibilities](docs/team-responsibilities.md) | Strict module ownership across the 4-member engineering team |
| [GitHub Workflow](docs/github-workflow.md) | Branching rules, PR process, and Infotact contribution checklist |

---

## Team & Branch Ownership

| Member | Role | Branch | Primary Scope |
| :--- | :--- | :--- | :--- |
| **Vijay** (`@arvijayadhith7`) | Team Lead | `feature/vijay` | System architecture, shared contracts, integration, leadership, Docker & CI |
| **Nitin** (`@NitinTaul`) | Frontend UI/UX | `feature/nitin` | `apps/web/` — React + Vite SPA, layouts, auth, dashboard & admin screens |
| **Akhilesh Tiwari** (`@Akhilesh-tiwari21`) | Backend & DB | `feature/akhilesh` | `modules/tenants/`, `infrastructure/database/`, tenant resolver & provisioning |
| **Hariram** (`@Code-with-Hariram`) | Auth, RBAC & Security | `feature/hariram` | `modules/auth/`, `rbac/`, `audit/`, authorization middleware & Redis cache |

---

## Architecture Overview

```mermaid
flowchart LR
  Client["React + Vite SPA (apps/web)"] -->|HTTPS / REST| Nginx["Nginx Reverse Proxy"]
  Nginx -->|/api/v1/*| API["Express Modular Monolith (apps/api)"]
  API -->|Global Identity & Registry| PlatformDB[("MongoDB: Platform DB")]
  API -->|Isolated Tenant Data| TenantDB[("MongoDB: Tenant DBs")]
  API -->|RBAC Permission Cache| Redis[("Redis Cache")]
```
