import type { Request, Response } from 'express';
import { ForbiddenError } from '@tenantos/shared-utils';
import { getTenantModels } from '@/infrastructure/database/tenant-model-registry.js';

export class BrandingController {
  async getBranding(req: Request, res: Response): Promise<void> {
    if (!req.tenantContext) throw new ForbiddenError('Tenant context required');
    const models = getTenantModels(req.tenantContext.connection);
    const branding = await models.Branding.findOne().lean();
    res.status(200).json({ success: true, data: branding });
  }
}

export const brandingController = new BrandingController();
