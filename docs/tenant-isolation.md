# TenantOS Tenant Isolation Model

TenantOS enforces **Database-per-Tenant** isolation so no tenant's business data ever shares a database or Mongoose model registry with another tenant.

```mermaid
flowchart TD
  Req["Incoming API Request"] --> Host["Validate Hostname / Verified Domain"]
  Host --> Reg["Lookup tenant_registry (Platform DB)"]
  Reg --> Sec["Resolve DB URI via SecretProvider (secretRef)"]
  Sec --> Pool["TenantConnectionManager.getConnection(tenantId)"]
  Pool --> Models["getTenantModels(connection) — Connection-scoped"]
```

## Non-Negotiable Isolation Rules
1. **Never trust client-supplied tenant IDs or database names** in request bodies, query params, or unverified headers.
2. **Never store raw tenant DB passwords in `tenant_registry`** — store only a `secretRef` resolved by a backend secret manager / environment provider.
3. **Never register tenant models on the global Mongoose instance** (`mongoose.model(...)`) — always bind schemas to the tenant's own `mongoose.Connection`.
4. **Block suspended or archived tenants** at the `tenant-resolver` middleware before any controller runs.
