import { Router } from 'express';

import { authenticate } from '../../../middleware/auth.middleware.js';
import { resolveTenantContext } from '../../../middleware/tenant-context.middleware.js';
import { requirePermission } from '../../../middleware/permission.middleware.js';
import { validate } from '../../../middleware/validate.middleware.js';

import {
  getTenantRolesController,
  getRoleByIdController,
  createCustomRoleController,
  updateCustomRoleController,
  deactivateCustomRoleController,
} from '../controllers/role.controller.js';

import {
  getRolePermissionsController,
  assignPermissionToRoleController,
  removePermissionFromRoleController,
} from '../controllers/role-permission.controller.js';

import {
  getUserRolesController,
  assignRoleToUserController,
  removeRoleFromUserController,
} from '../controllers/user-role.controller.js';

import {
  createRoleSchema,
  updateRoleSchema,
  roleParamsSchema,
} from '../validators/role.validator.js';

import {
  rolePermissionParamsSchema,
  assignPermissionSchema,
} from '../validators/role-permission.validator.js';

import {
  userParamsSchema,
  assignUserRoleSchema,
  userRoleParamsSchema,
} from '../validators/user-role.validator.js';

const router = Router();

// All RBAC routes require authentication and active tenant context.
router.use(authenticate);
router.use(resolveTenantContext);

// ROLE MANAGEMENT

// GET /roles
router.get(
  '/roles',
  requirePermission('roles:read'),
  getTenantRolesController
);

// GET /roles/:roleId
router.get(
  '/roles/:roleId',
  requirePermission('roles:read'),
  validate(roleParamsSchema, 'params'),
  getRoleByIdController,
);

// POST /roles
router.post(
  '/roles',
  requirePermission('roles:create'),
  validate(createRoleSchema, 'body'),
  createCustomRoleController,
);

// PATCH /roles/:roleId
router.patch(
  '/roles/:roleId',
  requirePermission('roles:update'),
  validate(roleParamsSchema, 'params'),
  validate(updateRoleSchema, 'body'),
  updateCustomRoleController,
);

// DELETE /roles/:roleId
router.delete(
  '/roles/:roleId',
  requirePermission('roles:deactivate'),
  validate(roleParamsSchema, 'params'),
  deactivateCustomRoleController,
);

// ROLE PERMISSION MANAGEMENT

// GET /roles/:roleId/permissions
router.get(
  '/roles/:roleId/permissions',
  requirePermission('roles:read'),
  validate(roleParamsSchema, 'params'),
  getRolePermissionsController,
);

// POST /roles/:roleId/permissions
router.post(
  '/roles/:roleId/permissions',
  requirePermission('roles:manage_permissions'),
  validate(roleParamsSchema, 'params'),
  validate(assignPermissionSchema, 'body'),
  assignPermissionToRoleController,
);

// DELETE /roles/:roleId/permissions/:permissionId
router.delete(
  '/roles/:roleId/permissions/:permissionId',
  requirePermission('roles:manage_permissions'),
  validate(rolePermissionParamsSchema, 'params'),
  removePermissionFromRoleController,
);

// USER ROLE MANAGEMENT

// GET /users/:userId/roles
router.get(
  '/users/:userId/roles',
  requirePermission('users:read'),
  validate(userParamsSchema, 'params'),
  getUserRolesController,
);

// POST /user-roles
router.post(
  '/user-roles',
  requirePermission('users:assign_roles'),
  validate(assignUserRoleSchema, 'body'),
  assignRoleToUserController,
);

// DELETE /users/:userId/roles/:roleId
router.delete(
  '/users/:userId/roles/:roleId',
  requirePermission('users:assign_roles'),
  validate(userRoleParamsSchema, 'params'),
  removeRoleFromUserController,
);

export default router;
