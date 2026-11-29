import { z } from "zod";

export const courseSchema = z.object({
  targetLanguageId: z.string().min(1, "Select a target language"),
  baseLanguageId: z.string().min(1, "Select a base language"),
  title: z.string().trim().min(1, "Title is required"),
  sortIndex: z.coerce
    .number()
    .int("Sort index must be a whole number")
    .min(0, "Sort index cannot be negative"),
});

export type CourseFormValues = z.infer<typeof courseSchema>;
