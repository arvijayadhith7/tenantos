import { z } from 'zod';

export const RegisterRequestSchema = z.object({
  fullName: z.string().min(2, 'Full name must be at least 2 characters').max(100),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

export const LoginRequestSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

export const ForgotPasswordRequestSchema = z.object({
  email: z.string().email('Enter a valid email address'),
});

export const SwitchWorkspaceRequestSchema = z.object({
  tenantSlug: z.string().min(2).max(63),
});

export const CreateTenantRequestSchema = z.object({
  name: z.string().min(2).max(120),
  slug: z
    .string()
    .min(2)
    .max(63)
    .regex(/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/, 'Invalid tenant slug'),
  plan: z.enum(['starter', 'growth', 'enterprise']).default('starter'),
});

export const UpdateBrandingRequestSchema = z.object({
  displayName: z.string().min(2).max(80),
  logoUrl: z.string().url('Enter a valid logo URL').optional().or(z.literal('')),
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a 6-digit hex color'),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Use a 6-digit hex color'),
});

export const CreateRoleRequestSchema = z.object({
  name: z.string().min(2).max(64),
  description: z.string().max(255).optional(),
  permissions: z.array(z.string()).default([]),
});

export const UpdateProfileRequestSchema = z.object({
  fullName: z.string().min(2).max(100),
});

export type RegisterRequest = z.infer<typeof RegisterRequestSchema>;
export type LoginRequest = z.infer<typeof LoginRequestSchema>;
export type ForgotPasswordRequest = z.infer<typeof ForgotPasswordRequestSchema>;
export type SwitchWorkspaceRequest = z.infer<typeof SwitchWorkspaceRequestSchema>;
export type CreateTenantRequest = z.infer<typeof CreateTenantRequestSchema>;
export type UpdateBrandingRequest = z.infer<typeof UpdateBrandingRequestSchema>;
export type CreateRoleRequest = z.infer<typeof CreateRoleRequestSchema>;
export type UpdateProfileRequest = z.infer<typeof UpdateProfileRequestSchema>;
