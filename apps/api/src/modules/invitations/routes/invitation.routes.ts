import { Router } from 'express';

import { authenticate } from '../../../middleware/auth.middleware.js';
import { resolveTenantContext } from '../../../middleware/tenant-context.middleware.js';
import { validate } from '../../../middleware/validate.middleware.js';

import {
  createInvitationController,
  acceptInvitationController,
  getTenantInvitationsController,
  getInvitationByIdController,
  revokeInvitationController,
} from '../controllers/invitation.controller.js';

import {
  createInvitationSchema,
  acceptInvitationSchema,
  invitationParamsSchema,
  invitationListQuerySchema,
} from '../validators/invitation.validator.js';

const router = Router();

// Create invitation.
router.post(
  '/',
  authenticate,
  resolveTenantContext,
  validate(createInvitationSchema, 'body'),
  createInvitationController,
);

// Accept invitation.
router.post(
  '/accept',
  authenticate,
  validate(acceptInvitationSchema, 'body'),
  acceptInvitationController,
);

// Get all tenant invitations.
router.get(
  '/',
  authenticate,
  resolveTenantContext,
  validate(invitationListQuerySchema, 'query'),
  getTenantInvitationsController,
);

// Get invitation by ID.
router.get(
  '/:invitationId',
  authenticate,
  resolveTenantContext,
  validate(invitationParamsSchema, 'params'),
  getInvitationByIdController,
);

// Revoke invitation.
router.patch(
  '/:invitationId/revoke',
  authenticate,
  resolveTenantContext,
  validate(invitationParamsSchema, 'params'),
  revokeInvitationController,
);

export default router;
