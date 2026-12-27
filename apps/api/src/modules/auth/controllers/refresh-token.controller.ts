import type { Request, Response, NextFunction } from 'express';

import { sendSuccess } from '../../../utils/api-response.js';

import { rotateRefreshToken } from '../services/refresh-token.service.js';
import type { RefreshTokenInput } from '../validators/refresh-token.validator.js';

export const refreshTokenController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const input = req.validatedData as RefreshTokenInput;

    const result = await rotateRefreshToken({
      refreshToken: input.refreshToken,
    });

    sendSuccess(res, {
      message: 'Tokens refreshed successfully.',
      data: {
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};
