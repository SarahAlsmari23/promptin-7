"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FolderOpen, Search, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { routes } from "@/config/routes";
import { useAnalyzerHandoffStore } from "@/features/prompt-analyzer/lib/handoff-store";
import { FavoriteStarButton } from "@/features/prompt-versions/components/favorite-star-button";
import { usePromptLibrary } from "@/features/prompt-versions/hooks/use-prompt-library";

export function MyPromptsPage() {
  const router = useRouter();
  const setHandoffPrompt = useAnalyzerHandoffStore(
    (state) => state.setHandoffPrompt,
  );
  const { items, loading, error, filters, setFilters, categories, refresh } =
    usePromptLibrary();
  // Purely visual: lets the small star badge next to the title reflect a
  // toggle immediately, without re-running My Prompts' own data fetch.
  const [favoriteOverrides, setFavoriteOverrides] = useState<
    Record<string, boolean>
  >({});

  return (
    <div className="mx-auto w-full max-w-6xl space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.14em] text-[#0A66C2] uppercase">
            My Prompts
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-[#0a1a2f]">
            Your prompt library
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#5a6b81]">
            Your saved prompts are synced to your account. Open any prompt in
            the Analyzer to continue optimizing.
          </p>
        </div>
        <Button asChild className="rounded-xl">
          <Link href={routes.analyzer}>Open Analyzer</Link>
        </Button>
      </header>

      <section className="rounded-[1.25rem] border border-[#0a1a2f]/8 bg-white p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-4">
          <div className="md:col-span-2">
            <Label htmlFor="prompt-search" className="text-xs">
              Search
            </Label>
            <div className="relative mt-1.5">
              <Search className="text-muted-foreground absolute top-2.5 left-2.5 size-4" />
              <Input
                id="prompt-search"
                value={filters.search}
                onChange={(event) =>
                  setFilters({ ...filters, search: event.target.value })
                }
                placeholder="Title, category, excerpt…"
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
                setFilters({ ...filters, category: event.target.value })
              }
            >
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category === "all" ? "All categories" : category}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label className="text-xs">Sort</Label>
            <select
              className="border-input bg-background mt-1.5 h-9 w-full rounded-md border px-2 text-sm"
              value={filters.sort}
              onChange={(event) =>
                setFilters({
                  ...filters,
                  sort: event.target.value as typeof filters.sort,
                })
              }
            >
              <option value="newest">Newest</option>
              <option value="highest_score">Highest score</option>
              <option value="most_versions">Most versions</option>
            </select>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <Label className="text-xs">Min score</Label>
          <Input
            type="number"
            min={0}
            max={100}
            className="h-9 w-24"
            value={filters.minScore ?? ""}
            onChange={(event) =>
              setFilters({
                ...filters,
                minScore:
                  event.target.value === "" ? null : Number(event.target.value),
              })
            }
          />
        </div>
      </section>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-24 animate-pulse rounded-xl bg-[#e8eef6]"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
          {error}
          <Button
            type="button"
            variant="outline"
            className="ml-3"
            onClick={() => void refresh()}
          >
            Retry
          </Button>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-[1.25rem] border border-dashed border-[#0a1a2f]/12 bg-white px-6 py-14 text-center">
          <FolderOpen className="mx-auto size-8 text-[#0A66C2]/70" />
          <h2 className="mt-3 text-lg font-semibold text-[#0a1a2f]">
            No saved prompts yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm text-[#5a6b81]">
            Analyze a prompt and save versions from the Analyzer to populate
            this library.
          </p>
          <Button asChild className="mt-5 rounded-xl">
            <Link href={routes.analyzer}>Go to Analyzer</Link>
          </Button>
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => {
            const isFavorited = favoriteOverrides[item.id] ?? item.is_favorite;
            return (
              <li
                key={item.id}
                className="rounded-[1.15rem] border border-[#0a1a2f]/8 bg-white p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-base font-semibold text-[#0a1a2f]">
                      {item.title}
                      {isFavorited ? (
                        <Star className="ml-1 inline size-3.5 fill-amber-400 text-amber-400" />
                      ) : null}
                    </p>
                    <p className="mt-1 text-xs text-[#8a97a8]">
                      {item.category} · v{item.current_version ?? "—"} ·{" "}
                      {item.version_count} version
                      {item.version_count === 1 ? "" : "s"} · Updated{" "}
                      {new Date(item.updated_at).toLocaleString()}
                      {typeof item.latest_score === "number"
                        ? ` · Score ${item.latest_score}`
                        : ""}
                    </p>
                    <p className="mt-2 line-clamp-2 text-sm text-[#5a6b81]">
                      {item.excerpt}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      className="rounded-xl"
                      onClick={() => {
                        if (!item.latest_content) return;
                        setHandoffPrompt(item.latest_content, "manual");
                        router.push(routes.analyzer);
                      }}
                    >
                      Open in Analyzer
                    </Button>
                    <FavoriteStarButton
                      promptId={item.id}
                      title={item.title}
                      category={item.category}
                      content={item.latest_content}
                      initialFavorited={isFavorited}
                      onToggled={(next) =>
                        setFavoriteOverrides((prev) => ({
                          ...prev,
                          [item.id]: next,
                        }))
                      }
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
