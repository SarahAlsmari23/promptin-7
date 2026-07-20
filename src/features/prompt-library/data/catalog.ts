import importedCatalog from "@/features/prompt-library/data/imported-catalog.json";
import { libraryTemplateSchema } from "@/features/prompt-library/schemas/library-schemas";
import type {
  LibraryCatalog,
  LibraryCollection,
  LibraryTemplate,
} from "@/features/prompt-library/types";

const parsedTemplates = importedCatalog.templates.map((template) =>
  libraryTemplateSchema.parse(template),
);

export const LIBRARY_CATALOG: LibraryCatalog = {
  version: importedCatalog.version,
  sourceFiles: importedCatalog.sourceFiles,
  missingAttachments: importedCatalog.missingAttachments,
  templates: parsedTemplates,
  collections: importedCatalog.collections as LibraryCollection[],
  recommendedForDemo: importedCatalog.recommendedForDemo,
  categories: importedCatalog.categories as LibraryCatalog["categories"],
  importMeta: {
    templates: importedCatalog.importMeta.templates,
    variants: importedCatalog.importMeta.variants,
    ocrNotes: importedCatalog.importMeta.ocrNotes,
    duplicatesRemoved: importedCatalog.importMeta.duplicatesRemoved,
  },
};

const byId = new Map(
  LIBRARY_CATALOG.templates.map((template) => [template.id, template]),
);

export function getLibraryTemplateById(
  id: string,
): LibraryTemplate | undefined {
  return byId.get(id);
}

export function getLibraryVariant(
  template: LibraryTemplate,
  variantId?: string | null,
) {
  if (!variantId) return template.variants[0];
  return (
    template.variants.find((variant) => variant.id === variantId) ??
    template.variants[0]
  );
}

export function listLibraryTemplates(): LibraryTemplate[] {
  return LIBRARY_CATALOG.templates;
}

export function listLibraryCollections(): LibraryCollection[] {
  return LIBRARY_CATALOG.collections;
}
