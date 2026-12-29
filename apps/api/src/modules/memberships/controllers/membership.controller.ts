import type { Request, Response, NextFunction } from 'express';

import {
  getTenantMemberships,
  getTenantMembershipById,
  suspendMembership,
  reactivateMembership,
  removeMembership,
} from '../services/membership.service.js';
import type { MembershipListQueryInput } from '../validators/membership.validator.js';
import { AppError } from '../../../utils/errors/app-error.js';

const getRequestContext = (req: Request) => {
  if (!req.user) {
    throw new AppError('Authentication required.', 401);
  }

  if (!req.tenantContext) {
    throw new AppError('Tenant context is required.', 400);
  }

  return {
    userId: req.user.userId,
    tenantId: req.tenantContext.tenantId,
  };
};

// GET tenant memberships.
export const getTenantMembershipsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { userId, tenantId } = getRequestContext(req);

    const pagination = req.validatedData as MembershipListQueryInput;

    const result = await getTenantMemberships(userId, tenantId, pagination);

    res.status(200).json({
      success: true,
      message: 'Members fetched successfully.',
      data: result,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// GET one membership.
export const getTenantMembershipByIdController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { userId, tenantId } = getRequestContext(req);
    const membershipId = req.params.membershipId;

    if (typeof membershipId !== 'string') {
      throw new AppError('Invalid membership ID.', 400);
    }

    const membership = await getTenantMembershipById(userId, tenantId, membershipId);

    res.status(200).json({
      success: true,
      message: 'Membership fetched successfully.',
      data: membership,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// Suspend membership.
export const suspendMembershipController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { userId, tenantId } = getRequestContext(req);
    const membershipId = req.params.membershipId;

    if (typeof membershipId !== 'string') {
      throw new AppError('Invalid membership ID.', 400);
    }

    const membership = await suspendMembership(userId, tenantId, membershipId);

    res.status(200).json({
      success: true,
      message: 'Membership suspended successfully.',
      data: membership,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// Reactivate membership.
export const reactivateMembershipController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { userId, tenantId } = getRequestContext(req);
    const membershipId = req.params.membershipId;

    if (typeof membershipId !== 'string') {
      throw new AppError('Invalid membership ID.', 400);
    }

    const membership = await reactivateMembership(userId, tenantId, membershipId);

    res.status(200).json({
      success: true,
      message: 'Membership reactivated successfully.',
      data: membership,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// Remove membership.
export const removeMembershipController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { userId, tenantId } = getRequestContext(req);
    const membershipId = req.params.membershipId;

    if (typeof membershipId !== 'string') {
      throw new AppError('Invalid membership ID.', 400);
    }

    const membership = await removeMembership(userId, tenantId, membershipId);

    res.status(200).json({
      success: true,
      message: 'Membership removed successfully.',
      data: membership,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};
