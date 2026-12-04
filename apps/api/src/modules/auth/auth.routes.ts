import { Router } from 'express';
import { rateLimit } from '@/middleware/rate-limit.middleware.js';
import { asyncHandler } from '@/utils/async-handler.js';
import { authController } from './auth.controller.js';

export const authRouter = Router();

authRouter.post('/register', rateLimit(20, 60_000), asyncHandler((req, res) => authController.register(req, res)));
authRouter.post('/login', rateLimit(30, 60_000), asyncHandler((req, res) => authController.login(req, res)));
authRouter.post('/refresh', rateLimit(60, 60_000), asyncHandler((req, res) => authController.refresh(req, res)));
