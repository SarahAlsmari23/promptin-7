import { z } from "zod";

const rctcfItemSchema = z.object({
  key: z.enum(["role", "context", "task", "constraints", "format"]),
  label: z.string().min(1).max(40),
  score: z.number().min(0).max(20),
  max: z.literal(20),
});

export const promptVersionSchema = z.object({
  id: z.string().min(1),
  prompt_id: z.string().min(1),
  version_number: z.number().int().positive(),
  title: z.string().min(1).max(160),
  content: z.string().trim().min(1).max(12_000),
  source: z.enum(["original", "manual_edit", "ai_optimized", "restored"]),
  created_at: z.string().min(1),
  updated_at: z.string().min(1),
  parent_version_id: z.string().nullable(),
  prompt_score: z.number().min(0).max(100).nullable(),
  gemini_score: z.number().min(0).max(100).nullable(),
  groq_score: z.number().min(0).max(100).nullable(),
  consensus_score: z.number().min(0).max(100).nullable(),
  recruiter_score: z.number().min(0).max(100).nullable(),
  rctcf_breakdown: z.array(rctcfItemSchema).max(5),
  change_summary: z.array(z.string().max(240)).max(12),
  applied_suggestions: z.array(z.string().max(240)).max(12),
  is_favorite: z.boolean(),
  category: z.string().max(80).optional(),
});

export const promptRecordSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1).max(160),
  category: z.string().min(1).max(80),
  current_version_id: z.string().nullable(),
  created_at: z.string().min(1),
  updated_at: z.string().min(1),
  is_favorite: z.boolean(),
});

export const optimizePrefsSchema = z.object({
  language: z.enum(["preserve", "en", "ar"]),
  tone: z.enum(["preserve", "professional", "confident", "warm", "concise"]),
  desiredLength: z.enum(["preserve", "shorter", "longer"]),
  includeEmojis: z.boolean(),
  includePlaceholders: z.boolean(),
  suggestionMode: z.enum(["all", "critical", "selected"]),
});

export function sanitizeVersion(value: unknown) {
  const parsed = promptVersionSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

export function sanitizePromptRecord(value: unknown) {
  const parsed = promptRecordSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}
