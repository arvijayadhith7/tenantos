import type { Connection } from 'mongoose';
import type { JwtPayload, TenantStatus } from '@tenantos/shared-types';

export interface ResolvedTenantContext {
  tenantId: string;
  slug: string;
  databaseName: string;
  status: TenantStatus;
  connection: Connection;
}

export interface MembershipContext {
  membershipId: string;
  userId: string;
  tenantId: string;
  status: 'active' | 'invited' | 'suspended';
}

export type AuthenticatedRequestUser = JwtPayload;
