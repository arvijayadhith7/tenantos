import { z } from 'zod';

export const emailVerificationSchema = z
  .object({
    token: z
      .string()
      .trim()
      .regex(/^[a-fA-F0-9]{64}$/, 'Invalid verification token format.'),
  })
  .strict();

export type EmailVerificationInput = z.infer<typeof emailVerificationSchema>;
