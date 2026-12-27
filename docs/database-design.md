# TenantOS Database Design

TenantOS uses a **Database-per-Tenant** architecture on MongoDB paired with a **Central Platform Database**.

```mermaid
erDiagram
  PLATFORM_USERS ||--o{ MEMBERSHIPS : has
  TENANTS ||--o{ MEMBERSHIPS : contains
  TENANTS ||--|| TENANT_REGISTRY : maps_to
  TENANTS ||--o{ TENANT_DOMAINS : owns
  TENANTS ||--o{ INVITATIONS : issues
  PLATFORM_USERS ||--o{ REFRESH_TOKENS : holds
```

## 1. Central Platform Database (`tenantos_platform`)
| Collection | Purpose |
| :--- | :--- |
| `users` | Global user identity, credentials hash, platform admin flag |
| `tenants` | Organization metadata, slug, plan tier, lifecycle status (`provisioning`, `active`, `suspended`, `archived`) |
| `memberships` | Maps global `userId` to `tenantId` with membership status |
| `tenant_registry` | Maps `tenantId` to `databaseName` and `secretRef` (never raw DB passwords) |
| `tenant_domains` | Verified subdomains and custom domains mapped to `tenantId` |
| `invitations` | Pending workspace invitations with hashed tokens and expiry |
| `refresh_tokens` | Rotated refresh token records for session revocation |
| `platform_audit_logs` | Cross-platform administrative and security audit trail |

## 2. Isolated Tenant Database (`tenantos_t_<slug>`)
Registered strictly per `mongoose.Connection` (never via global `mongoose.model`):
| Collection | Purpose |
| :--- | :--- |
| `roles` | Tenant-scoped RBAC roles |
| `permissions` | Fine-grained `resource:action` permission catalog |
| `role_permissions` | Many-to-many mapping between roles and permissions |
| `user_roles` | Assigns tenant roles to global `userId` |
| `branding` | White-label display name, logo URL, primary/accent colors |
| `projects` | Tenant-scoped workspace projects |
| `settings` | Tenant configuration key-value store |
| `tenant_audit_logs` | Tenant-specific security and activity audit trail |
