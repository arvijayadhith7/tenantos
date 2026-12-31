import { Router } from 'express';

import { authenticate } from '../../../middleware/auth.middleware.js';
import { resolveTenantContext } from '../../../middleware/tenant-context.middleware.js';
import { requirePermission } from '../../../middleware/permission.middleware.js';
import { validate } from '../../../middleware/validate.middleware.js';

import {
  getTenantUsersController,
  getTenantUserByIdController,
  updateTenantUserProfileController,
} from '../controllers/user.controller.js';

import {
  userParamsSchema,
  listUsersQuerySchema,
  updateUserSchema,
} from '../validators/user.validator.js';

const router = Router();

// All user routes require authentication and active tenant context.
router.use(authenticate);
router.use(resolveTenantContext);

// GET /users
// List active users belonging to the current tenant.
router.get(
  '/',
  requirePermission('users:read'),
  validate(listUsersQuerySchema, 'query'),
  getTenantUsersController,
);

// GET /users/:userId
// Get details of one active tenant member.
router.get(
  '/:userId',
  requirePermission('users:read'),
  validate(userParamsSchema, 'params'),
  getTenantUserByIdController,
);

// PATCH /users/:userId
// Update tenant-specific user profile.
router.patch(
  '/:userId',
  requirePermission('users:update'),
  validate(userParamsSchema, 'params'),
  validate(updateUserSchema, 'body'),
  updateTenantUserProfileController,
);

export default router;
