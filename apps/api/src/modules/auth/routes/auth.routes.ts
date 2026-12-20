import { Router } from 'express';

import { registerUser } from '../controllers/auth.controller.js';
import { validate } from '../../../middleware/validate.middleware.js';
import { registerUserSchema } from '../../../validators/user.validators.js';

const router = Router();

router.post('/register', validate(registerUserSchema), registerUser);

export default router;