import type { NextFunction, Request, Response } from 'express';
import { ForbiddenError, UnauthorizedError } from '@tenantos/shared-utils';
import { getMembershipModel } from '@/models/platform/index.js';

export async function requireActiveMembership(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    if (!req.user) {
      next(new UnauthorizedError('Authentication required'));
      return;
    }
    if (!req.tenantContext) {
      next(new ForbiddenError('Tenant context is required'));
      return;
    }

    const Membership = getMembershipModel();
    const membership = await Membership.findOne({
      userId: req.user.sub,
      tenantId: req.tenantContext.tenantId,
    });

    if (!membership || membership.status !== 'active') {
      next(new ForbiddenError('Active tenant membership required'));
      return;
    }

    req.membership = {
      membershipId: String(membership._id),
      userId: req.user.sub,
      tenantId: req.tenantContext.tenantId,
      status: membership.status,
    };

    next();
  } catch (err) {
    next(err);
  }
}
