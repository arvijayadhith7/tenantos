import type { Request, Response } from 'express';
import { ForbiddenError } from '@tenantos/shared-utils';
import { getPlatformAuditLogModel, getTenantModel } from '@/models/platform/index.js';

export class PlatformController {
  async overview(req: Request, res: Response): Promise<void> {
    if (!req.user?.isPlatformAdmin) {
      throw new ForbiddenError('Platform administrator privileges required');
    }
    const Tenant = getTenantModel();
    const PlatformAuditLog = getPlatformAuditLogModel();
    const [totalTenants, recentAuditLogs] = await Promise.all([
      Tenant.countDocuments(),
      PlatformAuditLog.find().sort({ createdAt: -1 }).limit(20).lean(),
    ]);
    res.status(200).json({
      success: true,
      data: { totalTenants, recentAuditLogs },
    });
  }
}

export const platformController = new PlatformController();
