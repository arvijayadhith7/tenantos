export type PermissionString = `${string}:${string}`;

export interface RoleSummary {
  id: string;
  name: string;
  description?: string;
  isSystem: boolean;
  permissions: PermissionString[];
}

export type AuditOutcome = 'success' | 'failure' | 'denied';
