import type { StudioCategory } from "@/features/prompt-studio/types";

export const STUDIO_CATEGORIES: StudioCategory[] = [
  {
    id: "linkedin-posts",
    title: "LinkedIn Posts",
    description:
      "Celebrate milestones and share career updates that recruiters notice.",
    estimatedMinutes: 4,
  },
  {
    id: "linkedin-profile",
    title: "LinkedIn Profile",
    description:
      "Sharpen your headline, about section, experience, and skills.",
    estimatedMinutes: 5,
  },
  {
    id: "networking",
    title: "Networking",
    description:
      "Write outreach that feels human, specific, and easy to reply to.",
    estimatedMinutes: 3,
  },
  {
    id: "career",
    title: "Career",
    description: "Prepare resumes, cover letters, and interview narratives.",
    estimatedMinutes: 6,
  },
];
