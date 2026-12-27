import type { Connection } from 'mongoose';

export interface TenantContext {
  tenantId: string;
  databaseName: string;
  connection: Connection;
}
