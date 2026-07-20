"use client";

import { useEffect, useState } from "react";

import { routes } from "@/config/routes";
import type {
  ActivityItem,
  ContinueSession,
  PromptGeneration,
  SavedPrompt,
} from "@/features/dashboard/lib/types";
import {
  mockContinueSession,
  mockRecentActivity,
  mockRecentGenerations,
  mockSavedPrompts,
} from "@/features/dashboard/lib/mock-data";
import { useSavedPromptsEvents } from "@/features/prompt-versions/lib/saved-prompts-events";
import { countFavorites } from "@/features/prompt-versions/storage/favorites-supabase";
import {
  listSavedPromptsFromSupabase,
  mapSavedPromptToLibraryItem,
} from "@/features/prompt-versions/storage/saved-prompts-supabase";
import { getPromptVersionsRepository } from "@/features/prompt-versions/storage/repository";
import type { PromptLibraryItem } from "@/features/prompt-versions/types";
import { excerptFromContent } from "@/features/prompt-versions/utils/ids";

function relativeTime(iso: string) {
  const delta = Date.now() - new Date(iso).getTime();
  const minutes = Math.round(delta / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
}

function mapSaved(items: PromptLibraryItem[]): SavedPrompt[] {
  return items.slice(0, 6).map((item) => ({
    id: item.id,
    title: item.title,
    excerpt: item.excerpt || excerptFromContent(item.latest_content),
    tags: [item.category, `${item.version_count} versions`],
    updatedAt: relativeTime(item.updated_at),
    score: item.latest_score ?? 0,
  }));
}

function mapRecent(items: PromptLibraryItem[]): PromptGeneration[] {
  return items.slice(0, 5).map((item) => ({
    id: item.id,
    title: item.title,
    type: item.category,
    category: item.category,
    promptScore: item.latest_score ?? 0,
    recruiterScore: item.latest_score ?? 0,
    consensus: item.latest_score ?? 0,
    createdAt: relativeTime(item.updated_at),
    status: "saved" as const,
    content: item.latest_content,
  }));
}

function mapActivity(items: PromptLibraryItem[]): ActivityItem[] {
  return items.slice(0, 6).map((item, index) => ({
    id: `local-activity-${item.id}`,
    label: index === 0 ? "Saved prompt version" : "Updated prompt",
    detail: item.title,
    time: relativeTime(item.updated_at),
    tone: index % 2 === 0 ? ("blue" as const) : ("green" as const),
    score: item.latest_score ?? undefined,
    href: routes.prompts,
  }));
}

function mapContinue(item: PromptLibraryItem | undefined): ContinueSession {
  if (!item) return mockContinueSession;
  return {
    title: item.title,
    type: item.category,
    progress: Math.min(95, 40 + item.version_count * 10),
    lastEdited: relativeTime(item.updated_at),
    fieldsCompleted: Math.min(8, item.version_count + 2),
    fieldsTotal: 8,
    estimatedMinutes: 3,
    promptScorePreview: item.latest_score ?? 0,
    href: routes.analyzer,
  };
}

export function useLocalDashboardData() {
  const [ready, setReady] = useState(false);
  const [hasLocal, setHasLocal] = useState(false);
  const [savedPrompts, setSavedPrompts] = useState(mockSavedPrompts);
  const [recentGenerations, setRecentGenerations] = useState(
    mockRecentGenerations,
  );
  const [recentActivity, setRecentActivity] = useState(mockRecentActivity);
  const [continueSession, setContinueSession] = useState(mockContinueSession);
  const [savedCount, setSavedCount] = useState(mockSavedPrompts.length);
  const [favoriteCount, setFavoriteCount] = useState(0);
  const savedPromptsVersion = useSavedPromptsEvents((state) => state.version);

  useEffect(() => {
    let cancelled = false;

    Promise.all([
      getPromptVersionsRepository().listPrompts(),
      listSavedPromptsFromSupabase().catch((err) => {
        console.error(
          "[saved_prompts] Could not load from Supabase for dashboard:",
          err,
        );
        return [];
      }),
      countFavorites().catch((err) => {
        console.error(
          "[favorites] Could not load count from Supabase for dashboard:",
          err,
        );
        return 0;
      }),
    ])
      .then(([localItems, savedRows, favCount]) => {
        if (cancelled) return;
        const savedItems: PromptLibraryItem[] = savedRows.map((row) =>
          mapSavedPromptToLibraryItem(row),
        );
        const items = [...savedItems, ...localItems].sort(
          (a, b) =>
            new Date(b.updated_at).getTime() -
            new Date(a.updated_at).getTime(),
        );

        setFavoriteCount(favCount);

        if (items.length === 0) {
          setHasLocal(false);
          setReady(true);
          return;
        }
        setHasLocal(true);
        setSavedPrompts(mapSaved(items));
        setRecentGenerations(mapRecent(items));
        setRecentActivity(mapActivity(items));
        setContinueSession(mapContinue(items[0]));
        setSavedCount(items.length);
        setReady(true);
      })
      .catch(() => {
        if (cancelled) return;
        setHasLocal(false);
        setReady(true);
      });

    return () => {
      cancelled = true;
    };
  }, [savedPromptsVersion]);

  return {
    ready,
    hasLocal,
    savedPrompts,
    recentGenerations,
    recentActivity,
    continueSession,
    savedCount,
    favoriteCount,
  };
}
