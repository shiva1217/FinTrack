import { z } from "zod";

export const signUpSchema = z.object({
  email: z.string().email("Valid email is required."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const signInSchema = z.object({
  email: z.string().min(1, "Email is required."),
  password: z.string().min(1, "Password is required."),
});

export const updateProfileSchema = z.object({
  name: z.string().max(100).optional().default(""),
  username: z.string().max(50).optional().default(""),
  phone: z.string().max(20).optional().default(""),
  profilePicture: z.string().max(500000).optional().default(""),
});

export const changeEmailSchema = z.object({
  email: z.string().email("Valid email is required."),
  password: z.string().min(1, "Current password is required."),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required."),
  nextPassword: z.string().min(6, "New password must be at least 6 characters."),
});

export const deleteAccountSchema = z.object({
  password: z.string().min(1, "Password is required to delete account."),
});
