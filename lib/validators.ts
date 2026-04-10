import { z } from "zod";

export const DIFFICULTY_LEVELS = [
  "Easy",
  "Medium",
  "Hard",
  "Complex",
  "Multi Step",
] as const;

export type DifficultyLevel = (typeof DIFFICULTY_LEVELS)[number];

export const createScarSchema = z.object({
  title: z
    .string()
    .min(10, "Title must be at least 10 characters")
    .max(300, "Title must be under 300 characters"),
  content: z
    .string()
    .min(20, "Solution content must be at least 20 characters")
    .max(50000, "Content must be under 50,000 characters"),
  tags: z
    .array(z.string().min(1).max(50))
    .min(1, "At least one tag is required")
    .max(15, "Maximum 15 tags allowed"),
  difficulty: z.enum(DIFFICULTY_LEVELS),
  errorMessage: z
    .string()
    .max(2000, "Error message must be under 2000 characters")
    .optional()
    .default(""),
});

export type CreateScarInput = z.infer<typeof createScarSchema>;
