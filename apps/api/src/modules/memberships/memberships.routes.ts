import { Router } from 'express';
import { authenticate } from '@/middleware/authentication.middleware.js';
import { asyncHandler } from '@/utils/async-handler.js';
import { membershipsController } from './memberships.controller.js';

export const membershipsRouter = Router();

membershipsRouter.use(authenticate);
membershipsRouter.get('/me', asyncHandler((req, res) => membershipsController.listMine(req, res)));
