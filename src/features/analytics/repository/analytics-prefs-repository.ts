import {
  ANALYTICS_STORE,
  idbRequest,
  idbTransactionDone,
  openAnalyticsDb,
} from "@/features/analytics/repository/indexeddb";
import type {
  AchievementId,
  AnalyticsGoal,
  AnalyticsPrefs,
} from "@/features/analytics/types";

export const DEFAULT_ANALYTICS_PREFS: AnalyticsPrefs = {
  timeRange: "30d",
  chartStyle: "smooth",
  showInsights: true,
  showAchievements: true,
  enableWeeklySummary: true,
};

type AnalyticsStateRow = {
  id: "default";
  prefs: AnalyticsPrefs;
  goals: AnalyticsGoal[];
  unlockedAchievements: Partial<Record<AchievementId, string>>;
};

const DEFAULT_STATE: AnalyticsStateRow = {
  id: "default",
  prefs: DEFAULT_ANALYTICS_PREFS,
  goals: [
    {
      id: "goal-prompt-score-95",
      kind: "prompt_score",
      label: "Reach Prompt Score 95",
      target: 95,
      createdAt: new Date(0).toISOString(),
      completedAt: null,
    },
    {
      id: "goal-write-20",
      kind: "prompt_count",
      label: "Write 20 Prompts",
      target: 20,
      createdAt: new Date(0).toISOString(),
      completedAt: null,
    },
  ],
  unlockedAchievements: {},
};

function sanitizePrefs(raw: unknown): AnalyticsPrefs {
  if (!raw || typeof raw !== "object") return DEFAULT_ANALYTICS_PREFS;
  const value = raw as Partial<AnalyticsPrefs>;
  return {
    timeRange:
      value.timeRange === "7d" ||
      value.timeRange === "30d" ||
      value.timeRange === "90d" ||
      value.timeRange === "all"
        ? value.timeRange
        : DEFAULT_ANALYTICS_PREFS.timeRange,
    chartStyle: value.chartStyle === "crisp" ? "crisp" : "smooth",
    showInsights: value.showInsights !== false,
    showAchievements: value.showAchievements !== false,
    enableWeeklySummary: value.enableWeeklySummary !== false,
  };
}

class AnalyticsPrefsRepository {
  private async read(): Promise<AnalyticsStateRow> {
    const db = await openAnalyticsDb();
    const tx = db.transaction(ANALYTICS_STORE, "readonly");
    const raw = await idbRequest(
      tx.objectStore(ANALYTICS_STORE).get("default"),
    );
    await idbTransactionDone(tx);
    if (!raw) return DEFAULT_STATE;
    const row = raw as AnalyticsStateRow;
    return {
      id: "default",
      prefs: sanitizePrefs(row.prefs),
      goals: Array.isArray(row.goals) ? row.goals : DEFAULT_STATE.goals,
      unlockedAchievements: row.unlockedAchievements ?? {},
    };
  }

  private async write(state: AnalyticsStateRow) {
    const db = await openAnalyticsDb();
    const tx = db.transaction(ANALYTICS_STORE, "readwrite");
    tx.objectStore(ANALYTICS_STORE).put(state);
    await idbTransactionDone(tx);
    return state;
  }

  async getState() {
    return this.read();
  }

  async getPrefs() {
    return (await this.read()).prefs;
  }

  async savePrefs(prefs: AnalyticsPrefs) {
    const state = await this.read();
    return this.write({ ...state, prefs: sanitizePrefs(prefs) });
  }

  async listGoals() {
    return (await this.read()).goals;
  }

  async upsertGoal(goal: AnalyticsGoal) {
    const state = await this.read();
    const goals = [...state.goals.filter((item) => item.id !== goal.id), goal];
    return this.write({ ...state, goals });
  }

  async removeGoal(id: string) {
    const state = await this.read();
    return this.write({
      ...state,
      goals: state.goals.filter((item) => item.id !== id),
    });
  }

  async markAchievement(id: AchievementId, at = new Date().toISOString()) {
    const state = await this.read();
    if (state.unlockedAchievements[id]) return state;
    return this.write({
      ...state,
      unlockedAchievements: {
        ...state.unlockedAchievements,
        [id]: at,
      },
    });
  }
}

let repository: AnalyticsPrefsRepository | null = null;

export function getAnalyticsPrefsRepository() {
  if (!repository) repository = new AnalyticsPrefsRepository();
  return repository;
}
