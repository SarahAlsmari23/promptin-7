"use client";

import { useEffect, useMemo, useState } from "react";
import { Copy, ScanSearch, Star, WandSparkles, X } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  fillPlaceholders,
  inputsForVariant,
} from "@/features/prompt-library/lib/placeholders";
import type { LibraryTemplate } from "@/features/prompt-library/types";
import { cn } from "@/lib/cn";

type PromptPreviewDrawerProps = {
  template: LibraryTemplate | null;
  open: boolean;
  favorite: boolean;
  onClose: () => void;
  onFavorite: () => void;
  onCopy: (body: string, variantId: string) => void;
  onUseInStudio: (variantId: string, values: Record<string, string>) => void;
  onAnalyze: (body: string, variantId: string) => void;
};

export function PromptPreviewDrawer({
  template,
  open,
  favorite,
  onClose,
  onFavorite,
  onCopy,
  onUseInStudio,
  onAnalyze,
}: PromptPreviewDrawerProps) {
  const [variantId, setVariantId] = useState<string>("");
  const [values, setValues] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!template) return;
    setVariantId(template.variants[0]?.id ?? "");
    setValues({});
  }, [template]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const variant = useMemo(() => {
    if (!template) return null;
    return (
      template.variants.find((item) => item.id === variantId) ??
      template.variants[0] ??
      null
    );
  }, [template, variantId]);

  const inputs = useMemo(() => {
    if (!template || !variant) {
      return { required: [], optional: [] };
    }
    return inputsForVariant(template, variant);
  }, [template, variant]);

  const previewBody = useMemo(() => {
    if (!variant) return "";
    return fillPlaceholders(variant.body, values);
  }, [variant, values]);

  if (!open || !template || !variant) return null;

  const rctcf = variant.rctcf ?? template.rctcf;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#0a1a2f]/35 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={`${template.title} preview`}
      onClick={onClose}
    >
      <div
        className="motion-safe:animate-in motion-safe:slide-in-from-right flex h-full w-full max-w-xl flex-col bg-white shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <header className="flex items-start justify-between gap-3 border-b border-[#0a1a2f]/8 px-5 py-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.12em] text-[#0A66C2] uppercase">
              {template.subcategory.replace(/-/g, " ")}
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-[#0a1a2f]">
              {template.title}
            </h2>
            <p className="mt-1 text-sm text-[#5a6b81]">
              {template.description}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close preview"
            onClick={onClose}
            className="rounded-lg p-2 text-[#5a6b81] hover:bg-[#0a1a2f]/[0.04]"
          >
            <X className="size-4" />
          </button>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-4">
          <section>
            <Label className="text-xs">Variants</Label>
            <div className="mt-2 flex flex-wrap gap-2">
              {template.variants.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setVariantId(item.id)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                    item.id === variant.id
                      ? "border-[#0A66C2] bg-[#0A66C2]/10 text-[#0A66C2]"
                      : "border-[#0a1a2f]/10 text-[#5a6b81] hover:border-[#0A66C2]/40",
                  )}
                >
                  {item.name}
                </button>
              ))}
            </div>
          </section>

          <section className="grid gap-3 sm:grid-cols-2">
            {[...inputs.required, ...inputs.optional].map((input) => (
              <div
                key={input.id}
                className={input.type === "long_text" ? "sm:col-span-2" : ""}
              >
                <Label htmlFor={input.id} className="text-xs">
                  {input.label}
                  {inputs.optional.some((item) => item.id === input.id)
                    ? " (optional)"
                    : ""}
                </Label>
                {input.type === "long_text" ? (
                  <textarea
                    id={input.id}
                    value={values[input.id] ?? ""}
                    onChange={(event) =>
                      setValues((prev) => ({
                        ...prev,
                        [input.id]: event.target.value,
                      }))
                    }
                    rows={3}
                    placeholder={input.placeholder}
                    className="border-input bg-background mt-1.5 w-full rounded-md border px-3 py-2 text-sm"
                  />
                ) : (
                  <Input
                    id={input.id}
                    value={values[input.id] ?? ""}
                    onChange={(event) =>
                      setValues((prev) => ({
                        ...prev,
                        [input.id]: event.target.value,
                      }))
                    }
                    placeholder={input.placeholder}
                    className="mt-1.5"
                  />
                )}
              </div>
            ))}
          </section>

          <section>
            <Label className="text-xs">Prompt preview</Label>
            <pre className="mt-1.5 max-h-64 overflow-auto rounded-xl border border-[#0a1a2f]/8 bg-[#f7f9fc] p-3 text-[13px] leading-relaxed whitespace-pre-wrap text-[#0a1a2f]">
              {previewBody}
            </pre>
          </section>

          {template.example_output ? (
            <section>
              <Label className="text-xs">Example output</Label>
              <p className="mt-1.5 rounded-xl border border-[#0a1a2f]/8 bg-white p-3 text-sm text-[#5a6b81]">
                {template.example_output}
              </p>
            </section>
          ) : null}

          <section className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label className="text-xs">Best practices</Label>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm text-[#5a6b81]">
                {template.best_practices.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <Label className="text-xs">Constraints</Label>
              <ul className="mt-1.5 list-disc space-y-1 pl-4 text-sm text-[#5a6b81]">
                {(template.constraints.length
                  ? template.constraints
                  : ["Follow the instructions in the prompt body."]
                ).map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </section>

          <section>
            <Label className="text-xs">RCTCF</Label>
            <div className="mt-2 flex flex-wrap gap-2">
              {(
                [
                  ["Role", rctcf.role],
                  ["Context", rctcf.context],
                  ["Task", rctcf.task],
                  ["Constraints", rctcf.constraints],
                  ["Format", rctcf.format],
                ] as const
              ).map(([label, present]) => (
                <span
                  key={label}
                  className={cn(
                    "rounded-md px-2 py-1 text-[11px] font-medium",
                    present
                      ? "bg-emerald-500/10 text-emerald-700"
                      : "bg-[#0a1a2f]/[0.04] text-[#5a6b81]",
                  )}
                >
                  {label}
                  {present ? "" : " missing"}
                </span>
              ))}
            </div>
            <p className="mt-2 text-xs text-[#5a6b81]">
              Output format: {template.output_format}
            </p>
          </section>
        </div>

        <footer className="grid gap-2 border-t border-[#0a1a2f]/8 p-4 sm:grid-cols-2">
          <Button
            type="button"
            variant="outline"
            className="rounded-xl"
            onClick={() => {
              void navigator.clipboard.writeText(previewBody);
              onCopy(previewBody, variant.id);
              toast.success("Prompt copied");
            }}
          >
            <Copy className="mr-1.5 size-4" />
            Copy Prompt
          </Button>
          <Button
            type="button"
            variant="outline"
            className="rounded-xl"
            onClick={onFavorite}
          >
            <Star
              className={cn(
                "mr-1.5 size-4",
                favorite && "fill-current text-amber-500",
              )}
            />
            {favorite ? "Favorited" : "Favorite"}
          </Button>
          <Button
            type="button"
            className="rounded-xl"
            onClick={() => onUseInStudio(variant.id, values)}
          >
            <WandSparkles className="mr-1.5 size-4" />
            Use in Prompt Studio
          </Button>
          <Button
            type="button"
            variant="outline"
            className="rounded-xl"
            onClick={() => onAnalyze(previewBody, variant.id)}
          >
            <ScanSearch className="mr-1.5 size-4" />
            Analyze with Gemini + Groq
          </Button>
        </footer>
      </div>
    </div>
  );
}
