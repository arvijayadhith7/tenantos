import type { Request, Response, NextFunction } from 'express';

import { loginUser } from '../services/login.service.js';
import type { LoginInput } from '../validators/login.validator.js';

import { sendSuccess } from '../../../utils/api-response.js';

export const loginController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const input = req.validatedData as LoginInput;

    const result = await loginUser(input);

    sendSuccess(res, {
      message: 'Login successful.',
      data: {
        userId: result.userId,
        name: result.name,
        email: result.email,
        accessToken: result.accessToken,
        refreshToken: result.refreshToken,
      },
    });
  } catch (error) {
    next(error);
  }
};
