import { Types } from 'mongoose';

import { getMembershipModel } from '../../../models/platform/membership.model.js';
import { getTenantModel } from '../../../models/platform/tenant.model.js';
import { getPlatformConnection } from '../../../infrastructure/database/connection/platform-connection.js';
import { getRoleModel } from '../../../tenant-models/role.model.js';
import { getUserRoleModel } from '../../../tenant-models/user-role.model.js';
import type { TenantContext } from '../../../types/tenant.types.js';
import { AppError } from '../../../utils/errors/app-error.js';

export interface UserRoleResponse {
  assignmentId: string;
  userId: string;
  roleId: string;
  roleName: string;
  roleCode: string;
  assignedBy?: string;
  assignedAt: Date;
}

const mapUserRole = (
  assignment: {
    _id: Types.ObjectId;
    userId: Types.ObjectId;
    roleId: Types.ObjectId;
    assignedBy?: Types.ObjectId;
    assignedAt: Date;
  },
  role: {
    name: string;
    code: string;
  },
): UserRoleResponse => ({
  assignmentId: assignment._id.toString(),
  userId: assignment.userId.toString(),
  roleId: assignment.roleId.toString(),
  roleName: role.name,
  roleCode: role.code,
  ...(assignment.assignedBy ? { assignedBy: assignment.assignedBy.toString() } : {}),
  assignedAt: assignment.assignedAt,
});

const validateObjectId = (value: string, field: string): void => {
  if (!Types.ObjectId.isValid(value)) {
    throw new AppError(`Invalid ${field}.`, 400);
  }
};

const ensureActiveMembership = async (userId: string, tenantId: string): Promise<void> => {
  const Membership = getMembershipModel(getPlatformConnection());

  const membership = await Membership.findOne({
    userId: new Types.ObjectId(userId),
    tenantId: new Types.ObjectId(tenantId),
    status: 'active',
  }).lean();

  if (!membership) {
    throw new AppError('User does not have an active membership in this tenant.', 404);
  }
};

const hasActiveOwnerRole = async (
  tenantContext: TenantContext,
  userId: string,
): Promise<boolean> => {
  const Role = getRoleModel(tenantContext.connection);
  const UserRole = getUserRoleModel(tenantContext.connection);

  const ownerRole = await Role.findOne({
    code: 'owner',
    isActive: true,
  }).lean();

  if (!ownerRole) {
    return false;
  }

  return Boolean(
    await UserRole.exists({
      userId: new Types.ObjectId(userId),
      roleId: ownerRole._id,
    }),
  );
};

// Get all active roles assigned to a user.
export const getUserRoles = async (
  tenantContext: TenantContext,
  userId: string,
): Promise<UserRoleResponse[]> => {
  validateObjectId(userId, 'user ID');

  await ensureActiveMembership(userId, tenantContext.tenantId);

  const Role = getRoleModel(tenantContext.connection);
  const UserRole = getUserRoleModel(tenantContext.connection);

  const assignments = await UserRole.find({
    userId: new Types.ObjectId(userId),
  })
    .sort({ assignedAt: 1 })
    .lean();

  if (assignments.length === 0) {
    return [];
  }

  const roleIds = assignments.map((assignment) => assignment.roleId);

  const roles = await Role.find({
    _id: { $in: roleIds },
    isActive: true,
  }).lean();

  const roleMap = new Map(roles.map((role) => [role._id.toString(), role]));

  return assignments.flatMap((assignment) => {
    const role = roleMap.get(assignment.roleId.toString());

    return role ? [mapUserRole(assignment, role)] : [];
  });
};

// Assign an active tenant role to an active tenant member.
export const assignRoleToUser = async (
  tenantContext: TenantContext,
  actorUserId: string,
  targetUserId: string,
  roleId: string,
): Promise<UserRoleResponse> => {
  validateObjectId(actorUserId, 'authenticated user ID');
  validateObjectId(targetUserId, 'target user ID');
  validateObjectId(roleId, 'role ID');

  await ensureActiveMembership(targetUserId, tenantContext.tenantId);

  const Role = getRoleModel(tenantContext.connection);
  const UserRole = getUserRoleModel(tenantContext.connection);

  const role = await Role.findById(roleId).lean();

  if (!role) {
    throw new AppError('Role not found.', 404);
  }

  if (!role.isActive) {
    throw new AppError('Inactive roles cannot be assigned.', 400);
  }

  // Only an Owner can assign the Owner role.
  if (role.code === 'owner') {
    const actorIsOwner = await hasActiveOwnerRole(tenantContext, actorUserId);

    if (!actorIsOwner) {
      throw new AppError('Only an Owner can assign the Owner role.', 403);
    }
  }

  const assignment = await UserRole.findOneAndUpdate(
    {
      userId: new Types.ObjectId(targetUserId),
      roleId: role._id,
    },
    {
      $setOnInsert: {
        userId: new Types.ObjectId(targetUserId),
        roleId: role._id,
        assignedBy: new Types.ObjectId(actorUserId),
        assignedAt: new Date(),
      },
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    },
  ).lean();

  if (!assignment) {
    throw new AppError('Unable to assign role.', 500);
  }

  return mapUserRole(assignment, role);
};

// Remove a role assignment from a user.
export const removeRoleFromUser = async (
  tenantContext: TenantContext,
  actorUserId: string,
  targetUserId: string,
  roleId: string,
): Promise<{ userId: string; roleId: string; message: string }> => {
  validateObjectId(actorUserId, 'authenticated user ID');
  validateObjectId(targetUserId, 'target user ID');
  validateObjectId(roleId, 'role ID');

  const Tenant = getTenantModel(getPlatformConnection());

  const tenant = await Tenant.findById(tenantContext.tenantId).lean();

  if (!tenant || tenant.status !== 'active') {
    throw new AppError('Tenant not found or inactive.', 404);
  }

  const Role = getRoleModel(tenantContext.connection);
  const UserRole = getUserRoleModel(tenantContext.connection);

  const role = await Role.findById(roleId).lean();

  if (!role) {
    throw new AppError('Role not found.', 404);
  }

  const assignment = await UserRole.findOne({
    userId: new Types.ObjectId(targetUserId),
    roleId: role._id,
  }).lean();

  if (!assignment) {
    throw new AppError('User role assignment not found.', 404);
  }

  // Only an Owner can remove an Owner role.
  if (role.code === 'owner') {
    const actorIsOwner = await hasActiveOwnerRole(tenantContext, actorUserId);

    if (!actorIsOwner) {
      throw new AppError('Only an Owner can remove the Owner role.', 403);
    }

    if (tenant.createdBy.toString() === targetUserId) {
      throw new AppError('Tenant creator cannot lose the Owner role.', 403);
    }

    const activeOwnerCount = await UserRole.countDocuments({
      roleId: role._id,
    });

    if (activeOwnerCount <= 1) {
      throw new AppError('The last Owner role cannot be removed.', 403);
    }
  }

  await UserRole.deleteOne({
    _id: assignment._id,
  });

  return {
    userId: targetUserId,
    roleId,
    message: 'Role removed successfully.',
  };
};
