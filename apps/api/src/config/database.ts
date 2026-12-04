import { env } from './env.js';

export const databaseConfig = {
  platformUri: env.PLATFORM_MONGODB_URI,
  tenantHost: env.TENANT_MONGODB_HOST,
  maxTenantPoolSize: 10,
  serverSelectionTimeoutMS: 5000,
} as const;
