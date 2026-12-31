import { Types } from 'mongoose';

import { getRoleModel } from '../../../tenant-models/role.model.js';
import { getPermissionModel } from '../../../tenant-models/permission.model.js';
import { getRolePermissionModel } from '../../../tenant-models/role-permission.model.js';
import type { TenantContext } from '../../../types/tenant.types.js';
import { AppError } from '../../../utils/errors/app-error.js';

export interface RolePermissionResponse {
  permissionId: string;
  name: string;
  code: string;
  description?: string;
  module: string;
  action: string;
}

const validateRoleId = (roleId: string): void => {
  if (!Types.ObjectId.isValid(roleId)) {
    throw new AppError('Invalid role ID.', 400);
  }
};

const validatePermissionId = (permissionId: string): void => {
  if (!Types.ObjectId.isValid(permissionId)) {
    throw new AppError('Invalid permission ID.', 400);
  }
};

// Get all active permissions assigned to a role.
export const getRolePermissions = async (
  tenantContext: TenantContext,
  roleId: string,
): Promise<RolePermissionResponse[]> => {
  validateRoleId(roleId);

  const Role = getRoleModel(tenantContext.connection);
  const Permission = getPermissionModel(tenantContext.connection);
  const RolePermission = getRolePermissionModel(tenantContext.connection);

  const role = await Role.findById(roleId).lean();

  if (!role) {
    throw new AppError('Role not found.', 404);
  }

  const mappings = await RolePermission.find({
    roleId: role._id,
  })
    .select('permissionId')
    .lean();

  if (mappings.length === 0) {
    return [];
  }

  const permissionIds = mappings.map((mapping) => mapping.permissionId);

  const permissions = await Permission.find({
    _id: { $in: permissionIds },
    isActive: true,
  })
    .select('_id name code description module action')
    .sort({ module: 1, action: 1 })
    .lean();

  return permissions.map((permission) => ({
    permissionId: permission._id.toString(),
    name: permission.name,
    code: permission.code,
    ...(permission.description ? { description: permission.description } : {}),
    module: permission.module,
    action: permission.action,
  }));
};

// Assign an active permission to a custom role.
export const assignPermissionToRole = async (
  tenantContext: TenantContext,
  roleId: string,
  permissionId: string,
): Promise<void> => {
  validateRoleId(roleId);
  validatePermissionId(permissionId);

  const Role = getRoleModel(tenantContext.connection);
  const Permission = getPermissionModel(tenantContext.connection);
  const RolePermission = getRolePermissionModel(tenantContext.connection);

  const role = await Role.findById(roleId);

  if (!role) {
    throw new AppError('Role not found.', 404);
  }

  if (role.isSystem) {
    throw new AppError('System role permissions cannot be modified.', 403);
  }

  if (!role.isActive) {
    throw new AppError('Cannot modify an inactive role.', 400);
  }

  const permission = await Permission.findOne({
    _id: permissionId,
    isActive: true,
  });

  if (!permission) {
    throw new AppError('Active permission not found.', 404);
  }

  try {
    await RolePermission.updateOne(
      {
        roleId: role._id,
        permissionId: permission._id,
      },
      {
        $setOnInsert: {
          roleId: role._id,
          permissionId: permission._id,
        },
      },
      {
        upsert: true,
      },
    );
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 11000) {
      return;
    }

    throw error;
  }
};

// Remove a permission from a custom role.
export const removePermissionFromRole = async (
  tenantContext: TenantContext,
  roleId: string,
  permissionId: string,
): Promise<void> => {
  validateRoleId(roleId);
  validatePermissionId(permissionId);

  const Role = getRoleModel(tenantContext.connection);
  const RolePermission = getRolePermissionModel(tenantContext.connection);

  const role = await Role.findById(roleId);

  if (!role) {
    throw new AppError('Role not found.', 404);
  }

  if (role.isSystem) {
    throw new AppError('System role permissions cannot be modified.', 403);
  }

  if (!role.isActive) {
    throw new AppError('Cannot modify an inactive role.', 400);
  }

  const result = await RolePermission.deleteOne({
    roleId: role._id,
    permissionId: new Types.ObjectId(permissionId),
  });

  if (result.deletedCount === 0) {
    throw new AppError('Role permission mapping not found.', 404);
  }
};
