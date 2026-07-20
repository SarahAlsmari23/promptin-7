import {
  buildStudioTemplateFromLibrary,
  isLibraryStudioTemplateId,
  parseLibraryStudioTemplateId,
} from "@/features/prompt-library/lib/studio-handoff";
import { careerTemplates } from "@/features/prompt-studio/config/templates/career";
import { graduationTemplate } from "@/features/prompt-studio/config/templates/graduation";
import { linkedInPostTemplates } from "@/features/prompt-studio/config/templates/linkedin-posts";
import { linkedInProfileTemplates } from "@/features/prompt-studio/config/templates/linkedin-profile";
import { networkingTemplates } from "@/features/prompt-studio/config/templates/networking";
import type {
  CategoryId,
  TemplateConfig,
} from "@/features/prompt-studio/types";

export const ALL_TEMPLATES: TemplateConfig[] = [
  graduationTemplate,
  ...linkedInPostTemplates,
  ...linkedInProfileTemplates,
  ...networkingTemplates,
  ...careerTemplates,
];

const byId = new Map(ALL_TEMPLATES.map((template) => [template.id, template]));

export function getTemplateById(id: string): TemplateConfig | undefined {
  if (isLibraryStudioTemplateId(id)) {
    const parsed = parseLibraryStudioTemplateId(id);
    if (!parsed) return undefined;
    return buildStudioTemplateFromLibrary(parsed.templateId, parsed.variantId);
  }
  return byId.get(id);
}

export function getTemplatesByCategory(
  categoryId: CategoryId,
): TemplateConfig[] {
  return ALL_TEMPLATES.filter((template) => template.categoryId === categoryId);
}

export function listTemplateIds(): string[] {
  return ALL_TEMPLATES.map((template) => template.id);
}
