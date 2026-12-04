import type { Connection } from 'mongoose';
import { getTenantModels } from '@/infrastructure/database/tenant-model-registry.js';

export class RbacService {
  async listRoles(tenantConnection: Connection) {
    const models = getTenantModels(tenantConnection);
    return models.Role.find().sort({ name: 1 }).lean();
  }

  hasPermission(granted: string[], required: string): boolean {
    if (granted.includes('*:*')) return true;
    const normalized = required.toLowerCase();
    const [resource] = normalized.split(':');
    return granted.includes(normalized) || (resource ? granted.includes(`${resource}:*`) : false);
  }
}

export const rbacService = new RbacService();
