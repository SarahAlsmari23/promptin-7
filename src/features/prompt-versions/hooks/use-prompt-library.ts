"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { listFavoritePromptIds } from "@/features/prompt-versions/storage/favorites-supabase";
import { useSavedPromptsEvents } from "@/features/prompt-versions/lib/saved-prompts-events";
import {
  listSavedPromptsFromSupabase,
  mapSavedPromptToLibraryItem,
} from "@/features/prompt-versions/storage/saved-prompts-supabase";
import { getPromptVersionsRepository } from "@/features/prompt-versions/storage/repository";
import type { PromptLibraryItem } from "@/features/prompt-versions/types";

export type PromptLibraryFilters = {
  search: string;
  category: string;
  minScore: number | null;
  sort: "newest" | "highest_score" | "most_versions";
};

const DEFAULT_FILTERS: PromptLibraryFilters = {
  search: "",
  category: "all",
  minScore: null,
  sort: "newest",
};

export function usePromptLibrary() {
  const [items, setItems] = useState<PromptLibraryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<PromptLibraryFilters>(DEFAULT_FILTERS);
  const savedPromptsVersion = useSavedPromptsEvents((state) => state.version);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [localItems, savedRows, favoriteIds] = await Promise.all([
        getPromptVersionsRepository().listPrompts(),
        // Saved-to-Supabase items must not block the local library on
        // failure (e.g. not signed in yet, or migration not applied).
        listSavedPromptsFromSupabase().catch((err) => {
          console.error("[saved_prompts] Could not load from Supabase:", err);
          return [];
        }),
        listFavoritePromptIds().catch((err) => {
          console.error("[favorites] Could not load from Supabase:", err);
          return new Set<string>();
        }),
      ]);
      const savedItems = savedRows.map((row) =>
        mapSavedPromptToLibraryItem(row, favoriteIds),
      );
      const next = [...savedItems, ...localItems].sort(
        (a, b) =>
          new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
      );
      setItems(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load prompts.");
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh, savedPromptsVersion]);

  const categories = useMemo(() => {
    const set = new Set(items.map((item) => item.category).filter(Boolean));
    return ["all", ...Array.from(set).sort()];
  }, [items]);

  const filtered = useMemo(() => {
    let next = [...items];
    const query = filters.search.trim().toLowerCase();
    if (query) {
      next = next.filter(
        (item) =>
          item.title.toLowerCase().includes(query) ||
          item.excerpt.toLowerCase().includes(query) ||
          item.category.toLowerCase().includes(query),
      );
    }
    if (filters.category !== "all") {
      next = next.filter((item) => item.category === filters.category);
    }
    if (typeof filters.minScore === "number") {
      next = next.filter(
        (item) => (item.latest_score ?? 0) >= (filters.minScore as number),
      );
    }
    if (filters.sort === "highest_score") {
      next.sort((a, b) => (b.latest_score ?? -1) - (a.latest_score ?? -1));
    } else if (filters.sort === "most_versions") {
      next.sort((a, b) => b.version_count - a.version_count);
    } else {
      next.sort(
        (a, b) =>
          new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
      );
    }
    return next;
  }, [filters, items]);

  return {
    items: filtered,
    allItems: items,
    loading,
    error,
    filters,
    setFilters,
    categories,
    refresh,
  };
}
