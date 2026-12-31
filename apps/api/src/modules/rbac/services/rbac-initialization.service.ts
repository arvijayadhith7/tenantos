import { Connection, Types } from 'mongoose';

import { getRoleModel, type IRole } from '../../../tenant-models/role.model.js';
import { getPermissionModel, type IPermission } from '../../../tenant-models/permission.model.js';
import { getRolePermissionModel } from '../../../tenant-models/role-permission.model.js';
import { getUserRoleModel } from '../../../tenant-models/user-role.model.js';
import { AppError } from '../../../utils/errors/app-error.js';

/*
  1. System permission catalog.
  2. Every permission follows module:action format.
*/
const SYSTEM_PERMISSIONS: Omit<IPermission, 'createdAt' | 'updatedAt'>[] = [
  // Tenant
  {
    name: 'View Tenant',
    code: 'tenants:read',
    description: 'View tenant information.',
    module: 'tenants',
    action: 'read',
    isSystem: true,
    isActive: true,
  },
  {
    name: 'Update Tenant',
    code: 'tenants:update',
    description: 'Update tenant information.',
    module: 'tenants',
    action: 'update',
    isSystem: true,
    isActive: true,
  },
  {
    name: 'Deactivate Tenant',
    code: 'tenants:deactivate',
    description: 'Deactivate the tenant.',
    module: 'tenants',
    action: 'deactivate',
    isSystem: true,
    isActive: true,
  },
  // Memberships
  {
    name: 'View Memberships',
    code: 'memberships:read',
    description: 'View tenant memberships.',
    module: 'memberships',
    action: 'read',
    isSystem: true,
    isActive: true,
  },
  {
    name: 'Suspend Membership',
    code: 'memberships:suspend',
    description: 'Suspend a tenant membership.',
    module: 'memberships',
    action: 'suspend',
    isSystem: true,
    isActive: true,
  },
  {
    name: 'Reactivate Membership',
    code: 'memberships:reactivate',
    description: 'Reactivate a tenant membership.',
    module: 'memberships',
    action: 'reactivate',
    isSystem: true,
    isActive: true,
  },
  {
    name: 'Remove Membership',
    code: 'memberships:remove',
    description: 'Remove a tenant membership.',
    module: 'memberships',
    action: 'remove',
    isSystem: true,
    isActive: true,
  },
  // Invitations
  {
    name: 'Create Invitation',
    code: 'invitations:create',
    description: 'Invite users to the tenant.',
    module: 'invitations',
    action: 'create',
    isSystem: true,
    isActive: true,
  },
  {
    name: 'View Invitations',
    code: 'invitations:read',
    description: 'View tenant invitations.',
    module: 'invitations',
    action: 'read',
    isSystem: true,
    isActive: true,
  },
  {
    name: 'Revoke Invitation',
    code: 'invitations:revoke',
    description: 'Revoke a pending invitation.',
    module: 'invitations',
    action: 'revoke',
    isSystem: true,
    isActive: true,
  },
  // Roles and permissions
  {
    name: 'View Roles',
    code: 'roles:read',
    description: 'View tenant roles.',
    module: 'roles',
    action: 'read',
    isSystem: true,
    isActive: true,
  },
  {
    name: 'Create Roles',
    code: 'roles:create',
    description: 'Create custom roles.',
    module: 'roles',
    action: 'create',
    isSystem: true,
    isActive: true,
  },
  {
    name: 'Update Roles',
    code: 'roles:update',
    description: 'Update custom roles.',
    module: 'roles',
    action: 'update',
    isSystem: true,
    isActive: true,
  },
  {
    name: 'Deactivate Roles',
    code: 'roles:deactivate',
    description: 'Deactivate custom roles.',
    module: 'roles',
    action: 'deactivate',
    isSystem: true,
    isActive: true,
  },
  {
    name: 'Manage Role Permissions',
    code: 'roles:manage_permissions',
    description: 'Assign or remove permissions from roles.',
    module: 'roles',
    action: 'manage_permissions',
    isSystem: true,
    isActive: true,
  },
  {
    name: 'View Permissions',
    code: 'permissions:read',
    description: 'View available permissions.',
    module: 'permissions',
    action: 'read',
    isSystem: true,
    isActive: true,
  },
  // Users
  {
    name: 'View Users',
    code: 'users:read',
    description: 'View tenant users.',
    module: 'users',
    action: 'read',
    isSystem: true,
    isActive: true,
  },
  {
    name: 'Update Users',
    code: 'users:update',
    description: 'Update tenant user information.',
    module: 'users',
    action: 'update',
    isSystem: true,
    isActive: true,
  },
  {
    name: 'Assign User Roles',
    code: 'users:assign_roles',
    description: 'Assign roles to tenant users.',
    module: 'users',
    action: 'assign_roles',
    isSystem: true,
    isActive: true,
  },
  // Projects
  {
    name: 'View Projects',
    code: 'projects:read',
    description: 'View tenant projects.',
    module: 'projects',
    action: 'read',
    isSystem: true,
    isActive: true,
  },
  {
    name: 'Create Projects',
    code: 'projects:create',
    description: 'Create tenant projects.',
    module: 'projects',
    action: 'create',
    isSystem: true,
    isActive: true,
  },
  {
    name: 'Update Projects',
    code: 'projects:update',
    description: 'Update tenant projects.',
    module: 'projects',
    action: 'update',
    isSystem: true,
    isActive: true,
  },
  {
    name: 'Delete Projects',
    code: 'projects:delete',
    description: 'Delete tenant projects.',
    module: 'projects',
    action: 'delete',
    isSystem: true,
    isActive: true,
  },
  // Branding
  {
    name: 'View Branding',
    code: 'branding:read',
    description: 'View tenant branding.',
    module: 'branding',
    action: 'read',
    isSystem: true,
    isActive: true,
  },
  {
    name: 'Update Branding',
    code: 'branding:update',
    description: 'Update tenant branding.',
    module: 'branding',
    action: 'update',
    isSystem: true,
    isActive: true,
  },
  // Audit logs
  {
    name: 'View Audit Logs',
    code: 'audit_logs:read',
    description: 'View tenant audit logs.',
    module: 'audit_logs',
    action: 'read',
    isSystem: true,
    isActive: true,
  },
  // Subscription
  {
    name: 'View Subscription',
    code: 'subscription:read',
    description: 'View tenant subscription.',
    module: 'subscription',
    action: 'read',
    isSystem: true,
    isActive: true,
  },
  {
    name: 'Manage Subscription',
    code: 'subscription:manage',
    description: 'Manage tenant subscription.',
    module: 'subscription',
    action: 'manage',
    isSystem: true,
    isActive: true,
  },
];

