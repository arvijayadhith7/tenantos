export type TenantStatus = 'provisioning' | 'active' | 'suspended' | 'archived';
export type PlanTier = 'starter' | 'growth' | 'enterprise';
export type MembershipStatus = 'active' | 'invited' | 'suspended';
export type AuditOutcome = 'success' | 'failure' | 'denied';

export interface PlatformUser {
  id: string;
  email: string;
  fullName: string;
  isPlatformAdmin: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface TenantSummary {
  id: string;
  name: string;
  slug: string;
  status: TenantStatus;
  plan: PlanTier;
  createdAt: string;
}

export interface WorkspaceMembership {
  membershipId: string;
  tenantId: string;
  tenantName: string;
  tenantSlug: string;
  tenantStatus: TenantStatus;
  status: MembershipStatus;
  roleNames: string[];
}

export interface TenantBranding {
  displayName: string;
  logoUrl?: string;
  primaryColor: string;
  accentColor: string;
}

export interface RoleSummary {
  id: string;
  name: string;
  description?: string;
  isSystem: boolean;
  permissions: string[];
}

export interface PermissionItem {
  id: string;
  key: string;
  resource: string;
  action: string;
  description?: string;
}

export interface AuditLogEntry {
  id: string;
  actorEmail?: string;
  action: string;
  resource: string;
  outcome: AuditOutcome;
  createdAt: string;
}

export interface ApiErrorPayload {
  code: string;
  message: string;
  details?: unknown;
  requestId?: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiErrorPayload;
}
