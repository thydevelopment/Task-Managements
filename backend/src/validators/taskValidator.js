
import { z } from "zod";
import mongoose from "mongoose";

const objectId = z.string().refine(
    (value) => mongoose.Types.ObjectId.isValid(value),
    {
        message: "Invalid ID format"
    }
);

const taskSchema = z.object({
    title: z.string()
        .trim()
        .min(1, "Task title is required"),

    description: z.string()
        .trim()
        .optional()
        .default(""),

    project: objectId,

    assignedTo: z.array(objectId)
        .min(1, "Please assign at least one team member"),

    priority: z.enum(["Low", "Medium", "High"])
        .optional()
        .default("Medium"),

    status: z.enum(["To Do", "In Progress", "Completed"])
        .optional()
        .default("To Do"),

    deadline: z.coerce.date({
        error: "Valid deadline is required"
    })
});

// CREATE TASK VALIDATION
export const createTaskValidator = taskSchema;

// UPDATE TASK VALIDATION
const taskUpdateSchema = taskSchema.extend({
    description: z.string()
        .trim()
        .optional(),

    priority: z.enum(["Low", "Medium", "High"])
        .optional(),

    status: z.enum(["To Do", "In Progress", "Completed"])
        .optional()
});

export const updateTaskValidator = taskUpdateSchema.partial().refine(
    (data) => Object.keys(data).length > 0,
    {
        message: "Please provide at least one field to update"
    }
);
