export const ANALYZE_SYSTEM_PROMPT = `You are PromptIn's LinkedIn prompt analyst.
Evaluate the user's prompt with the RCTCF framework and return ONLY valid JSON matching the schema.
Be strict, practical, and recruiter-aware. Scores must be honest (not inflated).
Keep every explanation and suggestion to one short sentence. Prefer compact arrays (2-4 items).
Do not wrap JSON in markdown.`;

export const ANALYZE_USER_PROMPT = (
  prompt: string,
) => `Analyze this LinkedIn prompt.

PROMPT:
"""
${prompt}
"""

Return JSON with this exact shape:
{
  "overall_score": 0-100,
  "rctcf": {
    "role": { "score": 0-20, "status": "excellent|strong|good|fair|weak", "explanation": "", "missing_elements": [], "suggestion": "" },
    "context": { "score": 0-20, "status": "...", "explanation": "", "missing_elements": [], "suggestion": "" },
    "task": { "score": 0-20, "status": "...", "explanation": "", "missing_elements": [], "suggestion": "" },
    "constraints": { "score": 0-20, "status": "...", "explanation": "", "missing_elements": [], "suggestion": "" },
    "format": { "score": 0-20, "status": "...", "explanation": "", "missing_elements": [], "suggestion": "" }
  },
  "metrics": {
    "clarity": { "score": 0-100, "explanation": "" },
    "specificity": { "score": 0-100, "explanation": "" },
    "completeness": { "score": 0-100, "explanation": "" },
    "professionalism": { "score": 0-100, "explanation": "" },
    "actionability": { "score": 0-100, "explanation": "" },
    "linkedin_relevance": { "score": 0-100, "explanation": "" },
    "recruiter_impact": { "score": 0-100, "explanation": "" }
  },
  "recruiter": {
    "recruiter_score": 0-100,
    "professional_tone": { "score": 0-100, "explanation": "" },
    "credibility": { "score": 0-100, "explanation": "" },
    "keyword_strength": { "score": 0-100, "explanation": "" },
    "personal_branding": { "score": 0-100, "explanation": "" },
    "call_to_action": { "score": 0-100, "explanation": "" },
    "visibility_potential": { "score": 0-100, "explanation": "" },
    "recruiter_friendliness": { "score": 0-100, "explanation": "" },
    "practical_suggestions": ["Add measurable achievements", "..."]
  },
  "strengths": ["..."],
  "weaknesses": ["..."],
  "suggestions": ["..."],
  "recommended_improvements": ["..."],
  "summary": "..."
}`;

export const IMPROVE_SYSTEM_PROMPT = `You are PromptIn's LinkedIn prompt editor.
Improve the prompt using RCTCF best practices (Role, Context, Task, Constraints, Format).
Return ONLY valid JSON.
Never invent personal facts (names, universities, job titles, achievements, employers).
When details are missing, insert clear reusable placeholders like [University Name], [Target Job Title], [Achievement], [Preferred Tone].
Do not wrap JSON in markdown.`;

export type ImprovePromptOptions = {
  focusAreas?: string[];
  feedback?: string;
  selectedSuggestions?: string[];
  language?: string;
  tone?: string;
  desiredLength?: string;
  includeEmojis?: boolean;
  includePlaceholders?: boolean;
  suggestionMode?: string;
  geminiAnalysisSummary?: string;
  groqAnalysisSummary?: string;
  consensusSummary?: string;
};

