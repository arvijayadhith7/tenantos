import type { Request, Response, NextFunction } from 'express';

import { forgotPassword } from '../services/password-reset.service.js';
import { sendSuccess } from '../../../utils/api-response.js';
import type { ForgotPasswordInput } from '../validators/forgot-password.validator.js';

export const forgotPasswordController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { email } = req.validatedData as ForgotPasswordInput;

    await forgotPassword(email);

    sendSuccess(res, {
      message: ' If an account with this email exists, a password reset link has been sent.',
    });
  } catch (error) {
    next(error);
  }
};
