"use client";

import { ExternalLink } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/cn";
import {
  MODEL_LINKS,
  type ModelLinkKey,
} from "@/features/prompt-analyzer/lib/model-links";

type OpenInModelButtonProps = {
  modelKey: ModelLinkKey;
  prompt: string;
  className?: string;
};

export function OpenInModelButton({
  modelKey,
  prompt,
  className,
}: OpenInModelButtonProps) {
  const model = MODEL_LINKS[modelKey];

  const onOpen = () => {
    window.open(model.url, "_blank", "noopener,noreferrer");

    if (typeof navigator === "undefined" || !navigator.clipboard?.writeText) {
      toast.error(
        "Unable to copy automatically. Please copy the prompt manually.",
      );
      return;
    }

    navigator.clipboard
      .writeText(prompt)
      .then(() => {
        toast.success(`Prompt copied! Opening ${model.name}...`);
      })
      .catch(() => {
        toast.error(
          "Unable to copy automatically. Please copy the prompt manually.",
        );
      });
  };

  return (
    <button
      type="button"
      onClick={onOpen}
      title={`Open in ${model.name}`}
      aria-label={`Open in ${model.name}`}
      className={cn(
        "group inline-flex size-5 shrink-0 items-center justify-center rounded-md text-[#8a97a8] transition-all duration-150 hover:bg-[#0A66C2]/8 hover:text-[#0A66C2]",
        className,
      )}
    >
      <ExternalLink className="size-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
    </button>
  );
}
