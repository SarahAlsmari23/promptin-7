const DB_NAME = "promptin_prompt_versions";
const DB_VERSION = 1;

export const PROMPTS_STORE = "prompts";
export const VERSIONS_STORE = "versions";

export function openPromptVersionsDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      reject(new Error("IndexedDB is not available in this environment."));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(PROMPTS_STORE)) {
        const prompts = db.createObjectStore(PROMPTS_STORE, { keyPath: "id" });
        prompts.createIndex("updated_at", "updated_at");
        prompts.createIndex("is_favorite", "is_favorite");
      }
      if (!db.objectStoreNames.contains(VERSIONS_STORE)) {
        const versions = db.createObjectStore(VERSIONS_STORE, {
          keyPath: "id",
        });
        versions.createIndex("prompt_id", "prompt_id");
        versions.createIndex("created_at", "created_at");
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("Failed to open IndexedDB."));
  });
}

export function idbRequest<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(request.error ?? new Error("IndexedDB request failed."));
  });
}

export function idbTransactionDone(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () =>
      reject(tx.error ?? new Error("IndexedDB transaction failed."));
    tx.onabort = () =>
      reject(tx.error ?? new Error("IndexedDB transaction aborted."));
  });
}
