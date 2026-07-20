const CATEGORY_MAP: Array<{ id: string; label: string; match: RegExp }> = [
  {
    id: "linkedin-posts",
    label: "LinkedIn Posts",
    match:
      /linkedin[- ]?posts?|graduation|promotion|achievement|internship|new[- ]?job|open[- ]?to[- ]?work|portfolio|project|hackathon|conference|event|bootcamp|certif|license|course|training|team/i,
  },
  {
    id: "linkedin-profile",
    label: "LinkedIn Profile",
    match: /linkedin[- ]?profile|headline|about|experience|skills/i,
  },
  {
    id: "networking",
    label: "Networking",
    match:
      /network|connection|referral|follow[- ]?up|thank|comment|recruiter|outreach|job[- ]?request|internship[- ]?request/i,
  },
  {
    id: "images",
    label: "Images",
    match: /image|banner|article[- ]?image|post[- ]?image/i,
  },
  {
    id: "career",
    label: "Career",
    match: /career|resume|cover|interview/i,
  },
];

export function normalizeCategory(raw?: string | null): {
  id: string;
  label: string;
} {
  const value = (raw ?? "general").trim() || "general";
  for (const item of CATEGORY_MAP) {
    if (item.match.test(value) || item.id === value.toLowerCase()) {
      return { id: item.id, label: item.label };
    }
  }
  return { id: "other", label: "Other" };
}

export const TRACKED_CATEGORIES = CATEGORY_MAP.map(({ id, label }) => ({
  id,
  label,
}));
