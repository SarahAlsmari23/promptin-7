import { z } from "zod";

export const aiProviderIdSchema = z.enum([
  "gemini",
  "groq",
  "openai",
  "claude",
  "grok",
  "deepseek",
  "local",
]);

export const modelConfigSchema = z.object({
  temperature: z.number().min(0).max(2).optional(),
  maxTokens: z.number().int().positive().max(128_000).optional(),
  systemPrompt: z.string().max(20_000).optional(),
  topP: z.number().min(0).max(1).optional(),
  frequencyPenalty: z.number().min(-2).max(2).optional(),
  presencePenalty: z.number().min(-2).max(2).optional(),
  model: z.string().min(1).max(120).optional(),
});

export const generatePromptInputSchema = z.object({
  prompt: z.string().trim().min(1).max(50_000),
  config: modelConfigSchema.optional(),
  context: z.record(z.string(), z.string()).optional(),
});

export const analyzePromptInputSchema = z.object({
  prompt: z.string().trim().min(40).max(12_000),
  config: modelConfigSchema.optional(),
});

export const improvePromptInputSchema = z.object({
  prompt: z.string().trim().min(40).max(12_000),
  config: modelConfigSchema.optional(),
  focusAreas: z.array(z.string().min(1).max(80)).max(12).optional(),
  feedback: z.string().max(4000).optional(),
  selectedSuggestions: z.array(z.string().min(1).max(240)).max(12).optional(),
  language: z.enum(["preserve", "en", "ar"]).optional(),
  tone: z
    .enum(["preserve", "professional", "confident", "warm", "concise"])
    .optional(),
  desiredLength: z.enum(["preserve", "shorter", "longer"]).optional(),
  includeEmojis: z.boolean().optional(),
  includePlaceholders: z.boolean().optional(),
  suggestionMode: z.enum(["all", "critical", "selected"]).optional(),
  geminiAnalysisSummary: z.string().max(2000).optional(),
  groqAnalysisSummary: z.string().max(2000).optional(),
  consensusSummary: z.string().max(2000).optional(),
});

export const reviewImproveInputSchema = z.object({
  originalPrompt: z.string().trim().min(40).max(12_000),
  improvedPrompt: z.string().trim().min(40).max(12_000),
  selectedSuggestions: z.array(z.string().min(1).max(240)).max(12).optional(),
  config: modelConfigSchema.optional(),
});

export const scorePromptInputSchema = z.object({
  prompt: z.string().trim().min(40).max(12_000),
  config: modelConfigSchema.optional(),
});

export type GeneratePromptFormValues = z.infer<
  typeof generatePromptInputSchema
>;
export type AnalyzePromptFormValues = z.infer<typeof analyzePromptInputSchema>;
export type ImprovePromptFormValues = z.infer<typeof improvePromptInputSchema>;
export type ReviewImproveFormValues = z.infer<typeof reviewImproveInputSchema>;
export type ScorePromptFormValues = z.infer<typeof scorePromptInputSchema>;
export type ModelConfigValues = z.infer<typeof modelConfigSchema>;
