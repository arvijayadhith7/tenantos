import { Router } from 'express';
import { authenticate } from '@/middleware/authentication.middleware.js';
import { asyncHandler } from '@/utils/async-handler.js';
import { usersController } from './users.controller.js';

export const usersRouter = Router();

usersRouter.get('/me', authenticate, asyncHandler((req, res) => usersController.me(req, res)));
