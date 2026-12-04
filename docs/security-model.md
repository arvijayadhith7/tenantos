# TenantOS Security Model

- **Tenant Isolation:** Global Mongoose model registry is never used for tenant data. Every tenant model is bound to its dedicated `mongoose.Connection`.
- **No Raw DB Passwords in DB:** `tenant_registry` stores only `secretRef`; `SecretProvider` resolves credentials from environment/vault at runtime.
- **No Client-Trusted Tenant IDs:** `resolveTenant` derives tenant context from verified domains or signed JWT claims.
- **Passwords:** Hashed using `crypto.scryptSync` with per-user 16-byte random salts and verified with `crypto.timingSafeEqual`.
- **HTTP Hardening:** `helmet`, strict `cors`, request-size limits (`1mb`), and rate limiting on auth routes.
- **Secrets:** `.env` files are gitignored and blocked by CI (`Repository Hygiene & Secret Guard`).
