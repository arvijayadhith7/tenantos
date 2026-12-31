import type { Request, Response, NextFunction } from 'express';

import {
  getRolePermissions,
  assignPermissionToRole,
  removePermissionFromRole,
} from '../services/role-permission.service.js';

import type {
  AssignPermissionInput,
  RolePermissionParamsInput,
} from '../validators/role-permission.validator.js';

import type { RoleParamsInput } from '../validators/role.validator.js';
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

// GET /roles/:roleId/permissions
export const getRolePermissionsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { tenantContext } = getRequestContext(req);

    const { roleId } = req.validatedData as RoleParamsInput;

    const permissions = await getRolePermissions(tenantContext, roleId);

    res.status(200).json({
      success: true,
      message: 'Role permissions fetched successfully.',
      data: permissions,
    });
  } catch (error) {
    next(error);
  }
};

// POST /roles/:roleId/permissions
export const assignPermissionToRoleController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { tenantContext } = getRequestContext(req);

    const { roleId } = req.validatedData as RoleParamsInput;
    const { permissionId } = req.validatedData as AssignPermissionInput;

    const result = await assignPermissionToRole(tenantContext, roleId, permissionId);

    res.status(200).json({
      success: true,
      message: 'Permission assigned to role successfully.',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// DELETE /roles/:roleId/permissions/:permissionId
export const removePermissionFromRoleController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { tenantContext } = getRequestContext(req);

    const { roleId, permissionId } = req.validatedData as RolePermissionParamsInput;

    await removePermissionFromRole(tenantContext, roleId, permissionId);

    res.status(200).json({
      success: true,
      message: 'Permission removed from role successfully.',
    });
  } catch (error) {
    next(error);
  }
};
