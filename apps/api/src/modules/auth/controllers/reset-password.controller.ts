import type { Request, Response, NextFunction } from 'express';

import { resetPassword } from '../services/password-reset.service.js';
import { sendSuccess } from '../../../utils/api-response.js';
import type { ResetPasswordInput } from '../validators/reset-password.validator.js';

export const resetPasswordController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { token, newPassword } = req.validatedData as ResetPasswordInput;

    await resetPassword(token, newPassword);

    sendSuccess(res, {
      message: 'Password has been reset successfully.',
    });
  } catch (error) {
    next(error);
  }
}; 
