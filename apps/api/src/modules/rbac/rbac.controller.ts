import type { Request, Response } from 'express';
import { ForbiddenError } from '@tenantos/shared-utils';
import { rbacService } from './rbac.service.js';

export class RbacController {
  async listRoles(req: Request, res: Response): Promise<void> {
    if (!req.tenantContext) throw new ForbiddenError('Tenant context required');
    const roles = await rbacService.listRoles(req.tenantContext.connection);
    res.status(200).json({ success: true, data: roles });
  }
}

export const rbacController = new RbacController();
