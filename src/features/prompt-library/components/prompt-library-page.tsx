"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { toast } from "sonner";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { routes } from "@/config/routes";
import { useAnalyzerHandoffStore } from "@/features/prompt-analyzer/lib/handoff-store";
import {
  LibraryLoadingState,
  LibraryNoFavorites,
  LibraryNoResults,
  LibraryRecoveryState,
} from "@/features/prompt-library/components/library-empty-states";
import { PromptCard } from "@/features/prompt-library/components/prompt-card";
import { PromptPreviewDrawer } from "@/features/prompt-library/components/prompt-preview-drawer";
import { getLibraryTemplateById } from "@/features/prompt-library/data/catalog";
import { DEFAULT_LIBRARY_FILTERS } from "@/features/prompt-library/filters/filter-templates";
import { useLibraryCatalog } from "@/features/prompt-library/hooks/use-library-catalog";
import { useLibraryPrefs } from "@/features/prompt-library/hooks/use-library-prefs";
import {
  resolveStudioCategoryForLibrary,
  useLibraryStudioHandoffStore,
} from "@/features/prompt-library/lib/studio-handoff";
import type {
  LibraryDifficulty,
  LibraryTemplate,
  LibraryViewTab,
} from "@/features/prompt-library/types";
import { usePromptStudioStore } from "@/features/prompt-studio/lib/store";
import { cn } from "@/lib/cn";

const VIEW_TABS: Array<{ id: LibraryViewTab; label: string }> = [
  { id: "all", label: "All" },
  { id: "featured", label: "Featured" },
  { id: "recommended", label: "Recommended" },
  { id: "popular", label: "Popular" },
  { id: "recent", label: "Recently Used" },
  { id: "favorites", label: "Favorites" },
  { id: "collections", label: "Collections" },
];

