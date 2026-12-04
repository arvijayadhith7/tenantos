import { Router } from 'express';
import { authenticate } from '@/middleware/authentication.middleware.js';
import { requirePermission } from '@/middleware/authorization.middleware.js';
import { requireActiveMembership } from '@/middleware/membership.middleware.js';
import { resolveTenant } from '@/middleware/tenant-resolver.middleware.js';
import { asyncHandler } from '@/utils/async-handler.js';
import { invitationsController } from './invitations.controller.js';

export const invitationsRouter = Router();

invitationsRouter.use(authenticate, resolveTenant, requireActiveMembership);
invitationsRouter.get(
  '/',
  requirePermission('invitations:read'),
  asyncHandler((req, res) => invitationsController.listPending(req, res)),
);
