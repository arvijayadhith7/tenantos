import { z } from 'zod';

// User ID and Role ID Validation
export const userRoleParamsSchema = z
  .object({
    userId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid user ID.'),

    roleId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid role ID.'),
  })
  .strict();

// User ID Validation
export const userParamsSchema = z
  .object({
    userId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid user ID.'),
  })
  .strict();

// Assign Role Validation
export const assignUserRoleSchema = z
  .object({
    userId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid user ID.'),

    roleId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid role ID.'),
  })
  .strict();

// Inferred Types
export type UserRoleParamsInput = z.infer<typeof userRoleParamsSchema>;

export type UserParamsInput = z.infer<typeof userParamsSchema>;

export type AssignUserRoleInput = z.infer<typeof assignUserRoleSchema>;
