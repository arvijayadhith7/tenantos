import { z } from 'zod';

export const logoutSchema = z
  .object({
    refreshToken: z
      .string()
      .trim()
      .min(1, 'Refresh token is required.'),
  })
  .strict();

export type LogoutInput = z.infer<typeof logoutSchema>;
