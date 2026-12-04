import { Router } from 'express';
import { authenticate } from '@/middleware/authentication.middleware.js';
import { requireActiveMembership } from '@/middleware/membership.middleware.js';
import { resolveTenant } from '@/middleware/tenant-resolver.middleware.js';
import { asyncHandler } from '@/utils/async-handler.js';
import { brandingController } from './branding.controller.js';

export const brandingRouter = Router();

brandingRouter.use(authenticate, resolveTenant, requireActiveMembership);
brandingRouter.get('/', asyncHandler((req, res) => brandingController.getBranding(req, res)));
