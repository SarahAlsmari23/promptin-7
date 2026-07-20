import { libraryPrefsSchema } from "@/features/prompt-library/schemas/library-schemas";
import {
  LIBRARY_PREFS_STORE,
  idbRequest,
  idbTransactionDone,
  openPromptLibraryDb,
} from "@/features/prompt-library/repository/indexeddb";
import type {
  LibraryPrefs,
  LibraryRecentAction,
  LibraryRecentEntry,
} from "@/features/prompt-library/types";

const PREFS_ID = "default";
const MAX_RECENT = 24;

export const DEFAULT_LIBRARY_PREFS: LibraryPrefs = {
  favorites: [],
  recent: [],
};

type PrefsRow = LibraryPrefs & { id: string };

function sanitizePrefs(raw: unknown): LibraryPrefs {
  const parsed = libraryPrefsSchema.safeParse(raw);
  return parsed.success ? parsed.data : DEFAULT_LIBRARY_PREFS;
}

class PromptLibraryPrefsRepository {
  async getPrefs(): Promise<LibraryPrefs> {
    const db = await openPromptLibraryDb();
    const tx = db.transaction(LIBRARY_PREFS_STORE, "readonly");
    const raw = await idbRequest(
      tx.objectStore(LIBRARY_PREFS_STORE).get(PREFS_ID),
    );
    await idbTransactionDone(tx);
    if (!raw) return DEFAULT_LIBRARY_PREFS;
    const row = raw as PrefsRow;
    return sanitizePrefs({
      favorites: row.favorites,
      recent: row.recent,
    });
  }

  async savePrefs(prefs: LibraryPrefs): Promise<LibraryPrefs> {
    const next = sanitizePrefs(prefs);
    const db = await openPromptLibraryDb();
    const tx = db.transaction(LIBRARY_PREFS_STORE, "readwrite");
    tx.objectStore(LIBRARY_PREFS_STORE).put({ id: PREFS_ID, ...next });
    await idbTransactionDone(tx);
    return next;
  }

  async toggleFavorite(templateId: string): Promise<LibraryPrefs> {
    const prefs = await this.getPrefs();
    const exists = prefs.favorites.includes(templateId);
    const favorites = exists
      ? prefs.favorites.filter((id) => id !== templateId)
      : [...prefs.favorites, templateId];
    return this.savePrefs({ ...prefs, favorites });
  }

  async trackRecent(input: {
    templateId: string;
    variantId?: string | null;
    action: LibraryRecentAction;
  }): Promise<LibraryPrefs> {
    const prefs = await this.getPrefs();
    const entry: LibraryRecentEntry = {
      templateId: input.templateId,
      variantId: input.variantId ?? null,
      action: input.action,
      at: new Date().toISOString(),
    };
    const recent = [
      entry,
      ...prefs.recent.filter(
        (item) =>
          !(
            item.templateId === entry.templateId && item.action === entry.action
          ),
      ),
    ].slice(0, MAX_RECENT);
    return this.savePrefs({ ...prefs, recent });
  }
}

let repository: PromptLibraryPrefsRepository | null = null;

export function getPromptLibraryPrefsRepository() {
  if (!repository) {
    repository = new PromptLibraryPrefsRepository();
  }
  return repository;
}
