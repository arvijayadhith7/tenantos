import { Router } from 'express';
import { authenticate } from '@/middleware/authentication.middleware.js';
import { asyncHandler } from '@/utils/async-handler.js';
import { platformController } from './platform.controller.js';

export const platformRouter = Router();

platformRouter.use(authenticate);
platformRouter.get('/overview', asyncHandler((req, res) => platformController.overview(req, res)));
