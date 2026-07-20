import { routes } from "@/config/routes";

import type {
  ActivityItem,
  ConsensusSummary,
  ContinueSession,
  DailyTip,
  DashboardKpi,
  FavoriteTemplate,
  PromptGeneration,
  PromptStatistics,
  QuickActionMeta,
  SavedPrompt,
  ScoreSummary,
} from "@/features/dashboard/lib/types";

export const mockContinueSession: ContinueSession = {
  title: "Graduation announcement — CS cohort",
  type: "Graduation Post",
  progress: 72,
  lastEdited: "12 minutes ago",
  fieldsCompleted: 6,
  fieldsTotal: 8,
  estimatedMinutes: 2,
  promptScorePreview: 94,
  href: routes.studio,
};

export const mockDashboardKpis: DashboardKpi[] = [
  {
    id: "avg-prompt",
    label: "Average Prompt Score",
    value: 94,
    trend: "+4% this week",
    trendPositive: true,
    icon: "score",
  },
  {
    id: "recruiter",
    label: "Recruiter Score",
    value: 91,
    trend: "+2% this week",
    trendPositive: true,
    icon: "recruiter",
  },
  {
    id: "generated",
    label: "Prompts Generated",
    value: 128,
    icon: "generated",
  },
  {
    id: "saved",
    label: "Saved Prompts",
    value: 37,
    icon: "saved",
  },
];

export const mockQuickActions: QuickActionMeta[] = [
  {
    id: "studio",
    label: "Prompt Studio",
    description: "Generate recruiter-ready posts",
    href: routes.studio,
    metaPrimary: "14 Templates",
    metaSecondary: "Last used: Today",
    statusLabel: "Core",
  },
  {
    id: "analyzer",
    label: "Analyze Prompt",
    description: "Score clarity, tone, and fit",
    href: routes.analyzer,
    metaPrimary: "Average score: 92",
    metaSecondary: "Last analysis: 2 days ago",
  },
  {
    id: "prompts",
    label: "My Prompts",
    description: "Browse saved generations",
    href: routes.prompts,
    metaPrimary: "37 saved",
    metaSecondary: "8 favorites",
  },
  {
    id: "library",
    label: "Prompt Library",
    description: "Browse curated templates",
    href: routes.library,
    metaPrimary: "Recruiter-tested",
    metaSecondary: "Updated weekly",
  },
];

export const mockPromptStatistics: PromptStatistics = {
  totalGenerated: 128,
  savedThisWeek: 12,
  analyzed: 64,
  avgTimeToGenerate: "18s",
  weeklyDelta: 12,
};

export const mockScoreSummary: ScoreSummary = {
  averagePromptScore: 94,
  averageRecruiterScore: 91,
  promptDelta: 4,
  recruiterDelta: 2,
};

export const mockConsensusSummary: ConsensusSummary = {
  gpt: 93,
  gemini: 91,
  consensus: 92,
  agreementRate: 87,
};

export const mockRecentGenerations: PromptGeneration[] = [
  {
    id: "gen-1",
    title: "Graduation Post",
    type: "Graduation",
    category: "Career",
    promptScore: 94,
    recruiterScore: 91,
    consensus: 93,
    createdAt: "2 minutes ago",
    status: "saved",
    content:
      "Write a LinkedIn graduation announcement for a Computer Science student highlighting key projects, internship experience, and openness to new grad opportunities.",
  },
  {
    id: "gen-2",
    title: "Recruiter Message",
    type: "Outreach",
    category: "Job search",
    promptScore: 91,
    recruiterScore: 89,
    consensus: 90,
    createdAt: "Yesterday",
    status: "ready",
    content:
      "Write a concise LinkedIn message to a recruiter expressing interest in an open frontend engineering role, referencing relevant project experience.",
  },
  {
    id: "gen-3",
    title: "LinkedIn Headline",
    type: "Profile",
    category: "Personal brand",
    promptScore: 88,
    recruiterScore: 86,
    consensus: 87,
    createdAt: "2 days ago",
    status: "saved",
    content:
      "Write a LinkedIn headline for a frontend engineer that highlights React expertise and measurable product impact.",
  },
  {
    id: "gen-4",
    title: "Project showcase · Fintech",
    type: "Portfolio",
    category: "Portfolio",
    promptScore: 87,
    recruiterScore: 84,
    consensus: 85,
    createdAt: "4 days ago",
    status: "draft",
    content:
      "Write a LinkedIn post showcasing a fintech portfolio project, covering the problem solved, tech stack used, and measurable outcome.",
  },
];

