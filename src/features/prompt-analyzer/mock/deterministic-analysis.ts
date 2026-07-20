import {
  average,
  clamp,
  hashPrompt,
  scoreFromHash,
  statusFromScore,
} from "@/features/prompt-analyzer/utils/hash";
import type {
  ImprovementSuggestion,
  MetricScore,
  ModelEvaluation,
  PromptAnalysisResult,
  RctcfCategoryScore,
  RctcfKey,
  RecruiterView,
  VersionComparison,
} from "@/features/prompt-analyzer/types";

const RCTCF_META: Array<{ key: RctcfKey; label: string }> = [
  { key: "role", label: "Role" },
  { key: "context", label: "Context" },
  { key: "task", label: "Task" },
  { key: "constraints", label: "Constraints" },
  { key: "format", label: "Format" },
];

function buildRctcf(hash: string, saltPrefix: string): RctcfCategoryScore[] {
  return RCTCF_META.map((item) => {
    const score = scoreFromHash(hash, `${saltPrefix}-${item.key}`, 13, 20);
    const missing =
      score < 16
        ? [
            item.key === "role"
              ? "Clear expert persona"
              : item.key === "context"
                ? "Concrete background details"
                : item.key === "task"
                  ? "Single measurable outcome"
                  : item.key === "constraints"
                    ? "Length / tone boundaries"
                    : "Explicit output structure",
          ]
        : [];

    return {
      key: item.key,
      label: item.label,
      score,
      max: 20 as const,
      status: statusFromScore(score, 20),
      explanation:
        score >= 18
          ? `${item.label} is tightly defined and easy for a model to follow.`
          : score >= 15
            ? `${item.label} is solid, with room for one sharper detail.`
            : `${item.label} is under-specified and may produce generic output.`,
      missing,
      suggestion:
        item.key === "role"
          ? "Name the specialist persona and audience explicitly."
          : item.key === "context"
            ? "Add university, role, proof points, or audience context."
            : item.key === "task"
              ? "State the exact deliverable in one sentence."
              : item.key === "constraints"
                ? "Add tone, length, and do-not rules."
                : "Specify LinkedIn-ready formatting and CTA placement.",
    };
  });
}

function buildMetrics(hash: string): MetricScore[] {
  const defs = [
    ["clarity", "Clarity"],
    ["specificity", "Specificity"],
    ["completeness", "Completeness"],
    ["professionalism", "Professionalism"],
    ["actionability", "Actionability"],
    ["linkedin", "LinkedIn Relevance"],
    ["recruiter", "Recruiter Impact"],
  ] as const;

  return defs.map(([id, label]) => {
    const score = scoreFromHash(hash, `metric-${id}`, 74, 97);
    return {
      id,
      label,
      score,
      max: 100,
      status: statusFromScore(score),
      explanation:
        score >= 90
          ? `${label} is recruiter-grade and easy to scan.`
          : score >= 82
            ? `${label} is strong; one concrete proof point would elevate it.`
            : `${label} needs clearer evidence or tighter wording.`,
    };
  });
}

function buildModel(
  hash: string,
  provider: "groq" | "gemini",
  label: string,
  bias: number,
): ModelEvaluation {
  const rctcf = buildRctcf(hash, provider);
  const base = average(
    rctcf.map((item) => Math.round((item.score / 20) * 100)),
  );
  // Keep models close but visibly distinct for consensus UX.
  const jitter = scoreFromHash(hash, `${provider}-jitter`, 0, 2);
  const score = clamp(base + bias + jitter, 82, 97);

  const strengths =
    provider === "groq"
      ? [
          "Clear role framing for personal branding",
          "Strong professional tone guidance",
          "Actionable output format instructions",
        ]
      : [
          "Good context density for LinkedIn scanning",
          "Balanced constraints without over-restricting",
          "Solid recruiter-facing language cues",
        ];

  const weaknesses =
    provider === "groq"
      ? [
          "Could demand more measurable achievements",
          "Opening hook guidance is slightly generic",
        ]
      : [
          "Call-to-action could be more explicit",
          "Keyword targeting is under-emphasized",
        ];

  return {
    provider,
    label,
    score,
    status: "simulated",
    rctcf,
    strengths,
    weaknesses,
    suggestions:
      provider === "groq"
        ? [
            "Add one metric-backed achievement in CONTEXT.",
            "Specify a single CTA in OUTPUT FORMAT.",
          ]
        : [
            "Include 2–3 role keywords in STYLE.",
            "Tighten the first-line hook requirement.",
          ],
    recommendedImprovements:
      provider === "groq"
        ? [
            "Replace adjectives with shipped outcomes.",
            "Cap response length for LinkedIn readability.",
          ]
        : [
            "Ask for proof before praise.",
            "Force a recruiter-friendly closing line.",
          ],
  };
}

