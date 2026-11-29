import { z } from "zod";

export const uiStringKeySchema = z
  .string()
  .trim()
  .min(1, "Key is required")
  .regex(
    /^[A-Za-z0-9_.-]+$/,
    "Key may only contain letters, digits, underscore, dot and dash",
  );

export const uiStringSchema = z.object({
  key: uiStringKeySchema,
  english: z.string().trim().min(1, "English text is required"),
  group: z.string().trim().optional(),
  description: z.string().trim().optional(),
});

export type UiStringFormValues = z.infer<typeof uiStringSchema>;

export const uiStringBulkSchema = z
  .array(
    z.object({
      key: uiStringKeySchema,
      english: z.string().trim().min(1, "English text is required"),
      description: z.string().trim().nullish(),
      group: z.string().trim().nullish(),
    }),
  )
  .min(1, "Add at least one item")
  .max(2000, "At most 2000 items per import");
