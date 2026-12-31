import { Types } from 'mongoose';

import { getRoleModel } from '../../../tenant-models/role.model.js';
import type { TenantContext } from '../../../types/tenant.types.js';
import { AppError } from '../../../utils/errors/app-error.js';

export interface CreateCustomRoleInput {
  name: string;
  code: string;
  description?: string;
}

export interface UpdateCustomRoleInput {
  name?: string;
  description?: string;
}

export interface RoleResponse {
  roleId: string;
  name: string;
  code: string;
  description?: string;
  isSystem: boolean;
  isDefault: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const mapRole = (role: {
  _id: Types.ObjectId;
  name: string;
  code: string;
  description?: string;
  isSystem: boolean;
  isDefault: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}): RoleResponse => ({
  roleId: role._id.toString(),
  name: role.name,
  code: role.code,
  ...(role.description ? { description: role.description } : {}),
  isSystem: role.isSystem,
  isDefault: role.isDefault,
  isActive: role.isActive,
  createdAt: role.createdAt,
  updatedAt: role.updatedAt,
});

// Get all roles belonging to the current tenant.
export const getTenantRoles = async (tenantContext: TenantContext): Promise<RoleResponse[]> => {
  const Role = getRoleModel(tenantContext.connection);

  const roles = await Role.find().sort({ isSystem: -1, name: 1 }).lean();

  return roles.map((role) => mapRole(role));
};

// Get one role by ID.
export const getRoleById = async (
  tenantContext: TenantContext,
  roleId: string,
): Promise<RoleResponse> => {
  if (!Types.ObjectId.isValid(roleId)) {
    throw new AppError('Invalid role ID.', 400);
  }

  const Role = getRoleModel(tenantContext.connection);

  const role = await Role.findById(roleId).lean();

  if (!role) {
    throw new AppError('Role not found.', 404);
  }

  return mapRole(role);
};

// Create a custom role.
export const createCustomRole = async (
  tenantContext: TenantContext,
  createdBy: string,
  input: CreateCustomRoleInput,
): Promise<RoleResponse> => {
  if (!Types.ObjectId.isValid(createdBy)) {
    throw new AppError('Invalid authenticated user.', 401);
  }

  const Role = getRoleModel(tenantContext.connection);

  const name = input.name.trim();
  const code = input.code.trim().toLowerCase();

  if (!/^[a-z0-9]+(?:_[a-z0-9]+)*$/.test(code)) {
    throw new AppError('Invalid role code.', 400);
  }

  try {
    const role = await Role.create({
      name,
      code,
      description: input.description?.trim(),
      isSystem: false,
      isDefault: false,
      isActive: true,
      createdBy: new Types.ObjectId(createdBy),
    });

    return mapRole(role.toObject());
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 11000) {
      throw new AppError('A role with this code already exists.', 409);
    }

    throw error;
  }
};

// Update a custom role. System roles cannot be modified.
export const updateCustomRole = async (
  tenantContext: TenantContext,
  roleId: string,
  input: UpdateCustomRoleInput,
): Promise<RoleResponse> => {
  if (!Types.ObjectId.isValid(roleId)) {
    throw new AppError('Invalid role ID.', 400);
  }

  if (Object.keys(input).length === 0) {
    throw new AppError('At least one field is required.', 400);
  }

  const Role = getRoleModel(tenantContext.connection);

  const role = await Role.findById(roleId);

  if (!role) {
    throw new AppError('Role not found.', 404);
  }

  if (role.isSystem) {
    throw new AppError('System roles cannot be modified.', 403);
  }

  if (!role.isActive) {
    throw new AppError('Inactive roles cannot be modified.', 400);
  }

  if (input.name !== undefined) {
    role.name = input.name.trim();
  }

  if (input.description !== undefined) {
    role.description = input.description.trim();
  }

  await role.save();

  return mapRole(role.toObject());
};

// Deactivate a custom role. System and default roles are protected.
export const deactivateCustomRole = async (
  tenantContext: TenantContext,
  roleId: string,
): Promise<RoleResponse> => {
  if (!Types.ObjectId.isValid(roleId)) {
    throw new AppError('Invalid role ID.', 400);
  }

  const Role = getRoleModel(tenantContext.connection);

  const role = await Role.findById(roleId);

  if (!role) {
    throw new AppError('Role not found.', 404);
  }

  if (role.isSystem || role.isDefault) {
    throw new AppError('System or default roles cannot be deactivated.', 403);
  }

  if (!role.isActive) {
    throw new AppError('Role is already inactive.', 400);
  }

  role.isActive = false;
  await role.save();

  return mapRole(role.toObject());
};