function buildRecruiter(hash: string, overall: number): RecruiterView {
  const defs = [
    ["tone", "Professional Tone"],
    ["clarity", "Clarity"],
    ["credibility", "Credibility"],
    ["keywords", "Keyword Strength"],
    ["branding", "Personal Branding"],
    ["cta", "Call to Action"],
    ["visibility", "Visibility Potential"],
    ["friendliness", "Recruiter Friendliness"],
  ] as const;

  const metrics = defs.map(([id, label]) => ({
    id,
    label,
    score: scoreFromHash(hash, `recruiter-${id}`, 72, 96),
    explanation:
      id === "cta"
        ? "CTA intent is present but could be sharper."
        : id === "credibility"
          ? "Credibility rises when proof replaces adjectives."
          : `${label} reads as professionally viable.`,
  }));

  return {
    score: clamp(
      Math.round(
        overall * 0.55 + average(metrics.map((item) => item.score)) * 0.45,
      ),
      70,
      97,
    ),
    metrics,
    practicalSuggestions: [
      "Add measurable achievements",
      "Include role-specific keywords",
      "Improve the opening hook",
      "Make the call to action clearer",
      "Remove vague claims",
      "Add evidence instead of adjectives",
    ],
  };
}

function buildSuggestions(hash: string): ImprovementSuggestion[] {
  const lift = (salt: string, min: number, max: number) =>
    scoreFromHash(hash, salt, min, max);

  return [
    {
      id: "crit-proof",
      title: "Lead with measurable proof",
      explanation:
        "Replace vague claims with one concrete metric, shipped artifact, or outcome.",
      rctcfElement: "context",
      priority: "critical",
      expectedLift: lift("lift-1", 3, 6),
    },
    {
      id: "crit-cta",
      title: "Clarify the call to action",
      explanation:
        "Tell the model exactly what the reader should do next (connect, refer, or message).",
      rctcfElement: "task",
      priority: "critical",
      expectedLift: lift("lift-2", 2, 5),
    },
    {
      id: "rec-keywords",
      title: "Add role-specific keywords",
      explanation:
        "Include 2–3 target-role keywords so the output maps to recruiter search patterns.",
      rctcfElement: "constraints",
      priority: "recommended",
      expectedLift: lift("lift-3", 2, 4),
    },
    {
      id: "rec-hook",
      title: "Strengthen the opening hook",
      explanation:
        "Require the first line to open with outcome or proof, not biography.",
      rctcfElement: "format",
      priority: "recommended",
      expectedLift: lift("lift-4", 2, 4),
    },
    {
      id: "opt-length",
      title: "Set a LinkedIn length cap",
      explanation:
        "Ask for 120–180 words to keep the post scannable on mobile.",
      rctcfElement: "constraints",
      priority: "optional",
      expectedLift: lift("lift-5", 1, 2),
    },
  ];
}

