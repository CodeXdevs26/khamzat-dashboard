import { z } from "zod";

export const languageSchema = z
  .object({
    code: z
      .string()
      .trim()
      .regex(/^[a-z]{2,3}(-[A-Za-z]{2,4})?$/, "Use a code like en, ce or zh-Hans"),
    nameEnglish: z.string().trim().min(1, "English name is required"),
    nativeName: z.string().trim().min(1, "Native name is required"),
    direction: z.enum(["LTR", "RTL"]),
    isTarget: z.boolean(),
    isBase: z.boolean(),
  })
  .refine((value) => value.isTarget || value.isBase, {
    message: "Select at least one: target or base",
    path: ["isBase"],
  });

export type LanguageFormValues = z.infer<typeof languageSchema>;
