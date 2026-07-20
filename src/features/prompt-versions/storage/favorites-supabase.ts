"use client";

import { createSupabaseBrowserClient } from "@/services/supabase/client";

async function getAuthenticatedUserId(): Promise<string> {
  const supabase = createSupabaseBrowserClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    console.error("[favorites] Could not resolve authenticated user:", {
      error,
    });
    throw new Error("You must be signed in to favorite a prompt.");
  }

  return user.id;
}

/** Set of prompt ids the current user has favorited. */
export async function listFavoritePromptIds(): Promise<Set<string>> {
  const supabase = createSupabaseBrowserClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return new Set();

  const { data, error } = await supabase
    .from("favorites")
    .select("prompt_id")
    .eq("user_id", user.id);

  if (error) {
    console.error("[favorites] List failed:", error);
    throw new Error(error.message || "Could not load favorites.");
  }

  return new Set((data ?? []).map((row) => row.prompt_id));
}

/** Number of prompts the current user has favorited. */
export async function countFavorites(): Promise<number> {
  const supabase = createSupabaseBrowserClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return 0;

  const { count, error } = await supabase
    .from("favorites")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);

  if (error) {
    console.error("[favorites] Count failed:", error);
    throw new Error(error.message || "Could not load favorites count.");
  }

  return count ?? 0;
}

async function addFavorite(
  promptId: string,
  title: string,
  category: string,
  content: string,
): Promise<void> {
  const userId = await getAuthenticatedUserId();
  const supabase = createSupabaseBrowserClient();

  const { error } = await supabase.from("favorites").insert({
    user_id: userId,
    prompt_id: promptId,
    title: title.trim() || "Untitled prompt",
    category: category.trim() || "General",
    prompt_content: content.trim(),
  });

  if (error) {
    // 23505 = unique_violation — already favorited, treat as a no-op
    // success rather than an error (keeps double-clicks harmless).
    if (error.code === "23505") return;
    console.error("[favorites] Insert failed:", error);
    throw new Error(error.message || "Could not save favorite.");
  }
}

async function removeFavorite(promptId: string): Promise<void> {
  const userId = await getAuthenticatedUserId();
  const supabase = createSupabaseBrowserClient();

  const { error } = await supabase
    .from("favorites")
    .delete()
    .eq("user_id", userId)
    .eq("prompt_id", promptId);

  if (error) {
    console.error("[favorites] Delete failed:", error);
    throw new Error(error.message || "Could not remove favorite.");
  }
}

/**
 * Toggle a prompt's favorite status for the current user. This is the
 * ONLY function that writes to the `favorites` table — it inserts/deletes
 * directly against Supabase and does not depend on My Prompts' data flow,
 * saved_prompts (no foreign key, no join, no read), or IndexedDB.
 * title/category/content are stored on the favorite row itself, so
 * `favorites` is fully standalone and self-contained. Returns the new
 * favorite state.
 */
export async function toggleFavoriteInSupabase(
  promptId: string,
  title: string,
  category: string,
  content: string,
  isCurrentlyFavorited: boolean,
): Promise<boolean> {
  if (isCurrentlyFavorited) {
    await removeFavorite(promptId);
    return false;
  }
  await addFavorite(promptId, title, category, content);
  return true;
}