export const mockRecentActivity: ActivityItem[] = [
  {
    id: "act-1",
    label: "Graduation Post scored",
    detail: "Prompt Score reached 94",
    time: "2 minutes ago",
    tone: "blue",
    score: 94,
    href: routes.prompts,
  },
  {
    id: "act-2",
    label: "Recruiter Message ready",
    detail: "Consensus settled at 90",
    time: "Yesterday",
    tone: "green",
    score: 91,
    href: routes.prompts,
  },
  {
    id: "act-3",
    label: "Headline refined",
    detail: "Analyzer improved clarity +5",
    time: "2 days ago",
    tone: "amber",
    score: 88,
    href: routes.analyzer,
  },
  {
    id: "act-4",
    label: "Draft auto-saved",
    detail: "Graduation Post · 6 of 8 fields",
    time: "12 minutes ago",
    tone: "slate",
    href: routes.studio,
  },
  {
    id: "act-5",
    label: "Template favorited",
    detail: "Cold outreach · Recruiters",
    time: "3 days ago",
    tone: "blue",
    href: routes.studio,
  },
];

export const mockFavoriteTemplates: FavoriteTemplate[] = [
  {
    id: "tpl-1",
    name: "Graduation announcement",
    category: "Students",
    uses: 28,
    score: 94,
  },
  {
    id: "tpl-2",
    name: "Cold outreach · Recruiters",
    category: "Job search",
    uses: 41,
    score: 91,
  },
  {
    id: "tpl-3",
    name: "Project case study",
    category: "Portfolio",
    uses: 19,
    score: 89,
  },
  {
    id: "tpl-4",
    name: "Weekly learning recap",
    category: "Personal brand",
    uses: 33,
    score: 87,
  },
];

export const mockSavedPrompts: SavedPrompt[] = [
  {
    id: "saved-1",
    title: "Open to work · Frontend Engineer",
    excerpt:
      "Craft a concise LinkedIn post signaling availability for frontend roles…",
    tags: ["Job search", "Entry level"],
    updatedAt: "2d ago",
    score: 92,
  },
  {
    id: "saved-2",
    title: "Graduation Post · Computer Science",
    excerpt:
      "Celebrate graduation while highlighting projects, skills, and next steps…",
    tags: ["Graduation", "CS"],
    updatedAt: "2h ago",
    score: 94,
  },
  {
    id: "saved-3",
    title: "Thank-you note · Interview panel",
    excerpt:
      "Write a professional follow-up that reinforces fit and next steps…",
    tags: ["Interview", "Follow-up"],
    updatedAt: "5d ago",
    score: 90,
  },
];

export const mockDailyTips: DailyTip[] = [
  {
    id: "tip-1",
    title: "Lead with proof, not adjectives.",
    body: "Replace generic claims with measurable outcomes, project results, or specific achievements.",
    tag: "AI Tip of the Day",
  },
  {
    id: "tip-2",
    title: "Open with the outcome recruiters care about.",
    body: "Lead with impact in the first line, then support it with one concrete detail.",
    tag: "AI Tip of the Day",
  },
  {
    id: "tip-3",
    title: "Cut filler before you polish tone.",
    body: "Remove vague phrases first. Clarity lifts Prompt Score faster than adjective swaps.",
    tag: "AI Tip of the Day",
  },
];

export const mockDailyTip = mockDailyTips[0];
