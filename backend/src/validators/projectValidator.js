import { z } from "zod";

// CREATE PROJECT
export const createProjectSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Project name must be at least 2 characters")
        .max(100, "Project name too long"),

    description: z 
        .string()
        .trim()
        .max(500, "Description too long")
        .optional()
        .default(""),

    startDate: z.coerce.date({
        required_error: "startDate is required",
        invalid_type_error: "startDate must be a valid date",
    }),

    endDate: z.coerce.date({
        required_error: "endDate is required",
        invalid_type_error: "endDate must be a valid date",
    }),

    status: z
        .enum(["Planning", "In Progress", "Completed", "On Hold"])
        .optional()
        .default("Planning"),

    members: z
        .array(z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid member ID"))
        .optional()
        .default([]),

}).refine((data) => data.endDate > data.startDate, {
    message: "End date must be after start date",
    path: ["endDate"],
});


// UPDATE PROJECT
export const updateProjectSchema = z.object({
    name: z
        .string()
        .trim()
        .min(2, "Project name must be at least 2 characters")
        .max(100, "Project name too long")
        .optional(),

    description: z
        .string()
        .trim()
        .max(500, "Description too long")
        .optional(),

    startDate: z.coerce.date().optional(),

    endDate: z.coerce.date().optional(),

    status: z
        .enum(["Planning", "In Progress", "Completed", "On Hold"])
        .optional(),

    members: z
        .array(z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid member ID"))
        .optional(),

}).refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required to update",
});