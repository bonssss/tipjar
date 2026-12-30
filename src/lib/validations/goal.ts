import { z } from "zod";

export const GoalSchema = z.object({
  title: z.string().min(2, "Title must be at least 2 characters").max(100, "Title is too long"),
  description: z.string().max(500, "Description cannot exceed 500 characters").optional().or(z.literal("")).nullable(),
  targetAmount: z.coerce.number().min(1, "Target must be at least 1").max(100_000_000, "That target is too large"),
  deadline: z.string().date("Enter a valid date").optional().or(z.literal("")).nullable(),
  status: z.enum(["ACTIVE", "COMPLETED", "PAUSED", "CANCELLED"]).default("ACTIVE"),
});

export type GoalInput = z.infer<typeof GoalSchema>;
