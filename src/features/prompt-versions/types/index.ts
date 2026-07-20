export type PromptVersionSource =
  "original" | "manual_edit" | "ai_optimized" | "restored";

export type RctcfBreakdownItem = {
  key: "role" | "context" | "task" | "constraints" | "format";
  label: string;
  score: number;
  max: 20;
};

export type PromptVersion = {
  id: string;
  prompt_id: string;
  version_number: number;
  title: string;
  content: string;
  source: PromptVersionSource;
  created_at: string;
  updated_at: string;
  parent_version_id: string | null;
  prompt_score: number | null;
  gemini_score: number | null;
  groq_score: number | null;
  consensus_score: number | null;
  recruiter_score: number | null;
  rctcf_breakdown: RctcfBreakdownItem[];
  change_summary: string[];
  applied_suggestions: string[];
  is_favorite: boolean;
  category?: string;
};

export type PromptRecord = {
  id: string;
  title: string;
  category: string;
  current_version_id: string | null;
  created_at: string;
  updated_at: string;
  is_favorite: boolean;
};

export type PromptLibraryItem = PromptRecord & {
  version_count: number;
  current_version: number | null;
  latest_score: number | null;
  excerpt: string;
  latest_content: string;
  /** Which backend this item lives in — determines how actions (like
   * favoriting) are persisted. Defaults to "local" when absent. */
  origin?: "supabase" | "local";
};

export type CreateVersionInput = {
  promptId?: string;
  title?: string;
  content: string;
  source: PromptVersionSource;
  parentVersionId?: string | null;
  category?: string;
  promptScore?: number | null;
  geminiScore?: number | null;
  groqScore?: number | null;
  consensusScore?: number | null;
  recruiterScore?: number | null;
  rctcfBreakdown?: RctcfBreakdownItem[];
  changeSummary?: string[];
  appliedSuggestions?: string[];
};

export type UpdateVersionInput = {
  title?: string;
  content?: string;
  is_favorite?: boolean;
  prompt_score?: number | null;
  gemini_score?: number | null;
  groq_score?: number | null;
  consensus_score?: number | null;
  recruiter_score?: number | null;
  rctcf_breakdown?: RctcfBreakdownItem[];
  change_summary?: string[];
  applied_suggestions?: string[];
};

export type VersionCompareResult = {
  left: PromptVersion;
  right: PromptVersion;
  scoreDelta: number | null;
};

export type OptimizePrefs = {
  language: "preserve" | "en" | "ar";
  tone: "preserve" | "professional" | "confident" | "warm" | "concise";
  desiredLength: "preserve" | "shorter" | "longer";
  includeEmojis: boolean;
  includePlaceholders: boolean;
  suggestionMode: "all" | "critical" | "selected";
};