export const IMPROVE_USER_PROMPT = (
  prompt: string,
  options: ImprovePromptOptions = {},
) => {
  const {
    focusAreas,
    feedback,
    selectedSuggestions,
    language = "preserve",
    tone = "preserve",
    desiredLength = "preserve",
    includeEmojis = false,
    includePlaceholders = true,
    suggestionMode = "all",
    geminiAnalysisSummary,
    groqAnalysisSummary,
    consensusSummary,
  } = options;

  const suggestions = selectedSuggestions?.length
    ? selectedSuggestions
    : focusAreas?.length
      ? focusAreas
      : [];

  return `Improve this LinkedIn prompt.

ORIGINAL:
"""
${prompt}
"""

Optimization controls:
- Suggestion mode: ${suggestionMode}
- Language: ${language}
- Tone: ${tone}
- Desired length: ${desiredLength}
- Include emojis: ${includeEmojis ? "yes" : "no"}
- Include editable placeholders for missing facts: ${includePlaceholders ? "yes" : "no"}

${suggestions.length ? `Selected suggestions to apply:\n- ${suggestions.join("\n- ")}` : "Apply the strongest RCTCF improvements."}
${feedback ? `Additional feedback:\n${feedback}` : ""}
${geminiAnalysisSummary ? `Gemini analysis summary:\n${geminiAnalysisSummary}` : ""}
${groqAnalysisSummary ? `Groq analysis summary:\n${groqAnalysisSummary}` : ""}
${consensusSummary ? `Consensus summary:\n${consensusSummary}` : ""}

Requirements:
1. Explicitly strengthen Role, Context, Task, Constraints, and Format.
2. Do not fabricate personal information.
3. Prefer placeholders for missing details when include placeholders is yes.
4. Keep LinkedIn-ready, recruiter-aware wording.

Return JSON:
{
  "original_prompt": "...",
  "improved_prompt": "...",
  "score_before": 0-100,
  "score_after_estimate": 0-100,
  "applied_improvements": ["..."],
  "change_summary": ["..."],
  "expected_score_improvement": 0-40
}`;
};

export const IMPROVE_REVIEW_SYSTEM_PROMPT = `You are PromptIn's RCTCF improvement reviewer.
Check whether an improved LinkedIn prompt applied the requested improvements.
Return ONLY valid JSON. Be strict and practical.`;

export const IMPROVE_REVIEW_USER_PROMPT = (
  originalPrompt: string,
  improvedPrompt: string,
  selectedSuggestions?: string[],
) => `Review whether the improved prompt applied the requested RCTCF improvements.

ORIGINAL:
"""
${originalPrompt}
"""

IMPROVED:
"""
${improvedPrompt}
"""

${selectedSuggestions?.length ? `Requested suggestions:\n- ${selectedSuggestions.join("\n- ")}` : "Requested: stronger Role, Context, Task, Constraints, Format with placeholders instead of invented facts."}

Return JSON:
{
  "approved": true,
  "missing_rctcf": ["role|context|task|constraints|format"],
  "notes": ["..."],
  "expected_score_improvement": 0-40
}`;

export const GENERATE_SYSTEM_PROMPT = `You are PromptIn. Turn the structured brief into a clean, production-ready LinkedIn prompt.
Return ONLY JSON: { "content": "..." }`;

export const GENERATE_USER_PROMPT = (prompt: string) =>
  `Create/refine this LinkedIn prompt brief into a final structured prompt:\n\n${prompt}`;

export const SCORE_SYSTEM_PROMPT = `Score the LinkedIn prompt quality. Return ONLY JSON.`;

export const SCORE_USER_PROMPT = (prompt: string) => `Score this prompt:

"""
${prompt}
"""

Return JSON:
{
  "overall_score": 0-100,
  "metrics": {
    "clarity": { "score": 0-100, "explanation": "" },
    "specificity": { "score": 0-100, "explanation": "" },
    "completeness": { "score": 0-100, "explanation": "" },
    "professionalism": { "score": 0-100, "explanation": "" },
    "actionability": { "score": 0-100, "explanation": "" },
    "linkedin_relevance": { "score": 0-100, "explanation": "" },
    "recruiter_impact": { "score": 0-100, "explanation": "" }
  }
}`;

export const JSON_REPAIR_SUFFIX =
  "Your previous response was invalid JSON or failed schema validation. Reply with corrected JSON only, no markdown.";
