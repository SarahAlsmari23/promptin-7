import type { AchievementId } from "@/features/analytics/types";

export type AchievementDefinition = {
  id: AchievementId;
  title: string;
  description: string;
  target: number;
};

export const ACHIEVEMENT_DEFINITIONS: AchievementDefinition[] = [
  {
    id: "first-prompt",
    title: "First Prompt",
    description: "Save your first prompt version.",
    target: 1,
  },
  {
    id: "ten-optimizations",
    title: "10 Optimizations",
    description: "Run AI optimization ten times.",
    target: 10,
  },
  {
    id: "score-100",
    title: "Perfect Prompt",
    description: "Reach a Prompt Score of 100.",
    target: 100,
  },
  {
    id: "recruiter-90",
    title: "Recruiter Ready",
    description: "Earn a Recruiter Score above 90.",
    target: 90,
  },
  {
    id: "prompt-master",
    title: "Prompt Master",
    description: "Create 25 prompt versions.",
    target: 25,
  },
  {
    id: "networking-expert",
    title: "Networking Expert",
    description: "Build 5 networking prompts.",
    target: 5,
  },
  {
    id: "linkedin-pro",
    title: "LinkedIn Pro",
    description: "Create 8 LinkedIn post or profile prompts.",
    target: 8,
  },
  {
    id: "consistency",
    title: "Consistency",
    description: "Stay active across 5 different days.",
    target: 5,
  },
];
