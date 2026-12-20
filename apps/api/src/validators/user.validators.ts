import { z } from 'zod';

import { emailSchema, nameSchema, passwordSchema } from './common.validators.js';

export const registerUserSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
});

export const loginUserSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});