import type { Request, Response, NextFunction } from 'express';

import { revokeRefreshToken } from '../services/refresh-token.service.js';
import { sendSuccess } from '../../../utils/api-response.js';

import type { LogoutInput } from '../validators/logout.validator.js';

export const logoutController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { refreshToken } = req.validatedData as LogoutInput;

    await revokeRefreshToken({ refreshToken });

    sendSuccess(res, {
      message: 'Logged out successfully.',
    });
  } catch (error) {
    next(error);
  }
};
