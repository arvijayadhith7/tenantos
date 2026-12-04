export type TenantStatus = 'provisioning' | 'active' | 'suspended' | 'archived';

export type PlanTier = 'starter' | 'growth' | 'enterprise';

export interface TenantSummary {
  id: string;
  name: string;
  slug: string;
  status: TenantStatus;
  plan: PlanTier;
  createdAt: string;
}

export interface TenantDomainInfo {
  domain: string;
  isPrimary: boolean;
  verified: boolean;
}
