import { getPromptLibraryPrefsRepository } from "@/features/prompt-library/repository/library-prefs-repository";
import { getPromptVersionsRepository } from "@/features/prompt-versions/storage/repository";
import type {
  PromptLibraryItem,
  PromptVersion,
} from "@/features/prompt-versions/types";
import type { LibraryPrefs } from "@/features/prompt-library/types";

export type AnalyticsSnapshot = {
  prompts: PromptLibraryItem[];
  versions: PromptVersion[];
  libraryPrefs: LibraryPrefs;
};

export async function loadAnalyticsSnapshot(): Promise<AnalyticsSnapshot> {
  const repo = getPromptVersionsRepository();
  const prompts = await repo.listPrompts();
  const versionGroups = await Promise.all(
    prompts.map((prompt) => repo.listVersions(prompt.id)),
  );
  const versions = versionGroups.flat();
  const libraryPrefs = await getPromptLibraryPrefsRepository().getPrefs();
  return { prompts, versions, libraryPrefs };
}
