import type { Request, Response } from 'express';
import { ForbiddenError } from '@tenantos/shared-utils';
import { getTenantModels } from '@/infrastructure/database/tenant-model-registry.js';

export class ProjectsController {
  async list(req: Request, res: Response): Promise<void> {
    if (!req.tenantContext) throw new ForbiddenError('Tenant context required');
    const models = getTenantModels(req.tenantContext.connection);
    const projects = await models.Project.find().sort({ createdAt: -1 }).lean();
    res.status(200).json({ success: true, data: projects });
  }
}

export const projectsController = new ProjectsController();
