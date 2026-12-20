import { Router } from 'express';
import { loginUser, registerUser } from '../controllers/auth.controller.js';
import { validate } from '../../../middleware/validate.middleware.js';
import {
  loginUserSchema,
  registerUserSchema,
} from '../../../validators/user.validators.js';

const router = Router();

router.post('/register', validate(registerUserSchema), registerUser);
router.post('/login', validate(loginUserSchema), loginUser);

export default router;