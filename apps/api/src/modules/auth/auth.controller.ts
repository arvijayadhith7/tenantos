import type { Request, Response } from 'express';
import { ConflictError, UnauthorizedError } from '@tenantos/shared-utils';
import { getPlatformUserModel } from '@/models/platform/index.js';
import { authService } from './auth.service.js';
import {
  LoginRequestSchema,
  RefreshTokenRequestSchema,
  RegisterRequestSchema,
} from './auth.validation.js';

export class AuthController {
  async register(req: Request, res: Response): Promise<void> {
    const input = RegisterRequestSchema.parse(req.body);
    const PlatformUser = getPlatformUserModel();

    const existing = await PlatformUser.findOne({ email: input.email.toLowerCase() });
    if (existing) {
      throw new ConflictError('An account with this email already exists');
    }

    const user = await PlatformUser.create({
      email: input.email.toLowerCase(),
      fullName: input.fullName,
      passwordHash: authService.hashPassword(input.password),
    });

    const tokens = authService.issueTokens({
      sub: String(user._id),
      email: user.email,
      isPlatformAdmin: user.isPlatformAdmin,
    });

    res.status(201).json({
      success: true,
      data: {
        user: { id: String(user._id), email: user.email, fullName: user.fullName },
        ...tokens,
      },
    });
  }

  async login(req: Request, res: Response): Promise<void> {
    const input = LoginRequestSchema.parse(req.body);
    const PlatformUser = getPlatformUserModel();

    const user = await PlatformUser.findOne({ email: input.email.toLowerCase() }).select(
      '+passwordHash',
    );
    if (!user || !authService.verifyPassword(input.password, user.passwordHash)) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const tokens = authService.issueTokens({
      sub: String(user._id),
      email: user.email,
      isPlatformAdmin: user.isPlatformAdmin,
    });

    res.status(200).json({
      success: true,
      data: {
        user: { id: String(user._id), email: user.email, fullName: user.fullName },
        ...tokens,
      },
    });
  }

  async refresh(req: Request, res: Response): Promise<void> {
    const { refreshToken } = RefreshTokenRequestSchema.parse(req.body);
    const decoded = authService.verifyRefreshToken(refreshToken);

    const tokens = authService.issueTokens({
      sub: decoded.sub,
      email: decoded.email,
      tenantId: decoded.tenantId,
      isPlatformAdmin: decoded.isPlatformAdmin,
    });

    res.status(200).json({ success: true, data: tokens });
  }
}

export const authController = new AuthController();
