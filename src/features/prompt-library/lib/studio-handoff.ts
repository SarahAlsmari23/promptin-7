"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

import {
  getLibraryTemplateById,
  getLibraryVariant,
} from "@/features/prompt-library/data/catalog";
import { inputsForVariant } from "@/features/prompt-library/lib/placeholders";
import {
  baseTemplate,
  optional,
  q,
  section,
} from "@/features/prompt-studio/config/helpers";
import type {
  AnswerMap,
  CategoryId,
  StudioStep,
  TemplateConfig,
} from "@/features/prompt-studio/types";

export const LIBRARY_TEMPLATE_PREFIX = "library:";

export type LibraryStudioHandoff = {
  templateId: string;
  variantId: string;
  categoryId: CategoryId;
  studioTemplateId: string;
  answers: AnswerMap;
  promptBody: string;
  createdAt: string;
};

export type StashedStudioDraft = {
  step: StudioStep;
  categoryId: CategoryId | null;
  templateId: string | null;
  sectionIndex: number;
  answers: AnswerMap;
  lastSavedAt: string | null;
};

type LibraryStudioHandoffState = {
  pending: LibraryStudioHandoff | null;
  stash: StashedStudioDraft | null;
  setPending: (handoff: LibraryStudioHandoff) => void;
  clearPending: () => void;
  setStash: (draft: StashedStudioDraft | null) => void;
};

export const useLibraryStudioHandoffStore = create<LibraryStudioHandoffState>()(
  persist(
    (set) => ({
      pending: null,
      stash: null,
      setPending: (pending) => set({ pending }),
      clearPending: () => set({ pending: null }),
      setStash: (stash) => set({ stash }),
    }),
    {
      name: "promptin-library-studio-handoff",
      partialize: (state) => ({
        pending: state.pending,
        stash: state.stash,
      }),
    },
  ),
);

export function isLibraryStudioTemplateId(id: string) {
  return id.startsWith(LIBRARY_TEMPLATE_PREFIX);
}

export function parseLibraryStudioTemplateId(id: string): {
  templateId: string;
  variantId: string;
} | null {
  if (!isLibraryStudioTemplateId(id)) return null;
  const rest = id.slice(LIBRARY_TEMPLATE_PREFIX.length);
  const [templateId, variantId] = rest.split(":");
  if (!templateId || !variantId) return null;
  return { templateId, variantId };
}

export function buildStudioTemplateFromLibrary(
  templateId: string,
  variantId: string,
): TemplateConfig | undefined {
  const template = getLibraryTemplateById(templateId);
  if (!template) return undefined;
  const variant = getLibraryVariant(template, variantId);
  const { required, optional: optionalInputs } = inputsForVariant(
    template,
    variant,
  );

  const categoryId = (
    template.studio_category_id &&
    ["linkedin-posts", "linkedin-profile", "networking", "career"].includes(
      template.studio_category_id,
    )
      ? template.studio_category_id
      : template.category === "images"
        ? "linkedin-posts"
        : template.category
  ) as CategoryId;

  const questions = [
    ...required.map((input) =>
      q({
        id: input.id,
        type: input.type === "long_text" ? "long_text" : "short_text",
        label: input.label,
        description: input.description,
        placeholder: input.placeholder,
        maxLength: input.type === "long_text" ? 1200 : 200,
      }),
    ),
    ...optionalInputs.map((input) =>
      optional({
        id: input.id,
        type: input.type === "long_text" ? "long_text" : "short_text",
        label: input.label,
        description: input.description,
        placeholder: input.placeholder,
        maxLength: input.type === "long_text" ? 1200 : 200,
      }),
    ),
  ];

  return baseTemplate({
    id: `${LIBRARY_TEMPLATE_PREFIX}${template.id}:${variant.id}`,
    categoryId,
    title: `${template.title} · ${variant.name}`,
    description: template.description,
    estimatedMinutes: Number.parseInt(template.estimated_time, 10) || 5,
    promptMetadata: {
      goal: template.id,
      platform: "linkedin",
      toneDefault: "professional",
    },
    sections: [
      section(
        "library-inputs",
        "Customize placeholders",
        questions.length > 0
          ? questions
          : [
              q({
                id: "notes",
                type: "long_text",
                label: "Notes for this prompt",
                placeholder: "Add any personal details…",
                maxLength: 800,
              }),
            ],
        "Fill the official PromptIn placeholders, then review and generate.",
      ),
      section(
        "library-source",
        "Source prompt",
        [
          q({
            id: "library-prompt-body",
            type: "long_text",
            label: "Official prompt body",
            description: "Imported from the PromptIn collection.",
            placeholder: variant.body,
            maxLength: 8000,
          }),
        ],
        "Preserved from the curated Prompt Library.",
      ),
    ],
  });
}

export function resolveStudioCategoryForLibrary(
  templateId: string,
): CategoryId {
  const template = getLibraryTemplateById(templateId);
  if (!template) return "linkedin-posts";
  if (
    template.studio_category_id === "linkedin-posts" ||
    template.studio_category_id === "linkedin-profile" ||
    template.studio_category_id === "networking" ||
    template.studio_category_id === "career"
  ) {
    return template.studio_category_id;
  }
  if (template.category === "images") return "linkedin-posts";
  return template.category;
}
