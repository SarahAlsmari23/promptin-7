"use client";

import { BookOpen, RefreshCw, Search, Star } from "lucide-react";

import { Button } from "@/components/ui/button";

export function LibraryLoadingState() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="h-52 animate-pulse rounded-[1.25rem] border border-[#0a1a2f]/6 bg-[#0a1a2f]/[0.03]"
        />
      ))}
    </div>
  );
}

export function LibraryEmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[1.5rem] border border-dashed border-[#0a1a2f]/12 bg-white px-6 py-16 text-center">
      <BookOpen className="mb-3 size-8 text-[#0A66C2]" />
      <h3 className="text-lg font-semibold text-[#0a1a2f]">{title}</h3>
      <p className="mt-1 max-w-md text-sm text-[#5a6b81]">{description}</p>
      {actionLabel && onAction ? (
        <Button className="mt-4 rounded-xl" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}

export function LibraryNoResults({ onReset }: { onReset: () => void }) {
  return (
    <LibraryEmptyState
      title="No prompts match"
      description="Try a different search term or clear filters to browse the full curated gallery."
      actionLabel="Clear filters"
      onAction={onReset}
    />
  );
}

export function LibraryNoFavorites({ onBrowse }: { onBrowse: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[1.5rem] border border-dashed border-[#0a1a2f]/12 bg-white px-6 py-16 text-center">
      <Star className="mb-3 size-8 text-[#0A66C2]" />
      <h3 className="text-lg font-semibold text-[#0a1a2f]">No favorites yet</h3>
      <p className="mt-1 max-w-md text-sm text-[#5a6b81]">
        Star prompts you reuse often for quick access later.
      </p>
      <Button className="mt-4 rounded-xl" onClick={onBrowse}>
        Browse library
      </Button>
    </div>
  );
}

export function LibraryRecoveryState({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[1.5rem] border border-red-200 bg-red-50/60 px-6 py-14 text-center">
      <Search className="mb-3 size-8 text-red-500" />
      <h3 className="text-lg font-semibold text-[#0a1a2f]">
        Couldn’t load library prefs
      </h3>
      <p className="mt-1 max-w-md text-sm text-[#5a6b81]">{message}</p>
      <Button className="mt-4 rounded-xl" onClick={onRetry}>
        <RefreshCw className="mr-2 size-4" />
        Retry
      </Button>
    </div>
  );
}
