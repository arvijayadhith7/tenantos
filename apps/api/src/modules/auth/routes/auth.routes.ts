import { Router, type Router as ExpressRouter } from 'express';

import {
  loginRateLimiter,
  registerRateLimiter,
  emailVerificationRateLimiter,
  forgotPasswordRateLimiter,
  resendVerificationRateLimiter,
  resetPasswordRateLimiter,
  refreshTokenRateLimiter,
  logoutRateLimiter,
  accountDeletionRateLimiter,
} from '../../../middleware/rate-limit.middleware.js';

import { validate } from '../../../middleware/validate.middleware.js';
import { authenticate } from '../../../middleware/auth.middleware.js';
import { registerController } from '../controllers/register.controller.js';
import { registerSchema } from '../validators/register.validator.js';
import { emailVerificationController } from '../controllers/email-verification.controller.js';
import { emailVerificationSchema } from '../validators/email-verification.validator.js';
import { loginController } from '../controllers/login.controller.js';
import { loginSchema } from '../validators/login.validator.js';
import { refreshTokenController } from '../controllers/refresh-token.controller.js';
import { refreshTokenSchema } from '../validators/refresh-token.validator.js';
import { currentUserController } from '../controllers/current-user.controller.js';
import { resendVerificationController } from '../controllers/resend-verification.controller.js';
import { resendVerificationSchema } from '../validators/resend-verification.validator.js';
import { forgotPasswordController } from '../controllers/forgot-password.controller.js';
import { forgotPasswordSchema } from '../validators/forgot-password.validator.js';
import { logoutController } from '../controllers/logout.controller.js';
import { logoutSchema } from '../validators/logout.validator.js';
import { resetPasswordController } from '../controllers/reset-password.controller.js';
import { resetPasswordSchema } from '../validators/reset-password.validator.js';
import { accountDeletionController } from '../controllers/account-deletion.controller.js';
import { accountDeletionSchema } from '../validators/account-deletion.validator.js';



const router: ExpressRouter = Router();

// POST /register
router.post(
  '/register',
  registerRateLimiter,
  validate(registerSchema),
  registerController,
);

// POST /verify-email
router.post(
  '/verify-email',
  emailVerificationRateLimiter,
  validate(emailVerificationSchema),
  emailVerificationController,
);

// POST /resend-verification
router.post(
  '/resend-verification',
  resendVerificationRateLimiter,
  validate(resendVerificationSchema),
  resendVerificationController,
);

// POST /login
router.post(
  '/login',
  loginRateLimiter,
  validate(loginSchema),
  loginController,
);

// POST /refresh
router.post(
  '/refresh',
  refreshTokenRateLimiter,
  validate(refreshTokenSchema),
  refreshTokenController,
);

// GET /me - [Get authenticated user profile]
router.get(
  '/me',
  authenticate,
  currentUserController,
);

// POST /forgot-password
router.post(
  '/forgot-password',
  forgotPasswordRateLimiter,
  validate(forgotPasswordSchema),
  forgotPasswordController,
);

// POST /reset-password
router.post(
  '/reset-password',
  resetPasswordRateLimiter,
  validate(resetPasswordSchema),
  resetPasswordController,
);

// POST /logout
router.post(
  '/logout',
  logoutRateLimiter,
  validate(logoutSchema),
  logoutController,
);

// DELETE /account - Deactivate authenticated user's account.
router.delete(
  '/account',
  authenticate,
  accountDeletionRateLimiter,
  validate(accountDeletionSchema),
  accountDeletionController,
);

export default router;

