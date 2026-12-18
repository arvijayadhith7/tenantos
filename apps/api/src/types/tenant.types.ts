export type TenantStatus = 'active' | 'inactive' | 'suspended' | 'pending';

export interface TenantContext {
  tenantId: string;
  databaseName: string;
  status: TenantStatus;
}
