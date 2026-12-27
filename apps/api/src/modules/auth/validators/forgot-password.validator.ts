import { z } from 'zod';

export const forgotPasswordSchema = z
  .object({
    email: z
      .string()
      .trim()
      .email('Please provide a valid email address.')
      .toLowerCase(),
  })
  .strict();

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
