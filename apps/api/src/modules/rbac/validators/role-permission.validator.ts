import { z } from 'zod';

// Role ID and Permission ID Validation
export const rolePermissionParamsSchema = z
  .object({
    roleId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid role ID.'),

    permissionId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid permission ID.'),
  })
  .strict();

// Assign Permission to Role Validation
export const assignPermissionSchema = z
  .object({
    permissionId: z.string().regex(/^[a-f\d]{24}$/i, 'Invalid permission ID.'),
  })
  .strict();

// Inferred Types
export type RolePermissionParamsInput = z.infer<typeof rolePermissionParamsSchema>;

export type AssignPermissionInput = z.infer<typeof assignPermissionSchema>;
