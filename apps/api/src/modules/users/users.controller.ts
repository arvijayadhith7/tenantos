import type { Request, Response } from 'express';
import { UnauthorizedError } from '@tenantos/shared-utils';
import { usersService } from './users.service.js';

export class UsersController {
  async me(req: Request, res: Response): Promise<void> {
    if (!req.user) {
      throw new UnauthorizedError();
    }
    const profile = await usersService.getProfile(req.user.sub);
    res.status(200).json({ success: true, data: profile });
  }
}

export const usersController = new UsersController();
