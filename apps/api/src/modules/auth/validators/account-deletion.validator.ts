import { z } from 'zod';

export const accountDeletionSchema = z
  .object({
    password: z
      .string()
      .min(1, 'Current password is required.'),
  })
  .strict();

export type AccountDeletionInput = z.infer<typeof accountDeletionSchema>;
