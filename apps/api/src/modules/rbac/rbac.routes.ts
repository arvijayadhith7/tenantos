import { Router } from 'express';
import { authenticate } from '@/middleware/authentication.middleware.js';
import { requirePermission } from '@/middleware/authorization.middleware.js';
import { requireActiveMembership } from '@/middleware/membership.middleware.js';
import { resolveTenant } from '@/middleware/tenant-resolver.middleware.js';
import { asyncHandler } from '@/utils/async-handler.js';
import { rbacController } from './rbac.controller.js';

export const rbacRouter = Router();

rbacRouter.use(authenticate, resolveTenant, requireActiveMembership);
rbacRouter.get(
  '/roles',
  requirePermission('rbac:read'),
  asyncHandler((req, res) => rbacController.listRoles(req, res)),
);
