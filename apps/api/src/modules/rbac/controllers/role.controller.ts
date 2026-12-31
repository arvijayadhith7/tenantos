import type { Request, Response, NextFunction } from 'express';

import {
  getTenantRoles,
  getRoleById,
  createCustomRole,
  updateCustomRole,
  deactivateCustomRole,
} from '../services/role.service.js';
import type { CreateRoleInput, UpdateRoleInput } from '../validators/role.validator.js';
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
    tenantContext: req.tenantContext,
  };
};

// GET all tenant roles.
export const getTenantRolesController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { tenantContext } = getRequestContext(req);

    const roles = await getTenantRoles(tenantContext);

    res.status(200).json({
      success: true,
      message: 'Roles fetched successfully.',
      data: roles,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// GET one role by ID.
export const getRoleByIdController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { tenantContext } = getRequestContext(req);
    const roleId = req.params.roleId;

    if (typeof roleId !== 'string') {
      throw new AppError('Invalid role ID.', 400);
    }

    const role = await getRoleById(tenantContext, roleId);

    res.status(200).json({
      success: true,
      message: 'Role fetched successfully.',
      data: role,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// CREATE custom role.
export const createCustomRoleController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { userId, tenantContext } = getRequestContext(req);

    const input = req.validatedData as CreateRoleInput;

    const role = await createCustomRole(tenantContext, userId, input);

    res.status(201).json({
      success: true,
      message: 'Role created successfully.',
      data: role,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE custom role.
export const updateCustomRoleController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { tenantContext } = getRequestContext(req);
    const roleId = req.params.roleId;

    if (typeof roleId !== 'string') {
      throw new AppError('Invalid role ID.', 400);
    }

    const input = req.validatedData as UpdateRoleInput;

    const role = await updateCustomRole(tenantContext, roleId, input);

    res.status(200).json({
      success: true,
      message: 'Role updated successfully.',
      data: role,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};

// DEACTIVATE custom role.
export const deactivateCustomRoleController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { tenantContext } = getRequestContext(req);
    const roleId = req.params.roleId;

    if (typeof roleId !== 'string') {
      throw new AppError('Invalid role ID.', 400);
    }

    const role = await deactivateCustomRole(tenantContext, roleId);

    res.status(200).json({
      success: true,
      message: 'Role deactivated successfully.',
      data: role,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    next(error);
  }
};
