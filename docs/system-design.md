# TenantOS System Design

## Request Lifecycle (Tenant-Scoped API)
1. **Authentication (`authenticate`)**: Validates the Bearer JWT access token.
2. **Tenant Resolution (`resolveTenant`)**: Resolves the tenant from a verified custom domain (`tenant_domains`) or the signed JWT `tenantId` claim. Raw client-supplied tenant IDs are never trusted.
3. **Membership Verification (`requireActiveMembership`)**: Confirms an `active` membership record in the Platform DB.
4. **RBAC Authorization (`requirePermission`)**: Checks Redis permission cache first; falls back to the tenant's isolated `user_roles` -> `role_permissions` -> `permissions` collections.
5. **Controller & Service Execution**: Operates strictly on `req.tenantContext.connection` via `getTenantModels(connection)`.
