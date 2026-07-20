import {
  sanitizePromptRecord,
  sanitizeVersion,
} from "@/features/prompt-versions/schemas/version-schemas";
import type {
  CreateVersionInput,
  PromptLibraryItem,
  PromptRecord,
  PromptVersion,
  UpdateVersionInput,
  VersionCompareResult,
} from "@/features/prompt-versions/types";
import {
  createId,
  excerptFromContent,
  titleFromContent,
} from "@/features/prompt-versions/utils/ids";
import {
  idbRequest,
  idbTransactionDone,
  openPromptVersionsDb,
  PROMPTS_STORE,
  VERSIONS_STORE,
} from "@/features/prompt-versions/storage/indexeddb";

export interface PromptVersionsRepository {
  createPrompt(input: {
    title?: string;
    category?: string;
    content: string;
  }): Promise<PromptRecord>;
  createVersion(input: CreateVersionInput): Promise<PromptVersion>;
  listPrompts(): Promise<PromptLibraryItem[]>;
  listVersions(promptId: string): Promise<PromptVersion[]>;
  getVersion(id: string): Promise<PromptVersion | null>;
  updateVersion(id: string, patch: UpdateVersionInput): Promise<PromptVersion>;
  deleteVersion(id: string): Promise<void>;
  deletePrompt(promptId: string): Promise<void>;
  restoreVersion(id: string): Promise<PromptVersion>;
  compareVersions(
    leftId: string,
    rightId: string,
  ): Promise<VersionCompareResult>;
  toggleFavorite(versionId: string): Promise<PromptVersion>;
  togglePromptFavorite(promptId: string): Promise<PromptRecord>;
}

function nowIso() {
  return new Date().toISOString();
}

class IndexedDbPromptVersionsRepository implements PromptVersionsRepository {
  private async db() {
    return openPromptVersionsDb();
  }

  async createPrompt(input: {
    title?: string;
    category?: string;
    content: string;
  }): Promise<PromptRecord> {
    const timestamp = nowIso();
    const record: PromptRecord = {
      id: createId("prompt"),
      title: input.title?.trim() || titleFromContent(input.content),
      category: input.category?.trim() || "General",
      current_version_id: null,
      created_at: timestamp,
      updated_at: timestamp,
      is_favorite: false,
    };

    const db = await this.db();
    const tx = db.transaction(PROMPTS_STORE, "readwrite");
    tx.objectStore(PROMPTS_STORE).put(record);
    await idbTransactionDone(tx);
    return record;
  }

  async createVersion(input: CreateVersionInput): Promise<PromptVersion> {
    const content = input.content.trim();
    if (!content) {
      throw new Error("Prompt content cannot be empty.");
    }

    let promptId = input.promptId;
    if (!promptId) {
      const prompt = await this.createPrompt({
        title: input.title,
        category: input.category,
        content,
      });
      promptId = prompt.id;
    }

    const existing = await this.listVersions(promptId);
    const versionNumber =
      existing.reduce((max, item) => Math.max(max, item.version_number), 0) + 1;
    const timestamp = nowIso();

    const version: PromptVersion = {
      id: createId("ver"),
      prompt_id: promptId,
      version_number: versionNumber,
      title:
        input.title?.trim() ||
        `Version ${versionNumber}${input.source === "ai_optimized" ? " · Optimized" : ""}`,
      content,
      source: input.source,
      created_at: timestamp,
      updated_at: timestamp,
      parent_version_id: input.parentVersionId ?? null,
      prompt_score: input.promptScore ?? null,
      gemini_score: input.geminiScore ?? null,
      groq_score: input.groqScore ?? null,
      consensus_score: input.consensusScore ?? null,
      recruiter_score: input.recruiterScore ?? null,
      rctcf_breakdown: input.rctcfBreakdown ?? [],
      change_summary: input.changeSummary ?? [],
      applied_suggestions: input.appliedSuggestions ?? [],
      is_favorite: false,
      category: input.category,
    };

    const safe = sanitizeVersion(version);
    if (!safe) {
      throw new Error("Version payload failed validation.");
    }

    const db = await this.db();
    const tx = db.transaction([PROMPTS_STORE, VERSIONS_STORE], "readwrite");
    tx.objectStore(VERSIONS_STORE).put(safe);

    const promptStore = tx.objectStore(PROMPTS_STORE);
    const prompt = (await idbRequest(promptStore.get(promptId))) as
      PromptRecord | undefined;
    if (prompt) {
      const nextPrompt: PromptRecord = {
        ...prompt,
        title: input.title?.trim() || prompt.title,
        category: input.category?.trim() || prompt.category,
        current_version_id: safe.id,
        updated_at: timestamp,
      };
      promptStore.put(nextPrompt);
    }

    await idbTransactionDone(tx);
    return safe;
  }

