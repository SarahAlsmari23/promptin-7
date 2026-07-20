import { z } from "zod";

export const libraryPlaceholderSchema = z.object({
  id: z.string(),
  label: z.string(),
  placeholder: z.string(),
  type: z.enum(["text", "long_text"]),
  description: z.string().optional(),
});

export const libraryRctcfSchema = z.object({
  role: z.boolean(),
  context: z.boolean(),
  task: z.boolean(),
  constraints: z.boolean(),
  format: z.boolean(),
});

export const libraryVariantSchema = z.object({
  id: z.string(),
  name: z.string(),
  body: z.string(),
  tone: z.string().optional(),
  rctcf: libraryRctcfSchema.optional(),
  rctcf_ready: z.boolean().optional(),
});

export const libraryTemplateSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  category: z.enum([
    "linkedin-posts",
    "linkedin-profile",
    "networking",
    "images",
  ]),
  subcategory: z.string(),
  description: z.string(),
  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
  estimated_time: z.string(),
  tags: z.array(z.string()),
  language: z.string(),
  featured: z.boolean(),
  popular: z.boolean(),
  rctcf_ready: z.boolean(),
  gemini_ready: z.boolean(),
  groq_ready: z.boolean(),
  recruiter_ready: z.boolean(),
  variants: z.array(libraryVariantSchema).min(1),
  required_inputs: z.array(libraryPlaceholderSchema),
  optional_inputs: z.array(libraryPlaceholderSchema),
  best_practices: z.array(z.string()),
  constraints: z.array(z.string()),
  output_format: z.string(),
  rctcf: libraryRctcfSchema,
  source: z.string().optional(),
  studio_category_id: z.string().nullable().optional(),
  studio_template_id: z.string().nullable().optional(),
  example_output: z.string().nullable().optional(),
});

export const libraryPrefsSchema = z.object({
  favorites: z.array(z.string()),
  recent: z.array(
    z.object({
      templateId: z.string(),
      variantId: z.string().nullable(),
      action: z.enum(["opened", "copied", "customized", "analyzed"]),
      at: z.string(),
    }),
  ),
});
