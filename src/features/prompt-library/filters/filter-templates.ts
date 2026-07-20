import { searchLibraryTemplates } from "@/features/prompt-library/search/search-templates";
import type {
  LibraryFilters,
  LibraryRecentEntry,
  LibraryTemplate,
} from "@/features/prompt-library/types";

type FilterContext = {
  favorites: Set<string>;
  recent: LibraryRecentEntry[];
  recommendedIds: Set<string>;
};

export const DEFAULT_LIBRARY_FILTERS: LibraryFilters = {
  query: "",
  category: "all",
  difficulty: "all",
  language: "all",
  featured: false,
  favorites: false,
  rctcfReady: false,
  recruiterReady: false,
  geminiReady: false,
  groqReady: false,
  popular: false,
  collectionId: null,
  view: "all",
};

export function filterLibraryTemplates(
  templates: LibraryTemplate[],
  filters: LibraryFilters,
  context: FilterContext,
): LibraryTemplate[] {
  let next = searchLibraryTemplates(templates, filters.query);

  if (filters.category !== "all") {
    next = next.filter((template) => template.category === filters.category);
  }
  if (filters.difficulty !== "all") {
    next = next.filter(
      (template) => template.difficulty === filters.difficulty,
    );
  }
  if (filters.language !== "all") {
    next = next.filter((template) => template.language === filters.language);
  }
  if (filters.featured || filters.view === "featured") {
    next = next.filter((template) => template.featured);
  }
  if (filters.popular || filters.view === "popular") {
    next = next.filter((template) => template.popular);
  }
  if (filters.favorites || filters.view === "favorites") {
    next = next.filter((template) => context.favorites.has(template.id));
  }
  if (filters.rctcfReady) {
    next = next.filter((template) => template.rctcf_ready);
  }
  if (filters.recruiterReady) {
    next = next.filter((template) => template.recruiter_ready);
  }
  if (filters.geminiReady) {
    next = next.filter((template) => template.gemini_ready);
  }
  if (filters.groqReady) {
    next = next.filter((template) => template.groq_ready);
  }
  if (filters.view === "recommended") {
    next = next.filter((template) => context.recommendedIds.has(template.id));
  }
  if (filters.view === "recent") {
    const order = new Map(
      context.recent.map((entry, index) => [entry.templateId, index]),
    );
    next = next
      .filter((template) => order.has(template.id))
      .sort((a, b) => (order.get(a.id) ?? 999) - (order.get(b.id) ?? 999));
  }
  if (filters.collectionId) {
    // collection filtering applied by caller with allowed ids
  }

  return next;
}

export function applyCollectionFilter(
  templates: LibraryTemplate[],
  templateIds: string[],
): LibraryTemplate[] {
  const allowed = new Set(templateIds);
  return templates.filter((template) => allowed.has(template.id));
}
