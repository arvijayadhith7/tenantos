import { z } from 'zod';

export const resendVerificationSchema = z
  .object({
    email: z
      .string()
      .trim()
      .email('Please provide a valid email address.')
      .toLowerCase(),
  })
  .strict();

export type ResendVerificationInput = z.infer<typeof resendVerificationSchema>;
