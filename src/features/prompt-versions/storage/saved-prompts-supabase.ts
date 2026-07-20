"use client";

import { createSupabaseBrowserClient } from "@/services/supabase/client";
import type { PromptLibraryItem } from "@/features/prompt-versions/types";
import { excerptFromContent } from "@/features/prompt-versions/utils/ids";
import type { SavedPrompt } from "@/types/database";

export type SaveVersionInput = {
  title: string;
  category: string;
  content: string;
};

/**
 * Insert a new row into `saved_prompts` for the currently authenticated
 * Supabase user. Used by both the "Save Version" and "Save to Version
 * History" buttons (they call the same function).
 */
export async function saveVersionToSupabase(
  input: SaveVersionInput,
): Promise<SavedPrompt> {
  const content = input.content.trim();
  if (!content) {
    throw new Error("Prompt content cannot be empty.");
  }

  const supabase = createSupabaseBrowserClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    console.error("[saved_prompts] Could not resolve authenticated user:", {
      error: userError,
    });
    throw new Error("You must be signed in to save a version.");
  }

  const { data, error } = await supabase
    .from("saved_prompts")
    .insert({
      user_id: user.id,
      title: input.title.trim() || "Untitled prompt",
      category: input.category.trim() || "General",
      content,
    })
    .select()
    .single();

  if (error || !data) {
    // Log the actual Supabase error for debugging.
    console.error("[saved_prompts] Insert failed:", error);
    throw new Error(
      error?.message || "Could not save version. Please try again.",
    );
  }

  return data;
}

/** List the current user's saved prompts, most recent first. */
export async function listSavedPromptsFromSupabase(): Promise<SavedPrompt[]> {
  const supabase = createSupabaseBrowserClient();

  const { data, error } = await supabase
    .from("saved_prompts")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("[saved_prompts] List failed:", error);
    throw new Error(error.message || "Could not load saved prompts.");
  }

  return data ?? [];
}

/** Map a Supabase saved_prompts row onto the shared My Prompts/Dashboard item shape. */
export function mapSavedPromptToLibraryItem(
  row: SavedPrompt,
  favoritePromptIds?: Set<string>,
): PromptLibraryItem {
  const content = row.content ?? "";
  return {
    id: row.id,
    title: row.title || "Untitled prompt",
    category: row.category || "General",
    current_version_id: row.id,
    created_at: row.created_at,
    // Saved prompts are insert-only (never edited), so created_at is the
    // single source of truth for "when" — updated_at isn't maintained.
    updated_at: row.created_at,
    is_favorite: favoritePromptIds?.has(row.id) ?? false,
    version_count: 1,
    current_version: 1,
    latest_score: null,
    excerpt: excerptFromContent(content),
    latest_content: content,
    origin: "supabase" as const,
  };
}
