import { z } from 'zod';

export const CreateTenantRequestSchema = z.object({
  name: z.string().min(2).max(120),
  slug: z
    .string()
    .min(2)
    .max(63)
    .regex(/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/, 'Invalid tenant slug'),
  plan: z.enum(['starter', 'growth', 'enterprise']).default('starter'),
  ownerEmail: z.string().email(),
});

export const UpdateTenantStatusSchema = z.object({
  status: z.enum(['provisioning', 'active', 'suspended', 'archived']),
});

export type CreateTenantRequest = z.infer<typeof CreateTenantRequestSchema>;
export type UpdateTenantStatusRequest = z.infer<typeof UpdateTenantStatusSchema>;