// System role definitions.
const SYSTEM_ROLES = [
  {
    name: 'Owner',
    code: 'owner',
    description: 'Full control over the tenant.',
    isSystem: true,
    isDefault: false,
    isActive: true,
  },
  {
    name: 'Admin',
    code: 'admin',
    description: 'Manage day-to-day tenant operations.',
    isSystem: true,
    isDefault: false,
    isActive: true,
  },
  {
    name: 'Member',
    code: 'member',
    description: 'Standard tenant member access.',
    isSystem: true,
    isDefault: true,
    isActive: true,
  },
] as const;


const ROLE_PERMISSION_CODES: Record<string, readonly string[]> = {
  owner: SYSTEM_PERMISSIONS.map((permission) => permission.code),

  admin: [
    'tenants:read',
    'memberships:read',
    'memberships:suspend',
    'memberships:reactivate',
    'memberships:remove',
    'invitations:create',
    'invitations:read',
    'invitations:revoke',
    'roles:read',
    'permissions:read',
    'users:read',
    'users:update',
    'users:assign_roles',
    'projects:read',
    'projects:create',
    'projects:update',
    'projects:delete',
    'branding:read',
    'branding:update',
    'audit_logs:read',
  ],
  member: ['tenants:read', 'memberships:read', 'users:read', 'projects:read', 'branding:read'],
};

// Initializes system permissions, roles and role assignments
// for a newly provisioned tenant database.
// Safe to call again: existing records are not duplicated.
export const initializeTenantRbac = async (
  connection: Connection,
  creatorUserId: string,
): Promise<void> => {
  if (!connection || connection.readyState !== 1) {
    throw new AppError('Tenant database connection is not available.', 503);
  }

  if (!/^[a-f\d]{24}$/i.test(creatorUserId)) {
    throw new AppError('Invalid tenant creator ID.', 400);
  }

  const creatorObjectId = new Types.ObjectId(creatorUserId);

  const Role = getRoleModel(connection);
  const Permission = getPermissionModel(connection);
  const RolePermission = getRolePermissionModel(connection);
  const UserRole = getUserRoleModel(connection);

  // 1. Create system permissions.
  for (const permission of SYSTEM_PERMISSIONS) {
    await Permission.updateOne(
      { code: permission.code },
      {
        $setOnInsert: permission,
      },
      {
        upsert: true,
      },
    );
  }

  // 2. Create system roles.
  const roleMap = new Map<string, IRole & { _id: Types.ObjectId }>();

  for (const roleDefinition of SYSTEM_ROLES) {
    const role = await Role.findOneAndUpdate(
      { code: roleDefinition.code },
      {
        $setOnInsert: {
          ...roleDefinition,
          createdBy: creatorObjectId,
        },
      },
      {
        upsert: true,
        new: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      },
    );

    if (!role) {
      throw new Error(`Failed to initialize ${roleDefinition.code} role.`);
    }

    roleMap.set(roleDefinition.code, role as IRole & { _id: Types.ObjectId });
  }

  // 3. Load permission IDs.
  const permissionDocuments = await Permission.find({
    code: {
      $in: SYSTEM_PERMISSIONS.map((permission) => permission.code),
    },
    isActive: true,
  })
    .select('_id code')
    .lean();

  const permissionMap = new Map(
    permissionDocuments.map((permission) => [permission.code, permission._id]),
  );

  // 4. Ensure all required permissions exist.
  if (permissionMap.size !== SYSTEM_PERMISSIONS.length) {
    throw new Error('Some system permissions could not be initialized.');
  }

  // 5. Assign permissions to system roles.
  for (const [roleCode, permissionCodes] of Object.entries(ROLE_PERMISSION_CODES)) {
    const role = roleMap.get(roleCode);

    if (!role) {
      throw new Error(`System role "${roleCode}" was not initialized.`);
    }

    for (const permissionCode of permissionCodes) {
      const permissionId = permissionMap.get(permissionCode);

      if (!permissionId) {
        throw new Error(`Permission "${permissionCode}" was not initialized.`);
      }

      await RolePermission.updateOne(
        {
          roleId: role._id,
          permissionId,
        },
        {
          $setOnInsert: {
            roleId: role._id,
            permissionId,
          },
        },
        {
          upsert: true,
        },
      );
    }
  }

  // 6. Assign Owner role to the tenant creator.
  const ownerRole = roleMap.get('owner');

  if (!ownerRole) {
    throw new Error('Owner role was not initialized.');
  }

  await UserRole.updateOne(
    {
      userId: creatorObjectId,
      roleId: ownerRole._id,
    },
    {
      $setOnInsert: {
        userId: creatorObjectId,
        roleId: ownerRole._id,
        assignedBy: creatorObjectId,
        assignedAt: new Date(),
      },
    },
    {
      upsert: true,
    },
  );
};