  async listPrompts(): Promise<PromptLibraryItem[]> {
    const db = await this.db();
    const tx = db.transaction([PROMPTS_STORE, VERSIONS_STORE], "readonly");
    const promptsRaw = (await idbRequest(
      tx.objectStore(PROMPTS_STORE).getAll(),
    )) as unknown[];
    const versionsRaw = (await idbRequest(
      tx.objectStore(VERSIONS_STORE).getAll(),
    )) as unknown[];

    const prompts = promptsRaw
      .map(sanitizePromptRecord)
      .filter((item): item is PromptRecord => Boolean(item));
    const versions = versionsRaw
      .map(sanitizeVersion)
      .filter((item): item is PromptVersion => Boolean(item));

    return prompts
      .map((prompt) => {
        const promptVersions = versions
          .filter((version) => version.prompt_id === prompt.id)
          .sort((a, b) => b.version_number - a.version_number);
        const current =
          promptVersions.find(
            (item) => item.id === prompt.current_version_id,
          ) ??
          promptVersions[0] ??
          null;
        return {
          ...prompt,
          version_count: promptVersions.length,
          current_version: current?.version_number ?? null,
          latest_score:
            current?.consensus_score ??
            current?.prompt_score ??
            current?.gemini_score ??
            current?.groq_score ??
            null,
          excerpt: current ? excerptFromContent(current.content) : "",
          latest_content: current?.content ?? "",
          origin: "local" as const,
        } satisfies PromptLibraryItem;
      })
      .sort(
        (a, b) =>
          new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
      );
  }

  async listVersions(promptId: string): Promise<PromptVersion[]> {
    const db = await this.db();
    const tx = db.transaction(VERSIONS_STORE, "readonly");
    const index = tx.objectStore(VERSIONS_STORE).index("prompt_id");
    const raw = (await idbRequest(index.getAll(promptId))) as unknown[];
    return raw
      .map(sanitizeVersion)
      .filter((item): item is PromptVersion => Boolean(item))
      .sort((a, b) => b.version_number - a.version_number);
  }

  async getVersion(id: string): Promise<PromptVersion | null> {
    const db = await this.db();
    const tx = db.transaction(VERSIONS_STORE, "readonly");
    const raw = await idbRequest(tx.objectStore(VERSIONS_STORE).get(id));
    return sanitizeVersion(raw);
  }

  async updateVersion(
    id: string,
    patch: UpdateVersionInput,
  ): Promise<PromptVersion> {
    const current = await this.getVersion(id);
    if (!current) throw new Error("Version not found.");

    const next = sanitizeVersion({
      ...current,
      ...patch,
      content: patch.content?.trim() ?? current.content,
      title: patch.title?.trim() ?? current.title,
      updated_at: nowIso(),
    });
    if (!next) throw new Error("Updated version failed validation.");

    const db = await this.db();
    const tx = db.transaction([PROMPTS_STORE, VERSIONS_STORE], "readwrite");
    tx.objectStore(VERSIONS_STORE).put(next);
    const prompt = (await idbRequest(
      tx.objectStore(PROMPTS_STORE).get(next.prompt_id),
    )) as PromptRecord | undefined;
    if (prompt) {
      tx.objectStore(PROMPTS_STORE).put({
        ...prompt,
        title: patch.title?.trim() || prompt.title,
        updated_at: next.updated_at,
        current_version_id: prompt.current_version_id ?? next.id,
      });
    }
    await idbTransactionDone(tx);
    return next;
  }

