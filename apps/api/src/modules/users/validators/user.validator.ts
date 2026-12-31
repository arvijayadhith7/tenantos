import { z } from 'zod';

// Validate user ID from route params
export const userParamsSchema = z
  .object({
    userId: z.string().regex(/^[0-9a-fA-F]{24}$/, 'Invalid user ID.'),
  })
  .strict();

// Validate users list query
export const listUsersQuerySchema = z.object({
  page: z.coerce
    .number()
    .int()
    .min(1)
    .default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .default(10),
  search: z
    .string()
    .trim()
    .max(100)
    .optional(),
});

// Validate user profile update
export const updateUserSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2)
      .max(100)
      .optional(),
    avatarUrl: z
      .string()
      .trim()
      .url('Invalid avatar URL.')
      .max(2048)
      .nullable()
      .optional(),
  })
  .refine((data) => data.name !== undefined || data.avatarUrl !== undefined, {
    message: 'At least one field is required to update the user.',
  });

// Export inferred types
export type UserParamsInput = z.infer<typeof userParamsSchema>;
export type ListUsersQueryInput = z.infer<typeof listUsersQuerySchema>;
export type UpdateUserInput = z.infer<typeof updateUserSchema>;
