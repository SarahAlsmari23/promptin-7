export type QuickActionId = "studio" | "analyzer" | "prompts" | "library";

export type PromptGeneration = {
  id: string;
  title: string;
  type: string;
  category: string;
  promptScore: number;
  recruiterScore: number;
  consensus: number;
  createdAt: string;
  status: "ready" | "draft" | "saved";
  /** Full prompt text, when available — powers Copy/Analyze/Continue actions. */
  content?: string;
};

export type ActivityItem = {
  id: string;
  label: string;
  detail: string;
  time: string;
  tone: "blue" | "green" | "amber" | "slate";
  score?: number;
  href?: string;
};

export type FavoriteTemplate = {
  id: string;
  name: string;
  category: string;
  uses: number;
  score: number;
};

export type SavedPrompt = {
  id: string;
  title: string;
  excerpt: string;
  tags: string[];
  updatedAt: string;
  score: number;
};

export type ContinueSession = {
  title: string;
  type: string;
  progress: number;
  lastEdited: string;
  fieldsCompleted: number;
  fieldsTotal: number;
  estimatedMinutes: number;
  promptScorePreview: number;
  href: string;
};

export type PromptStatistics = {
  totalGenerated: number;
  savedThisWeek: number;
  analyzed: number;
  avgTimeToGenerate: string;
  weeklyDelta: number;
};

export type ScoreSummary = {
  averagePromptScore: number;
  averageRecruiterScore: number;
  promptDelta: number;
  recruiterDelta: number;
};

export type ConsensusSummary = {
  gpt: number;
  gemini: number;
  consensus: number;
  agreementRate: number;
};

export type DailyTip = {
  id: string;
  title: string;
  body: string;
  tag: string;
};

export type DashboardKpi = {
  id: string;
  label: string;
  value: string | number;
  trend?: string;
  trendPositive?: boolean;
  icon: "score" | "recruiter" | "generated" | "saved";
};

export type QuickActionMeta = {
  id: QuickActionId;
  label: string;
  description: string;
  href: string;
  metaPrimary: string;
  metaSecondary: string;
  statusLabel?: string;
};
