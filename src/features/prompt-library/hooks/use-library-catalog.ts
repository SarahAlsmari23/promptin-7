"use client";

import { useMemo, useState } from "react";

import {
  LIBRARY_CATALOG,
  listLibraryCollections,
  listLibraryTemplates,
} from "@/features/prompt-library/data/catalog";
import {
  DEFAULT_LIBRARY_FILTERS,
  applyCollectionFilter,
  filterLibraryTemplates,
} from "@/features/prompt-library/filters/filter-templates";
import type {
  LibraryFilters,
  LibraryRecentEntry,
} from "@/features/prompt-library/types";

export function useLibraryCatalog(options: {
  favorites: Set<string>;
  recent: LibraryRecentEntry[];
}) {
  const [filters, setFilters] = useState<LibraryFilters>(
    DEFAULT_LIBRARY_FILTERS,
  );
  const templates = useMemo(() => listLibraryTemplates(), []);
  const collections = useMemo(() => listLibraryCollections(), []);

  const recommendedIds = useMemo(
    () => new Set(LIBRARY_CATALOG.recommendedForDemo),
    [],
  );

  const recentEntries = options.recent;

  const filtered = useMemo(() => {
    let next = filterLibraryTemplates(templates, filters, {
      favorites: options.favorites,
      recent: recentEntries,
      recommendedIds,
    });

    if (filters.collectionId || filters.view === "collections") {
      const collection = collections.find(
        (item) => item.id === filters.collectionId,
      );
      if (collection) {
        next = applyCollectionFilter(next, collection.templateIds);
      } else if (filters.view === "collections" && !filters.collectionId) {
        // show all until a collection is chosen
      }
    }

    return next;
  }, [
    templates,
    filters,
    options.favorites,
    recentEntries,
    recommendedIds,
    collections,
  ]);

  return {
    catalog: LIBRARY_CATALOG,
    templates,
    collections,
    filters,
    setFilters,
    filtered,
    recommendedIds,
    categories: LIBRARY_CATALOG.categories,
  };
}
