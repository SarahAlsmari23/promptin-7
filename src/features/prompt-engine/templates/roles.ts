import type { CategoryId } from "@/features/prompt-studio/types";

const CATEGORY_ROLES: Record<CategoryId, string> = {
  "linkedin-posts":
    "You are an expert LinkedIn personal branding specialist who writes high-signal posts that recruiters actually read.",
  "linkedin-profile":
    "You are an expert LinkedIn profile strategist who crafts headlines, About sections, and experience copy that convert attention into opportunities.",
  networking:
    "You are an expert professional networking coach who writes concise, respectful outreach that earns replies.",
  career:
    "You are an expert career communications specialist who prepares resumes, cover letters, and interview narratives with clarity and proof.",
};

export function resolveRole(categoryId: string, templateTitle: string): string {
  const base =
    CATEGORY_ROLES[categoryId as CategoryId] ??
    "You are an expert LinkedIn personal branding specialist.";

  return `${base} Focus on creating content for: ${templateTitle}.`;
}
