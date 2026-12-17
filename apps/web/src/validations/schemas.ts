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

export const restaurantSchema = z.object({
  name: z.string().min(2, "Restaurant name is required").max(80),
  subdomain: z
    .string()
    .min(2, "Subdomain must be at least 2 characters")
    .regex(/^[a-z0-9-]+$/, "Use lowercase letters, numbers, and hyphens only"),
  address: z.string().min(4, "Address is required").max(200),
  phone: z.string().min(7, "Contact phone is required").max(20),
  email: z.string().email("Enter a valid restaurant email"),
  primaryColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Enter a valid hex color"),
  accentColor: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Enter a valid hex color"),
  taxRatePct: z.coerce.number().min(0).max(30),
});

export const menuItemSchema = z.object({
  name: z.string().min(2, "Dish name is required").max(100),
  categoryId: z.string().min(1, "Select a category"),
  description: z.string().min(3, "Provide a short description").max(250),
  price: z.coerce.number().positive("Price must be greater than 0"),
  vegType: z.enum(["Veg", "Non-Veg"]),
  imageUrl: z.string().url("Enter a valid image URL").optional().or(z.literal("")),
});

export const inviteMemberSchema = z.object({
  email: z.string().email("Enter a valid employee email"),
  role: z.enum(["Owner", "Manager", "Waiter"]),
});
