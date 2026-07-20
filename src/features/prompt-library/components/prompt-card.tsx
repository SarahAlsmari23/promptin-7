"use client";

import { Clock3, Eye, Layers3, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { LibraryTemplate } from "@/features/prompt-library/types";
import { cn } from "@/lib/cn";

const CATEGORY_LABEL: Record<string, string> = {
  "linkedin-posts": "LinkedIn Posts",
  "linkedin-profile": "LinkedIn Profile",
  networking: "Networking",
  images: "Images",
};

type PromptCardProps = {
  template: LibraryTemplate;
  favorite: boolean;
  onOpen: () => void;
  onFavorite: () => void;
  onUse?: () => void;
  /** Defaults to true — set false to hide "Use Prompt" (e.g. logged-out
   * surfaces like the landing page, where prompts can be previewed but not
   * used). */
  showUseButton?: boolean;
};

export function PromptCard({
  template,
  favorite,
  onOpen,
  onFavorite,
  onUse,
  showUseButton = true,
}: PromptCardProps) {
  return (
    <article className="group flex h-full flex-col rounded-[1.25rem] border border-[#0a1a2f]/8 bg-white p-4 shadow-[0_10px_30px_-24px_rgba(10,26,47,0.45)] transition-transform duration-300 motion-safe:hover:-translate-y-0.5 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.12em] text-[#0A66C2] uppercase">
            {CATEGORY_LABEL[template.category] ?? template.category}
          </p>
          <h3 className="mt-1 text-base font-semibold tracking-tight text-[#0a1a2f]">
            {template.title}
          </h3>
        </div>
        <button
          type="button"
          aria-label={favorite ? "Remove favorite" : "Add favorite"}
          onClick={onFavorite}
          className={cn(
            "rounded-lg p-1.5 transition-colors",
            favorite
              ? "text-amber-500"
              : "text-[#5a6b81] hover:bg-[#0a1a2f]/[0.04] hover:text-[#0a1a2f]",
          )}
        >
          <Star className={cn("size-4", favorite && "fill-current")} />
        </button>
      </div>

      <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-[#5a6b81]">
        {template.description}
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-[#5a6b81]">
        <span className="rounded-md bg-[#0a1a2f]/[0.04] px-2 py-1 capitalize">
          {template.difficulty}
        </span>
        <span className="inline-flex items-center gap-1 rounded-md bg-[#0a1a2f]/[0.04] px-2 py-1">
          <Clock3 className="size-3" />
          {template.estimated_time}
        </span>
        <span className="inline-flex items-center gap-1 rounded-md bg-[#0a1a2f]/[0.04] px-2 py-1">
          <Layers3 className="size-3" />
          {template.variants.length} variant
          {template.variants.length === 1 ? "" : "s"}
        </span>
        {template.rctcf_ready ? (
          <span className="rounded-md bg-[#0A66C2]/10 px-2 py-1 font-medium text-[#0A66C2]">
            RCTCF
          </span>
        ) : null}
        {template.recruiter_ready ? (
          <span className="rounded-md bg-emerald-500/10 px-2 py-1 font-medium text-emerald-700">
            Recruiter
          </span>
        ) : null}
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {template.tags.slice(0, 3).map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-[#0a1a2f]/8 px-2 py-0.5 text-[10px] text-[#5a6b81]"
          >
            {tag}
          </span>
        ))}
      </div>

      <div className="mt-4 flex gap-2">
        <Button
          type="button"
          variant="outline"
          className="flex-1 rounded-xl"
          onClick={onOpen}
        >
          <Eye className="mr-1.5 size-4" />
          Preview
        </Button>
        {showUseButton ? (
          <Button type="button" className="flex-1 rounded-xl" onClick={onUse}>
            Use Prompt
          </Button>
        ) : null}
      </div>
    </article>
  );
}
