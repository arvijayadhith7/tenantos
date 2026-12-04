import type { Request, Response } from 'express';
import { ForbiddenError } from '@tenantos/shared-utils';
import { getTenantModels } from '@/infrastructure/database/tenant-model-registry.js';

export class AuditController {
  async listTenantLogs(req: Request, res: Response): Promise<void> {
    if (!req.tenantContext) throw new ForbiddenError('Tenant context required');
    const models = getTenantModels(req.tenantContext.connection);
    const logs = await models.TenantAuditLog.find().sort({ createdAt: -1 }).limit(100).lean();
    res.status(200).json({ success: true, data: logs });
  }
}

export const auditController = new AuditController();