function buildImproved(
  prompt: string,
  hash: string,
  scoreBefore: number,
  rctcfBefore: number,
  recruiterBefore: number,
): PromptAnalysisResult["improved"] {
  const improved = [
    prompt.trim(),
    "",
    "ADDITIONAL DIRECTION (auto-improved)",
    "- Open with one measurable achievement in the first sentence.",
    "- Include role-specific keywords naturally.",
    "- End with a clear, low-friction call to action.",
    "- Prefer evidence over adjectives.",
    "- Keep the final LinkedIn post between 120 and 180 words.",
  ].join("\n");

  const scoreAfter = clamp(
    scoreBefore + scoreFromHash(hash, "delta", 3, 7),
    80,
    98,
  );
  const rctcfAfter = clamp(
    rctcfBefore + scoreFromHash(hash, "rdelta", 2, 6),
    70,
    98,
  );
  const recruiterAfter = clamp(
    recruiterBefore + scoreFromHash(hash, "rdelta", 2, 5),
    72,
    98,
  );

  const comparison: VersionComparison = {
    original: prompt.trim(),
    improved,
    scoreBefore,
    scoreAfter,
    rctcfBefore,
    rctcfAfter,
    recruiterBefore,
    recruiterAfter,
    lines: [
      {
        id: "d1",
        kind: "unchanged",
        text: "ROLE / OBJECTIVE / CONTEXT preserved",
      },
      {
        id: "d2",
        kind: "added",
        text: "Open with one measurable achievement in the first sentence.",
      },
      {
        id: "d3",
        kind: "added",
        text: "Include role-specific keywords naturally.",
      },
      {
        id: "d4",
        kind: "modified",
        text: "CTA guidance sharpened for recruiter response.",
      },
      {
        id: "d5",
        kind: "removed",
        text: "Vague adjective-first framing",
      },
      {
        id: "d6",
        kind: "added",
        text: "Keep the final LinkedIn post between 120 and 180 words.",
      },
    ],
  };

  return {
    original: prompt.trim(),
    improved,
    scoreBefore,
    scoreAfter,
    highlightedNotes: [
      "Proof-first opening",
      "Keyword reinforcement",
      "Clearer CTA",
      "Length constraint",
    ],
    comparison,
  };
}

export function createDeterministicAnalysis(
  prompt: string,
): PromptAnalysisResult {
  const hash = hashPrompt(prompt);
  const groq = buildModel(hash, "groq", "Groq", 4);
  const gemini = buildModel(hash, "gemini", "Gemini", 1);
  const rctcf = buildRctcf(hash, "consensus");
  const rctcfTotal = average(
    rctcf.map((item) => Math.round((item.score / 20) * 100)),
  );
  const metrics = buildMetrics(hash);
  const overallScore = clamp(
    Math.round(
      rctcfTotal * 0.45 +
        average(metrics.map((item) => item.score)) * 0.35 +
        average([groq.score, gemini.score]) * 0.2,
    ),
    76,
    97,
  );

  const gap = Math.abs(groq.score - gemini.score);
  const agreementLevel = gap <= 3 ? "High" : gap <= 7 ? "Medium" : "Low";
  const consensusScore = average([groq.score, gemini.score]);
  const recruiter = buildRecruiter(hash, overallScore);
  const suggestions = buildSuggestions(hash);
  const improved = buildImproved(
    prompt,
    hash,
    overallScore,
    rctcfTotal,
    recruiter.score,
  );

  return {
    promptHash: hash,
    overallScore,
    rctcfTotal,
    rctcf,
    metrics,
    groq,
    gemini,
    consensus: {
      groqScore: groq.score,
      geminiScore: gemini.score,
      consensusScore,
      agreementLevel,
      sharedStrengths: [
        "Professional tone is consistent",
        "Output format is model-friendly",
        "LinkedIn intent is clear",
      ],
      sharedWeaknesses: [
        "Proof density can be higher",
        "CTA can be more explicit",
      ],
      conflictingRecommendations:
        groq.score >= gemini.score
          ? [
              "Groq prioritizes metric-backed achievements first.",
              "Gemini prioritizes keyword and CTA clarity first.",
            ]
          : [
              "Gemini wants stronger keyword targeting first.",
              "Groq wants achievement proof elevated earlier.",
            ],
      finalRecommendation:
        "Keep the structure, add one proof point, sharpen the CTA, then regenerate.",
    },
    recruiter,
    suggestions,
    improved,
    analyzedAt: `mock-${hash}`,
  };
}
