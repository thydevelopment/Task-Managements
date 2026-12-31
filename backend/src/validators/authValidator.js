
import { z } from "zod";

export const USER_ROLES = ["Project Manager", "Team Member"];

export const fullnameSchema = z
    .string({ required_error: "Full name is required" })
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(50, "Full name cannot exceed 50 characters");

export const emailSchema = z
    .string({ required_error: "Email is required" })
    .trim()
    .toLowerCase()
    .email("Invalid email format");

export const passwordSchema = z
    .string({ required_error: "Password is required" })
    .min(8, "Password must be at least 8 characters");

export const roleSchema = z.enum(USER_ROLES, {
    errorMap: () => ({ message: "Invalid role" }),
});

export const registerSchema = z.object({
    fullname: fullnameSchema,
    email: emailSchema,
    password: passwordSchema,
    role: roleSchema.default("Team Member"),
});