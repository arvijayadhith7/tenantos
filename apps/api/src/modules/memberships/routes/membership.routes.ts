import { Router } from 'express';

import { authenticate } from '../../../middleware/auth.middleware.js';
import { resolveTenantContext } from '../../../middleware/tenant-context.middleware.js';
import { validate } from '../../../middleware/validate.middleware.js';

import {
  getTenantMembershipsController,
  getTenantMembershipByIdController,
  suspendMembershipController,
  reactivateMembershipController,
  removeMembershipController,
} from '../controllers/membership.controller.js';

import {
  membershipParamsSchema,
  membershipListQuerySchema,
} from '../validators/membership.validator.js';

const router = Router();

// Get all memberships
router.get(
  '/',
  authenticate,
  resolveTenantContext,
  validate(membershipListQuerySchema, 'query'),
  getTenantMembershipsController,
);

// Get membership by ID
router.get(
  '/:membershipId',
  authenticate,
  resolveTenantContext,
  validate(membershipParamsSchema, 'params'),
  getTenantMembershipByIdController,
);

// Suspend membership
router.patch(
  '/:membershipId/suspend',
  authenticate,
  resolveTenantContext,
  validate(membershipParamsSchema, 'params'),
  suspendMembershipController,
);

// Reactivate membership
router.patch(
  '/:membershipId/reactivate',
  authenticate,
  resolveTenantContext,
  validate(membershipParamsSchema, 'params'),
  reactivateMembershipController,
);

// Remove membership
router.patch(
  '/:membershipId/remove',
  authenticate,
  resolveTenantContext,
  validate(membershipParamsSchema, 'params'),
  removeMembershipController,
);

export default router;
