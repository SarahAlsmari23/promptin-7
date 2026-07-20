import type { LibraryTemplate } from "@/features/prompt-library/types";

export function searchLibraryTemplates(
  templates: LibraryTemplate[],
  query: string,
): LibraryTemplate[] {
  const q = query.trim().toLowerCase();
  if (!q) return templates;

  return templates.filter((template) => {
    const haystack = [
      template.title,
      template.description,
      template.category,
      template.subcategory,
      ...template.tags,
      ...template.required_inputs.map((input) => input.label),
      ...template.optional_inputs.map((input) => input.label),
      ...template.variants.map((variant) => variant.name),
      ...template.variants.map((variant) => variant.body.slice(0, 280)),
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(q);
  });
}
