"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { useSavedPromptsEvents } from "@/features/prompt-versions/lib/saved-prompts-events";
import { toggleFavoriteInSupabase } from "@/features/prompt-versions/storage/favorites-supabase";
import { cn } from "@/lib/cn";

type FavoriteStarButtonProps = {
  promptId: string;
  title: string;
  category: string;
  content: string;
  initialFavorited: boolean;
  className?: string;
  /** Optional: notified with the new state after a successful toggle, so a
   * parent can keep a purely decorative indicator (e.g. a star badge next
   * to the title) in sync. Not used to drive the toggle itself. */
  onToggled?: (isFavorited: boolean) => void;
};

/**
 * The Favorite (star) button. This is the ONLY place in the app that
 * inserts or deletes rows in the Supabase `favorites` table — it talks to
 * Supabase directly and does not go through My Prompts' data hook, its
 * refresh cycle, saved_prompts, or the legacy IndexedDB repository.
 * `favorites` is a fully standalone table (no foreign keys elsewhere), so
 * title/category/content are passed in and stored directly on the row.
 */
export function FavoriteStarButton({
  promptId,
  title,
  category,
  content,
  initialFavorited,
  className,
  onToggled,
}: FavoriteStarButtonProps) {
  const [isFavorited, setIsFavorited] = useState(initialFavorited);
  const [busy, setBusy] = useState(false);
  // Best-effort signal for other mounted views (e.g. the Dashboard
  // favorites counter) to refetch. Purely a broadcast — this component
  // still owns its own state independently of it.
  const notifyChanged = useSavedPromptsEvents((state) => state.notifySaved);

  const onClick = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const nextFavorited = await toggleFavoriteInSupabase(
        promptId,
        title,
        category,
        content,
        isFavorited,
      );
      setIsFavorited(nextFavorited);
      onToggled?.(nextFavorited);
      toast.success(
        nextFavorited ? "Added to favorites" : "Removed from favorites",
      );
      notifyChanged();
    } catch (err) {
      console.error("[favorites] Toggle failed:", err);
      toast.error(
        err instanceof Error ? err.message : "Could not update favorite.",
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <Button
      type="button"
      variant="ghost"
      className={cn("rounded-xl", className)}
      disabled={busy}
      onClick={() => void onClick()}
    >
      <Star
        className={cn(
          "size-4",
          isFavorited && "fill-amber-400 text-amber-400",
        )}
      />
      Favorite
    </Button>
  );
}
