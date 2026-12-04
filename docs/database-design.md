# TenantOS Database Design

TenantOS uses a **Database-per-Tenant** architecture on MongoDB.

## Global Platform Database (`tenantos_platform`)
Collections registered on `platformConnection`:
- `platform_users`
- `tenants`
- `memberships`
- `tenant_registry` (stores `databaseName` and `secretRef`, never raw passwords)
- `tenant_domains`
- `invitations`
- `refresh_tokens`
- `platform_audit_logs`

## Isolated Tenant Databases (`tenantos_t_<slug>`)
Collections registered strictly per `Connection` via `getTenantModels(connection)`:
- `roles`
- `permissions`
- `role_permissions`
- `user_roles`
- `branding`
- `projects`
- `settings`
- `tenant_audit_logs`
