"use client";

import { useCallback, useEffect, useState } from "react";

import {
  DEFAULT_LIBRARY_PREFS,
  getPromptLibraryPrefsRepository,
} from "@/features/prompt-library/repository/library-prefs-repository";
import type {
  LibraryPrefs,
  LibraryRecentAction,
} from "@/features/prompt-library/types";

export function useLibraryPrefs() {
  const [prefs, setPrefs] = useState<LibraryPrefs>(DEFAULT_LIBRARY_PREFS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const next = await getPromptLibraryPrefsRepository().getPrefs();
      setPrefs(next);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load library prefs.",
      );
      setPrefs(DEFAULT_LIBRARY_PREFS);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const toggleFavorite = useCallback(async (templateId: string) => {
    const next =
      await getPromptLibraryPrefsRepository().toggleFavorite(templateId);
    setPrefs(next);
    return next;
  }, []);

  const trackRecent = useCallback(
    async (input: {
      templateId: string;
      variantId?: string | null;
      action: LibraryRecentAction;
    }) => {
      const next = await getPromptLibraryPrefsRepository().trackRecent(input);
      setPrefs(next);
      return next;
    },
    [],
  );

  return {
    prefs,
    loading,
    error,
    refresh,
    toggleFavorite,
    trackRecent,
    favoriteSet: new Set(prefs.favorites),
  };
}
