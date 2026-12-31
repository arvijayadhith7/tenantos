import type { Request, Response, NextFunction } from 'express';
import { Types } from 'mongoose';

import { getUserRoleModel } from '../tenant-models/user-role.model.js';
import { getRoleModel } from '../tenant-models/role.model.js';
import { getRolePermissionModel } from '../tenant-models/role-permission.model.js';
import { getPermissionModel } from '../tenant-models/permission.model.js';
import { AppError } from '../utils/errors/app-error.js';

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

export const requirePermission = (permissionCode: string) => {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      if (!req.user) {
        throw new AppError('Authentication required.', 401);
      }

      if (!req.tenantContext) {
        throw new AppError('Tenant context is required.', 400);
      }

      if (!OBJECT_ID_REGEX.test(req.user.userId)) {
        throw new AppError('Invalid authenticated user.', 401);
      }

      if (!permissionCode || !/^[a-z0-9_]+:[a-z0-9_]+$/.test(permissionCode)) {
        throw new AppError('Invalid permission configuration.', 500);
      }

      const connection = req.tenantContext.connection;

      const UserRole = getUserRoleModel(connection);
      const Role = getRoleModel(connection);
      const RolePermission = getRolePermissionModel(connection);
      const Permission = getPermissionModel(connection);

      const userId = new Types.ObjectId(req.user.userId);

      // 1. Find roles assigned to the authenticated user.
      const assignments = await UserRole.find({
        userId,
      })
        .select('roleId')
        .lean();

      if (assignments.length === 0) {
        throw new AppError('You do not have permission to perform this action.', 403);
      }

      const roleIds = assignments.map((assignment) => assignment.roleId);

      // 2. Only active roles are eligible for permissions.
      const activeRoles = await Role.find({
        _id: { $in: roleIds },
        isActive: true,
      })
        .select('_id')
        .lean();

      if (activeRoles.length === 0) {
        throw new AppError('You do not have permission to perform this action.', 403);
      }

      const activeRoleIds = activeRoles.map((role) => role._id);

      // 3. Find the requested active permission.
      const permission = await Permission.findOne({
        code: permissionCode,
        isActive: true,
      })
        .select('_id')
        .lean();

      if (!permission) {
        throw new AppError('Required permission is not available.', 403);
      }

      // 4. Verify that at least one active role grants this permission.
      const rolePermission = await RolePermission.exists({
        roleId: { $in: activeRoleIds },
        permissionId: permission._id,
      });

      if (!rolePermission) {
        throw new AppError('You do not have permission to perform this action.', 403);
      }

      return next();
    } catch (error) {
      return next(error);
    }
  };
};
