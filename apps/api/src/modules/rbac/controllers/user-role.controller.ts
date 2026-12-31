import type { Request, Response, NextFunction } from 'express';

import {
  getUserRoles,
  assignRoleToUser,
  removeRoleFromUser,
} from '../services/user-role.service.js';

import type {
  AssignUserRoleInput,
  UserParamsInput,
  UserRoleParamsInput,
} from '../validators/user-role.validator.js';
import type { TenantContext } from '../../../types/tenant.types.js';

interface RequestContext {
  userId: string;
  tenantContext: TenantContext;
}

const getRequestContext = (req: Request): RequestContext => {
  if (!req.user || !req.tenantContext) {
    throw new Error('Authenticated tenant context is missing.');
  }

  return {
    userId: req.user.userId,
    tenantContext: req.tenantContext,
  };
};

// GET /users/:userId/roles
export const getUserRolesController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { tenantContext } = getRequestContext(req);

    const { userId } = req.validatedData as UserParamsInput;

    const roles = await getUserRoles(tenantContext, userId);

    res.status(200).json({
      success: true,
      message: 'User roles fetched successfully.',
      data: roles,
    });
  } catch (error) {
    next(error);
  }
};

// POST /user-roles
export const assignRoleToUserController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { userId: actorUserId, tenantContext } = getRequestContext(req);

    const { userId, roleId } = req.validatedData as AssignUserRoleInput;

    const result = await assignRoleToUser(tenantContext, actorUserId, userId, roleId);

    res.status(200).json({
      success: true,
      message: 'Role assigned to user successfully.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /users/:userId/roles/:roleId
export const removeRoleFromUserController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { userId: actorUserId, tenantContext } = getRequestContext(req);

    const { userId, roleId } = req.validatedData as UserRoleParamsInput;

    await removeRoleFromUser(tenantContext, actorUserId, userId, roleId);

    res.status(200).json({
      success: true,
      message: 'Role removed from user successfully.',
    });
  } catch (error) {
    next(error);
  }
};
