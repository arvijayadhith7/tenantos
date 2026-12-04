import { Router } from 'express';
import { authenticate } from '@/middleware/authentication.middleware.js';
import { requirePermission } from '@/middleware/authorization.middleware.js';
import { requireActiveMembership } from '@/middleware/membership.middleware.js';
import { resolveTenant } from '@/middleware/tenant-resolver.middleware.js';
import { asyncHandler } from '@/utils/async-handler.js';
import { projectsController } from './projects.controller.js';

export const projectsRouter = Router();

projectsRouter.use(authenticate, resolveTenant, requireActiveMembership);
projectsRouter.get(
  '/',
  requirePermission('projects:read'),
  asyncHandler((req, res) => projectsController.list(req, res)),
);
