/* global db */
const platformDb = db.getSiblingDB('tenantos_platform');

platformDb.createCollection('platform_users');
platformDb.createCollection('tenants');
platformDb.createCollection('memberships');
platformDb.createCollection('tenant_registry');
platformDb.createCollection('tenant_domains');
platformDb.createCollection('invitations');
platformDb.createCollection('refresh_tokens');
platformDb.createCollection('platform_audit_logs');
