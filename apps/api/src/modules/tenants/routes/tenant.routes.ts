
import { Router, type Router as ExpressRouter } from 'express';

import { authenticate } from '../../../middleware/auth.middleware.js';
import { validate } from '../../../middleware/validate.middleware.js';

import {
  createTenantController,
  getMyTenantsController,
  getTenantByIdController,
  updateTenantController,
  deleteTenantController,
} from '../controllers/tenant.controller.js';

import { createTenantSchema } from '../validators/create-tenant.validator.js';
import { updateTenantSchema } from '../validators/update-tenant.validator.js';

const router: ExpressRouter = Router();

// Get all tenants belonging to the authenticated user.
router.get('/', authenticate, getMyTenantsController);

// Get a specific tenant by ID.
router.get('/:tenantId', authenticate, getTenantByIdController);

// Create a new tenant.
router.post('/', authenticate, validate(createTenantSchema), createTenantController);

// Update tenant name or slug.
router.patch('/:tenantId', authenticate, validate(updateTenantSchema), updateTenantController);

// Deactivate a tenant.
router.delete('/:tenantId', authenticate, deleteTenantController);

export default router;
