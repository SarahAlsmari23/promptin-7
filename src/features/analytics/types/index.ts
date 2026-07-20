export type AnalyticsTimeRange = "7d" | "30d" | "90d" | "all";

export type ChartStyle = "smooth" | "crisp";

export type AnalyticsPrefs = {
  timeRange: AnalyticsTimeRange;
  chartStyle: ChartStyle;
  showInsights: boolean;
  showAchievements: boolean;
  enableWeeklySummary: boolean;
};

export type AnalyticsGoal = {
  id: string;
  kind:
    | "prompt_score"
    | "recruiter_score"
    | "prompt_count"
    | "version_count"
    | "optimization_count";
  label: string;
  target: number;
  createdAt: string;
  completedAt: string | null;
};

export type AchievementId =
  | "first-prompt"
  | "ten-optimizations"
  | "score-100"
  | "recruiter-90"
  | "prompt-master"
  | "networking-expert"
  | "linkedin-pro"
  | "consistency";

export type AchievementProgress = {
  id: AchievementId;
  title: string;
  description: string;
  unlocked: boolean;
  progress: number;
  target: number;
  unlockedAt: string | null;
};

export type InsightSeverity = "info" | "success" | "warning" | "tip";

export type AnalyticsInsight = {
  id: string;
  title: string;
  body: string;
  severity: InsightSeverity;
  category: string;
};

export type TimeSeriesPoint = {
  date: string;
  label: string;
  promptScore: number | null;
  recruiterScore: number | null;
  consensusScore: number | null;
  count: number;
};

export type RctcfDimensionStats = {
  key: "role" | "context" | "task" | "constraints" | "format";
  label: string;
  average: number;
  highest: number;
  lowest: number;
  trend: number;
  samples: number;
};

export type RecruiterDimensionStats = {
  key: string;
  label: string;
  average: number;
  trend: number;
};

export type ProviderStats = {
  id: "gemini" | "groq";
  label: string;
  averageScore: number | null;
  averageResponseMs: number | null;
  analyses: number;
  partialFailures: number;
  agreementAvg: number | null;
};

export type CategoryStats = {
  id: string;
  label: string;
  count: number;
  averageScore: number | null;
  averageRecruiter: number | null;
};

export type PromptPerformanceItem = {
  promptId: string;
  title: string;
  category: string;
  value: number;
  meta?: string;
};

export type AnalyticsOverview = {
  overallPromptScore: number | null;
  averageRecruiterScore: number | null;
  averageConsensus: number | null;
  totalPrompts: number;
  totalOptimizations: number;
  totalVersions: number;
  favoriteTemplates: number;
  libraryUsage: number;
  categoriesUsed: number;
  averageImprovementPct: number | null;
  averageGenerationTimeMs: number | null;
  successRate: number | null;
};

export type AnalyticsDashboardData = {
  range: AnalyticsTimeRange;
  generatedAt: string;
  empty: boolean;
  overview: AnalyticsOverview;
  scoreHistory: TimeSeriesPoint[];
  rctcf: {
    dimensions: RctcfDimensionStats[];
    mostImproved: string | null;
    weakest: string | null;
  };
  recruiter: {
    average: number | null;
    dimensions: RecruiterDimensionStats[];
    history: TimeSeriesPoint[];
  };
  providers: ProviderStats[];
  consensus: {
    average: number | null;
    agreementPct: number | null;
    highestAgreement: number | null;
    lowestAgreement: number | null;
    providerDifference: number | null;
  };
  categories: CategoryStats[];
  performance: {
    bestPrompt: PromptPerformanceItem | null;
    mostImproved: PromptPerformanceItem | null;
    mostOptimized: PromptPerformanceItem | null;
    mostEdited: PromptPerformanceItem | null;
    mostAnalyzed: PromptPerformanceItem | null;
    highestRecruiter: PromptPerformanceItem | null;
    highestConsensus: PromptPerformanceItem | null;
  };
  optimization: {
    averageImprovement: number | null;
    biggestImprovement: number | null;
    successRate: number | null;
    averageVersionsBeforeFinal: number | null;
  };
  versions: {
    created: number;
    averagePerPrompt: number | null;
    restores: number;
    manualEdits: number;
    aiOptimizations: number;
  };
  insights: AnalyticsInsight[];
  achievements: AchievementProgress[];
  goals: Array<AnalyticsGoal & { current: number; progressPct: number }>;
  weeklyImprovementPct: number | null;
  latestInsight: AnalyticsInsight | null;
  topAchievement: AchievementProgress | null;
  activeGoal: (AnalyticsGoal & { current: number; progressPct: number }) | null;
};
