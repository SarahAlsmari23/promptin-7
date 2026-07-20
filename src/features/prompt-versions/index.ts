export type {
  CreateVersionInput,
  OptimizePrefs,
  PromptLibraryItem,
  PromptRecord,
  PromptVersion,
  PromptVersionSource,
  RctcfBreakdownItem,
  UpdateVersionInput,
  VersionCompareResult,
} from "@/features/prompt-versions/types";

export {
  getPromptVersionsRepository,
  setPromptVersionsRepository,
} from "@/features/prompt-versions/storage/repository";
export type { PromptVersionsRepository } from "@/features/prompt-versions/storage/repository";

export {
  DEFAULT_OPTIMIZE_PREFS,
  loadOptimizePrefs,
  saveOptimizePrefs,
} from "@/features/prompt-versions/storage/prefs";

export { usePromptVersions } from "@/features/prompt-versions/hooks/use-prompt-versions";
export { usePromptLibrary } from "@/features/prompt-versions/hooks/use-prompt-library";

export { OptimizeControls } from "@/features/prompt-versions/components/optimize-controls";
export { BeforeAfterCompare } from "@/features/prompt-versions/components/before-after-compare";
export { VersionHistoryPanel } from "@/features/prompt-versions/components/version-history-panel";
export { ConfirmDeleteDialog } from "@/features/prompt-versions/components/confirm-delete-dialog";
export { MyPromptsPage } from "@/features/prompt-versions/components/my-prompts-page";

export {
  buildAccessibleDiff,
  scoreDelta,
} from "@/features/prompt-versions/utils/text-diff";
export {
  createId,
  excerptFromContent,
  sanitizeFilename,
  titleFromContent,
} from "@/features/prompt-versions/utils/ids";
