import type { Request, Response } from 'express';
import { UnauthorizedError } from '@tenantos/shared-utils';
import { tenantsService } from './tenants.service.js';
import { CreateTenantRequestSchema } from './tenants.validation.js';

export class TenantsController {
  async list(_req: Request, res: Response): Promise<void> {
    const tenants = await tenantsService.listTenants();
    res.status(200).json({ success: true, data: tenants });
  }

  async create(req: Request, res: Response): Promise<void> {
    if (!req.user) throw new UnauthorizedError();
    const input = CreateTenantRequestSchema.parse(req.body);
    const tenant = await tenantsService.createTenant(req.user.sub, input);
    res.status(201).json({ success: true, data: tenant });
  }
}

export const tenantsController = new TenantsController();
