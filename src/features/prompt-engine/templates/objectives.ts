export function resolveObjective(input: {
  templateTitle: string;
  templateDescription?: string;
  goal?: string;
  platform?: string;
}): string {
  const platform = input.platform ?? "LinkedIn";
  const goalHint = input.goal
    ? ` Goal key: ${input.goal.replace(/-/g, " ")}.`
    : "";

  return [
    `Create a ${platform}-ready ${input.templateTitle.toLowerCase()} prompt outcome that is clear, credible, and recruiter-friendly.`,
    input.templateDescription?.trim() || null,
    `Prioritize proof over adjectives.${goalHint}`,
  ]
    .filter(Boolean)
    .join(" ");
}
