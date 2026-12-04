import { Router } from 'express';
import { authenticate } from '@/middleware/authentication.middleware.js';
import { requirePermission } from '@/middleware/authorization.middleware.js';
import { requireActiveMembership } from '@/middleware/membership.middleware.js';
import { resolveTenant } from '@/middleware/tenant-resolver.middleware.js';
import { asyncHandler } from '@/utils/async-handler.js';
import { auditController } from './audit.controller.js';

export const auditRouter = Router();

auditRouter.use(authenticate, resolveTenant, requireActiveMembership);
auditRouter.get(
  '/logs',
  requirePermission('audit:read'),
  asyncHandler((req, res) => auditController.listTenantLogs(req, res)),
);
