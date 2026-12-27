import type { Request, Response, NextFunction } from 'express';

import { resendVerificationEmail } from '../services/email-verification.service.js';
import { sendSuccess } from '../../../utils/api-response.js';

import type { ResendVerificationInput } from '../validators/resend-verification.validator.js';

export const resendVerificationController = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const { email } = req.validatedData as ResendVerificationInput;

    await resendVerificationEmail(email);

    sendSuccess(res, {
      message: 'If an account requires verification, a new verification email has been sent.',
    });
  } catch (error) {
    next(error);
  }
};
