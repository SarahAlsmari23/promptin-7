import { createAppStore } from "@/store/create-store";

type SavedPromptsEventsState = {
  /** Bumped every time a version is successfully saved to Supabase. */
  version: number;
  notifySaved: () => void;
};

/**
 * Any mounted view (My Prompts, Dashboard) can subscribe to `version` and
 * refetch when it changes, so a save from anywhere in the app is reflected
 * immediately without a full page reload.
 */
export const useSavedPromptsEvents = createAppStore<SavedPromptsEventsState>(
  "saved-prompts-events",
  (set) => ({
    version: 0,
    notifySaved: () => set((state) => ({ version: state.version + 1 })),
  }),
);
