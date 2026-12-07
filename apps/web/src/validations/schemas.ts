import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Enter a valid work email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const signupSchema = z.object({
  displayName: z.string().min(2, "Full name must be at least 2 characters").max(80),
  email: z.string().email("Enter a valid work email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Enter a valid email address"),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(6, "Reset token must be at least 6 characters"),
    newPassword: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string().min(8),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export const workspaceSchema = z.object({
  name: z.string().min(2, "Workspace name is required").max(80),
  slug: z
    .string()
    .min(2, "Slug must be at least 2 characters")
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens only"),
  plan: z.enum(["Starter", "Growth", "Enterprise"]),
  industry: z.string().min(2, "Industry is required"),
});

export const projectSchema = z.object({
  name: z.string().min(2, "Project name is required").max(100),
  key: z
    .string()
    .min(2, "Key must be 2–8 characters")
    .max(8)
    .regex(/^[A-Z0-9]+$/, "Use uppercase letters and numbers only"),
  description: z.string().min(4, "Provide a short project description").max(300),
  status: z.enum(["Active", "In Progress", "Completed", "Archived"]),
  progressPct: z.coerce.number().min(0).max(100),
});

export const inviteMemberSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  role: z.enum(["Owner", "Admin", "Member"]),
});

export const brandingSchema = z.object({
  name: z.string().min(2, "Workspace display name is required"),
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Enter a valid 6-digit hex color"),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Enter a valid 6-digit hex color"),
});
