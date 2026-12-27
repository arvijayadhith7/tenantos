# TenantOS Dynamic RBAC Flow

Permissions are evaluated per tenant using `resource:action` keys and cached in Redis under tenant-scoped keys.

```mermaid
flowchart LR
  Req["Authenticated Request + TenantContext"] --> Cache{"Redis: tenant:{tenantId}:user:{userId}:permissions"}
  Cache -- Hit --> Eval["Evaluate Required Permission"]
  Cache -- Miss --> DB["Query user_roles -> role_permissions -> permissions (Tenant DB)"]
  DB --> WriteCache["Store in Redis (TTL 300s)"]
  WriteCache --> Eval
  Eval -- Allowed --> Ctrl["Controller"]
  Eval -- Denied --> Err["403 Forbidden + Audit Log"]
```

## Authorization Rules
- Hiding UI buttons is **never** sufficient authorization; backend `authorization.middleware` is mandatory on every protected endpoint.
- Cache keys **must** include `tenantId` (`tenant:{tenantId}:user:{userId}:permissions`) to prevent cross-tenant cache poisoning.
- Role or permission updates must invalidate affected user cache entries.
