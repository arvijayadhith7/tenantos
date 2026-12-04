import { Router } from 'express';
import { authenticate } from '@/middleware/authentication.middleware.js';
import { asyncHandler } from '@/utils/async-handler.js';
import { tenantsController } from './tenants.controller.js';

export const tenantsRouter = Router();

tenantsRouter.use(authenticate);
tenantsRouter.get('/', asyncHandler((req, res) => tenantsController.list(req, res)));
tenantsRouter.post('/', asyncHandler((req, res) => tenantsController.create(req, res)));
