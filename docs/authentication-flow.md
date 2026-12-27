# TenantOS Authentication Flow

TenantOS separates **Global User Identity** from **Tenant Membership & Workspace Context**.

```mermaid
sequenceDiagram
  participant U as User (SPA)
  participant A as Auth Module (Member 1)
  participant P as Platform DB
  U->>A: POST /api/v1/auth/login (email, password)
  A->>P: Verify user in platform users
  A-->>U: Access Token (JWT) + Refresh Token
  U->>A: GET /api/v1/memberships/me
  A->>P: Fetch active tenant memberships
  A-->>U: Workspace list
  U->>A: POST /api/v1/auth/switch-tenant (tenantSlug)
  A->>P: Verify active membership & tenant status
  A-->>U: Tenant-scoped Access Token (with tenantId)
```

## Security Rules
- Passwords are hashed using a strong KDF (`scrypt` or `argon2id`) and compared in constant time.
- Refresh tokens are rotated on every use and stored hashed in `refresh_tokens`.
- Global auth endpoints (`/auth/login`, `/auth/register`, `/auth/refresh`) run without requiring a pre-resolved tenant DB connection.