  async deleteVersion(id: string): Promise<void> {
    const version = await this.getVersion(id);
    if (!version) return;

    const siblings = await this.listVersions(version.prompt_id);
    const db = await this.db();
    const tx = db.transaction([PROMPTS_STORE, VERSIONS_STORE], "readwrite");
    tx.objectStore(VERSIONS_STORE).delete(id);

    const remaining = siblings.filter((item) => item.id !== id);
    const promptStore = tx.objectStore(PROMPTS_STORE);
    if (remaining.length === 0) {
      promptStore.delete(version.prompt_id);
    } else {
      const prompt = (await idbRequest(promptStore.get(version.prompt_id))) as
        PromptRecord | undefined;
      if (prompt) {
        const nextCurrent = remaining[0];
        promptStore.put({
          ...prompt,
          current_version_id: nextCurrent.id,
          updated_at: nowIso(),
        });
      }
    }
    await idbTransactionDone(tx);
  }

  async deletePrompt(promptId: string): Promise<void> {
    const versions = await this.listVersions(promptId);
    const db = await this.db();
    const tx = db.transaction([PROMPTS_STORE, VERSIONS_STORE], "readwrite");
    for (const version of versions) {
      tx.objectStore(VERSIONS_STORE).delete(version.id);
    }
    tx.objectStore(PROMPTS_STORE).delete(promptId);
    await idbTransactionDone(tx);
  }

  async restoreVersion(id: string): Promise<PromptVersion> {
    const source = await this.getVersion(id);
    if (!source) throw new Error("Version not found.");
    return this.createVersion({
      promptId: source.prompt_id,
      title: `${source.title} (restored)`,
      content: source.content,
      source: "restored",
      parentVersionId: source.id,
      category: source.category,
      promptScore: source.prompt_score,
      geminiScore: source.gemini_score,
      groqScore: source.groq_score,
      consensusScore: source.consensus_score,
      recruiterScore: source.recruiter_score,
      rctcfBreakdown: source.rctcf_breakdown,
      changeSummary: [`Restored from v${source.version_number}`],
      appliedSuggestions: source.applied_suggestions,
    });
  }

  async compareVersions(
    leftId: string,
    rightId: string,
  ): Promise<VersionCompareResult> {
    const left = await this.getVersion(leftId);
    const right = await this.getVersion(rightId);
    if (!left || !right)
      throw new Error("One or both versions were not found.");
    const leftScore = left.consensus_score ?? left.prompt_score;
    const rightScore = right.consensus_score ?? right.prompt_score;
    return {
      left,
      right,
      scoreDelta:
        typeof leftScore === "number" && typeof rightScore === "number"
          ? rightScore - leftScore
          : null,
    };
  }

  async toggleFavorite(versionId: string): Promise<PromptVersion> {
    const version = await this.getVersion(versionId);
    if (!version) throw new Error("Version not found.");
    return this.updateVersion(versionId, {
      is_favorite: !version.is_favorite,
    });
  }

  async togglePromptFavorite(promptId: string): Promise<PromptRecord> {
    const db = await this.db();
    const tx = db.transaction(PROMPTS_STORE, "readwrite");
    const store = tx.objectStore(PROMPTS_STORE);
    const prompt = sanitizePromptRecord(await idbRequest(store.get(promptId)));
    if (!prompt) throw new Error("Prompt not found.");
    const next = {
      ...prompt,
      is_favorite: !prompt.is_favorite,
      updated_at: nowIso(),
    };
    store.put(next);
    await idbTransactionDone(tx);
    return next;
  }
}

let repositorySingleton: PromptVersionsRepository | null = null;

export function getPromptVersionsRepository(): PromptVersionsRepository {
  if (!repositorySingleton) {
    repositorySingleton = new IndexedDbPromptVersionsRepository();
  }
  return repositorySingleton;
}

/** Test/helper seam for swapping persistence later (e.g. Supabase). */
export function setPromptVersionsRepository(
  repository: PromptVersionsRepository | null,
) {
  repositorySingleton = repository;
}
