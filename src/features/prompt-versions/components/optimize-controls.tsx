"use client";

import type { ReactNode } from "react";
import { Loader2, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import type { ImprovementSuggestion } from "@/features/prompt-analyzer/types";
import type { OptimizePrefs } from "@/features/prompt-versions/types";
import { cn } from "@/lib/cn";

export type OptimizeControlsProps = {
  prefs: OptimizePrefs;
  onPrefsChange: (prefs: OptimizePrefs) => void;
  suggestions: ImprovementSuggestion[];
  selectedIds: Set<string>;
  onToggleSuggestion: (id: string) => void;
  onOptimize: () => void;
  optimizing: boolean;
  disabled?: boolean;
  className?: string;
};

export function OptimizeControls({
  prefs,
  onPrefsChange,
  suggestions,
  selectedIds,
  onToggleSuggestion,
  onOptimize,
  optimizing,
  disabled,
  className,
}: OptimizeControlsProps) {
  return (
    <section
      className={cn(
        "border-border bg-card/40 space-y-4 rounded-xl border p-4",
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold">Optimize Prompt</h3>
          <p className="text-muted-foreground mt-1 text-xs">
            Apply Gemini + Groq feedback with RCTCF-safe placeholders.
          </p>
        </div>
        <Button
          type="button"
          onClick={onOptimize}
          disabled={disabled || optimizing}
        >
          {optimizing ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Sparkles className="size-4" />
          )}
          {optimizing ? "Optimizing…" : "Optimize Prompt"}
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="Suggestions">
          <select
            className="border-input bg-background h-9 w-full rounded-md border px-2 text-sm"
            value={prefs.suggestionMode}
            onChange={(event) =>
              onPrefsChange({
                ...prefs,
                suggestionMode: event.target
                  .value as OptimizePrefs["suggestionMode"],
              })
            }
          >
            <option value="all">Apply all suggestions</option>
            <option value="critical">Critical suggestions only</option>
            <option value="selected">Select individual suggestions</option>
          </select>
        </Field>
        <Field label="Language">
          <select
            className="border-input bg-background h-9 w-full rounded-md border px-2 text-sm"
            value={prefs.language}
            onChange={(event) =>
              onPrefsChange({
                ...prefs,
                language: event.target.value as OptimizePrefs["language"],
              })
            }
          >
            <option value="preserve">Preserve original language</option>
            <option value="en">English</option>
            <option value="ar">Arabic</option>
          </select>
        </Field>
        <Field label="Tone">
          <select
            className="border-input bg-background h-9 w-full rounded-md border px-2 text-sm"
            value={prefs.tone}
            onChange={(event) =>
              onPrefsChange({
                ...prefs,
                tone: event.target.value as OptimizePrefs["tone"],
              })
            }
          >
            <option value="preserve">Preserve tone</option>
            <option value="professional">Professional</option>
            <option value="confident">Confident</option>
            <option value="warm">Warm</option>
            <option value="concise">Concise</option>
          </select>
        </Field>
        <Field label="Desired length">
          <select
            className="border-input bg-background h-9 w-full rounded-md border px-2 text-sm"
            value={prefs.desiredLength}
            onChange={(event) =>
              onPrefsChange({
                ...prefs,
                desiredLength: event.target
                  .value as OptimizePrefs["desiredLength"],
              })
            }
          >
            <option value="preserve">Preserve length</option>
            <option value="shorter">Shorter</option>
            <option value="longer">Longer</option>
          </select>
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox
            checked={prefs.includeEmojis}
            onChange={(event) =>
              onPrefsChange({
                ...prefs,
                includeEmojis: event.currentTarget.checked,
              })
            }
          />
          Include emojis
        </label>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox
            checked={prefs.includePlaceholders}
            onChange={(event) =>
              onPrefsChange({
                ...prefs,
                includePlaceholders: event.currentTarget.checked,
              })
            }
          />
          Include editable placeholders
        </label>
      </div>

      {prefs.suggestionMode === "selected" ? (
        <div className="space-y-2">
          <p className="text-muted-foreground text-xs font-medium tracking-wide uppercase">
            Selected suggestions
          </p>
          <ul className="space-y-2">
            {suggestions.map((suggestion) => (
              <li key={suggestion.id}>
                <label className="flex items-start gap-2 text-sm">
                  <Checkbox
                    checked={selectedIds.has(suggestion.id)}
                    onChange={() => onToggleSuggestion(suggestion.id)}
                    className="mt-0.5"
                  />
                  <span>
                    <span className="font-medium">{suggestion.title}</span>
                    <span className="text-muted-foreground block text-xs">
                      {suggestion.explanation}
                    </span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs">{label}</Label>
      {children}
    </div>
  );
}
