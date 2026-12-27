import { z } from 'zod';

export const resetPasswordSchema = z
  .object({
    token: z
      .string()
      .trim()
      .min(1, 'Reset token is required.'),

    newPassword: z
      .string()
      .min(8, 'Password must be at least 8 characters long.')
      .refine((value) => Buffer.byteLength(value, 'utf8') <= 72, 'Password cannot exceed 72 bytes.')
      .refine((value) => value.trim().length > 0, 'Password cannot contain only whitespace.'),
  })
  .strict();

export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
