import type { Request, Response } from 'express';
import { UnauthorizedError } from '@tenantos/shared-utils';
import { membershipsService } from './memberships.service.js';

export class MembershipsController {
  async listMine(req: Request, res: Response): Promise<void> {
    if (!req.user) throw new UnauthorizedError();
    const memberships = await membershipsService.listForUser(req.user.sub);
    res.status(200).json({ success: true, data: memberships });
  }
}

export const membershipsController = new MembershipsController();