export function PromptLibraryPage() {
  const router = useRouter();
  const setAnalyzerHandoff = useAnalyzerHandoffStore(
    (state) => state.setHandoffPrompt,
  );
  const setStudioHandoff = useLibraryStudioHandoffStore(
    (state) => state.setPending,
  );
  const setStudioStash = useLibraryStudioHandoffStore(
    (state) => state.setStash,
  );
  const studioState = usePromptStudioStore();

  const {
    prefs,
    loading: prefsLoading,
    error: prefsError,
    refresh,
    toggleFavorite,
    trackRecent,
    favoriteSet,
  } = useLibraryPrefs();

  const { collections, filters, setFilters, filtered, categories } =
    useLibraryCatalog({
      favorites: favoriteSet,
      recent: prefs.recent,
    });

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = selectedId
    ? (getLibraryTemplateById(selectedId) ?? null)
    : null;

  const openTemplate = async (template: LibraryTemplate) => {
    setSelectedId(template.id);
    await trackRecent({
      templateId: template.id,
      variantId: template.variants[0]?.id,
      action: "opened",
    });
  };

  const openInStudio = async (
    template: LibraryTemplate,
    variantId: string,
    values: Record<string, string>,
  ) => {
    if (studioState.templateId || Object.keys(studioState.answers).length > 0) {
      setStudioStash({
        step: studioState.step,
        categoryId: studioState.categoryId,
        templateId: studioState.templateId,
        sectionIndex: studioState.sectionIndex,
        answers: studioState.answers,
        lastSavedAt: studioState.lastSavedAt,
      });
    }

    const categoryId = resolveStudioCategoryForLibrary(template.id);
    setStudioHandoff({
      templateId: template.id,
      variantId,
      categoryId,
      studioTemplateId: `library:${template.id}:${variantId}`,
      answers: values,
      promptBody:
        template.variants.find((item) => item.id === variantId)?.body ??
        template.variants[0]?.body ??
        "",
      createdAt: new Date().toISOString(),
    });

    await trackRecent({
      templateId: template.id,
      variantId,
      action: "customized",
    });
    toast.success("Opening Prompt Studio with this template");
    router.push(routes.studio);
  };

  const analyzeTemplate = async (
    template: LibraryTemplate,
    body: string,
    variantId: string,
  ) => {
    setAnalyzerHandoff(body, "library");
    await trackRecent({
      templateId: template.id,
      variantId,
      action: "analyzed",
    });
    toast.success("Opening Analyzer with Gemini + Groq");
    router.push(routes.analyzer);
  };

  const resetFilters = () => setFilters(DEFAULT_LIBRARY_FILTERS);

  if (prefsLoading) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-5">
        <LibraryHeader />
        <LibraryLoadingState />
      </div>
    );
  }

  if (prefsError) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-5">
        <LibraryHeader />
        <LibraryRecoveryState
          message={prefsError}
          onRetry={() => void refresh()}
        />
      </div>
    );
  }

  const showNoFavorites =
    filters.view === "favorites" && filtered.length === 0 && !filters.query;
  const showNoResults = filtered.length === 0 && !showNoFavorites;

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5">
      <LibraryHeader />

      <section className="rounded-[1.25rem] border border-[#0a1a2f]/8 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap gap-2">
          {VIEW_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() =>
                setFilters({
                  ...filters,
                  view: tab.id,
                  featured: false,
                  popular: false,
                  favorites: false,
                  collectionId:
                    tab.id === "collections"
                      ? (filters.collectionId ?? collections[0]?.id ?? null)
                      : null,
                })
              }
              className={cn(
                "rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                filters.view === tab.id
                  ? "bg-[#0A66C2] text-white"
                  : "bg-[#0a1a2f]/[0.04] text-[#5a6b81] hover:text-[#0a1a2f]",
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-4 grid gap-3 md:grid-cols-4">
          <div className="md:col-span-2">
            <Label htmlFor="library-search" className="text-xs">
              Search
            </Label>
            <div className="relative mt-1.5">
              <Search className="text-muted-foreground absolute top-2.5 left-2.5 size-4" />
              <Input
                id="library-search"
                value={filters.query}
                onChange={(event) =>
                  setFilters({ ...filters, query: event.target.value })
                }
                placeholder="Title, tags, placeholders, variants…"
                className="pl-8"
              />
            </div>
          </div>
          <div>
            <Label className="text-xs">Category</Label>
            <select
              className="border-input bg-background mt-1.5 h-9 w-full rounded-md border px-2 text-sm"
              value={filters.category}
              onChange={(event) =>
                setFilters({
                  ...filters,
                  category: event.target.value as typeof filters.category,
                })
              }
            >
              <option value="all">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label className="text-xs">Difficulty</Label>
            <select
              className="border-input bg-background mt-1.5 h-9 w-full rounded-md border px-2 text-sm"
              value={filters.difficulty}
              onChange={(event) =>
                setFilters({
                  ...filters,
                  difficulty: event.target.value as LibraryDifficulty | "all",
                })
              }
            >
              <option value="all">All levels</option>
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </div>
        </div>

        {filters.view === "collections" ? (
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {collections.map((collection) => (
              <button
                key={collection.id}
                type="button"
                onClick={() =>
                  setFilters({
                    ...filters,
                    view: "collections",
                    collectionId: collection.id,
                  })
                }
                className={cn(
                  "rounded-xl border px-3 py-3 text-left transition-colors",
                  filters.collectionId === collection.id
                    ? "border-[#0A66C2] bg-[#0A66C2]/[0.06]"
                    : "border-[#0a1a2f]/8 hover:border-[#0A66C2]/40",
                )}
              >
                <p className="text-sm font-semibold text-[#0a1a2f]">
                  {collection.title}
                </p>
                <p className="mt-1 text-xs text-[#5a6b81]">
                  {collection.description}
                </p>
              </button>
            ))}
          </div>
        ) : null}

        {filters.view === "recommended" ? (
          <p className="mt-3 text-xs text-[#5a6b81]">
            Recommended for demo user Turki Albalawi (AI Graduate): graduation,
            AI projects, portfolio, headline, about, recruiter/internship
            outreach, and open to work.
          </p>
        ) : null}
      </section>

      {showNoFavorites ? (
        <LibraryNoFavorites
          onBrowse={() =>
            setFilters({ ...DEFAULT_LIBRARY_FILTERS, view: "all" })
          }
        />
      ) : showNoResults ? (
        <LibraryNoResults onReset={resetFilters} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((template) => (
            <PromptCard
              key={template.id}
              template={template}
              favorite={favoriteSet.has(template.id)}
              onOpen={() => void openTemplate(template)}
              onFavorite={() => void toggleFavorite(template.id)}
              onUse={() => void openTemplate(template)}
            />
          ))}
        </div>
      )}

      <PromptPreviewDrawer
        template={selected}
        open={Boolean(selected)}
        favorite={selected ? favoriteSet.has(selected.id) : false}
        onClose={() => setSelectedId(null)}
        onFavorite={() => {
          if (selected) void toggleFavorite(selected.id);
        }}
        onCopy={async (_body, variantId) => {
          if (!selected) return;
          await trackRecent({
            templateId: selected.id,
            variantId,
            action: "copied",
          });
        }}
        onUseInStudio={(variantId, values) => {
          if (!selected) return;
          void openInStudio(selected, variantId, values);
        }}
        onAnalyze={(body, variantId) => {
          if (!selected) return;
          void analyzeTemplate(selected, body, variantId);
        }}
      />
    </div>
  );
}

function LibraryHeader() {
  return (
    <header className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <p className="text-[11px] font-semibold tracking-[0.14em] text-[#0A66C2] uppercase">
          Prompt Library
        </p>
      </div>
    </header>
  );
}
