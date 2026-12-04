import { z } from 'zod';

export const CreateRoleRequestSchema = z.object({
  name: z.string().min(2).max(64),
  description: z.string().max(255).optional(),
  permissions: z.array(z.string().regex(/^[a-z_]+:[a-z_*]+$/)).default([]),
});

export const AssignRoleRequestSchema = z.object({
  userId: z.string().min(1),
  roleId: z.string().min(1),
});

export type CreateRoleRequest = z.infer<typeof CreateRoleRequestSchema>;
export type AssignRoleRequest = z.infer<typeof AssignRoleRequestSchema>;
