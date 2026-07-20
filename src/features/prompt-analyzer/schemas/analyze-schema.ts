import { z } from "zod";

export const analyzePromptSchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(40, "Paste a longer prompt (at least 40 characters).")
    .max(12000, "Keep the prompt under 12,000 characters."),
  source: z.enum(["manual", "studio", "preview", "library"]).optional(),
});

export type AnalyzePromptFormValues = z.infer<typeof analyzePromptSchema>;
