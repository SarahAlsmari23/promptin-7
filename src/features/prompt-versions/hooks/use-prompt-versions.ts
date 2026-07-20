"use client";

import { useCallback, useEffect, useState } from "react";

import { getPromptVersionsRepository } from "@/features/prompt-versions/storage/repository";
import type {
  CreateVersionInput,
  PromptVersion,
  UpdateVersionInput,
} from "@/features/prompt-versions/types";

export function usePromptVersions(promptId?: string | null) {
  const [versions, setVersions] = useState<PromptVersion[]>([]);
  const [loading, setLoading] = useState(Boolean(promptId));
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!promptId) {
      setVersions([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const items = await getPromptVersionsRepository().listVersions(promptId);
      setVersions(items);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load versions.");
      setVersions([]);
    } finally {
      setLoading(false);
    }
  }, [promptId]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const createVersion = useCallback(
    async (input: CreateVersionInput) => {
      const created = await getPromptVersionsRepository().createVersion(input);
      if (!promptId || created.prompt_id === promptId) {
        await refresh();
      }
      return created;
    },
    [promptId, refresh],
  );

  const updateVersion = useCallback(
    async (id: string, patch: UpdateVersionInput) => {
      const updated = await getPromptVersionsRepository().updateVersion(
        id,
        patch,
      );
      await refresh();
      return updated;
    },
    [refresh],
  );

  const deleteVersion = useCallback(
    async (id: string) => {
      await getPromptVersionsRepository().deleteVersion(id);
      await refresh();
    },
    [refresh],
  );

  const restoreVersion = useCallback(
    async (id: string) => {
      const restored = await getPromptVersionsRepository().restoreVersion(id);
      await refresh();
      return restored;
    },
    [refresh],
  );

  const toggleFavorite = useCallback(
    async (id: string) => {
      const updated = await getPromptVersionsRepository().toggleFavorite(id);
      await refresh();
      return updated;
    },
    [refresh],
  );

  return {
    versions,
    loading,
    error,
    refresh,
    createVersion,
    updateVersion,
    deleteVersion,
    restoreVersion,
    toggleFavorite,
  };
}
