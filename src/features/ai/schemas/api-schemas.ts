import { z } from "zod";

import { AI_LIMITS } from "@/features/ai/config/provider-config";

const promptField = z
  .string()
  .trim()
  .min(AI_LIMITS.minPromptChars)
  .max(AI_LIMITS.maxPromptChars);

const analysisSummarySchema = z
  .object({
    overallScore: z.number().min(0).max(100).optional(),
    summary: z.string().max(800).optional(),
    suggestions: z.array(z.string().max(240)).max(8).optional(),
    strengths: z.array(z.string().max(240)).max(8).optional(),
    weaknesses: z.array(z.string().max(240)).max(8).optional(),
  })
  .passthrough()
  .optional();

export const apiGenerateBodySchema = z.object({
  prompt: promptField,
  provider: z.enum(["gemini", "groq"]).optional(),
  context: z.record(z.string(), z.string()).optional(),
});

export const apiAnalyzeBodySchema = z.object({
  prompt: promptField,
  source: z.enum(["manual", "studio", "preview", "library"]).optional(),
  /** Retry a single provider after a partial failure. */
  retryProvider: z.enum(["gemini", "groq"]).optional(),
  /** Prior successful provider payloads for merge on retry. */
  priorGroq: z.unknown().optional(),
  priorGemini: z.unknown().optional(),
});

export const apiImproveBodySchema = z
  .object({
    prompt: promptField.optional(),
    original_prompt: promptField.optional(),
    provider: z.enum(["gemini", "groq"]).optional(),
    focusAreas: z.array(z.string().max(80)).max(12).optional(),
    feedback: z.string().max(4000).optional(),
    selectedSuggestions: z.array(z.string().max(240)).max(12).optional(),
    suggestionMode: z.enum(["all", "critical", "selected"]).optional(),
    language: z.enum(["preserve", "en", "ar"]).optional(),
    tone: z
      .enum(["preserve", "professional", "confident", "warm", "concise"])
      .optional(),
    desiredLength: z.enum(["preserve", "shorter", "longer"]).optional(),
    includeEmojis: z.boolean().optional(),
    includePlaceholders: z.boolean().optional(),
    geminiAnalysis: analysisSummarySchema,
    groqAnalysis: analysisSummarySchema,
    consensus: z
      .object({
        consensusScore: z.number().min(0).max(100).optional(),
        agreementLevel: z.enum(["High", "Medium", "Low"]).optional(),
        finalRecommendation: z.string().max(400).optional(),
        sharedWeaknesses: z.array(z.string().max(240)).max(8).optional(),
      })
      .passthrough()
      .optional(),
  })
  .superRefine((value, ctx) => {
    if (!value.prompt && !value.original_prompt) {
      ctx.addIssue({
        code: "custom",
        message: "prompt or original_prompt is required.",
        path: ["prompt"],
      });
    }
  })
  .transform((value) => ({
    ...value,
    prompt: (value.original_prompt ?? value.prompt)!,
  }));
