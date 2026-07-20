import { routes } from "@/config/routes";
import type {
  DualAnalyzeResponse,
  DualImproveResponse,
} from "@/features/ai/types/analysis";
import type { ApiFailure, ApiSuccess } from "@/services/api/responses";

async function parseAiResponse<T>(response: Response): Promise<T> {
  const payload = (await response.json()) as ApiSuccess<T> | ApiFailure;

  if (!response.ok || "error" in payload) {
    const message =
      "error" in payload
        ? payload.error.message
        : `AI request failed (${response.status})`;
    const code = "error" in payload ? payload.error.code : "UNKNOWN";
    throw new AiApiError(message, code, response.status);
  }

  return payload.data;
}

export class AiApiError extends Error {
  readonly code: string;
  readonly status: number;

  constructor(message: string, code: string, status: number) {
    super(message);
    this.name = "AiApiError";
    this.code = code;
    this.status = status;
  }
}

export async function fetchAiHealth() {
  const response = await fetch(routes.api.ai.health, {
    method: "GET",
    credentials: "include",
  });
  return parseAiResponse<{
    providers: Array<{
      providerId: string;
      label: string;
      status: string;
      message: string;
    }>;
    mockMode: boolean;
    groqConfigured: boolean;
    geminiConfigured: boolean;
  }>(response);
}

export async function fetchAiAnalyze(input: {
  prompt: string;
  source?: "manual" | "studio" | "preview" | "library";
  retryProvider?: "groq" | "gemini";
  priorGroq?: unknown;
  priorGemini?: unknown;
}): Promise<DualAnalyzeResponse> {
  const response = await fetch(routes.api.ai.analyze, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return parseAiResponse<DualAnalyzeResponse>(response);
}

export type ImproveRequestInput = {
  prompt?: string;
  original_prompt?: string;
  provider?: "groq" | "gemini";
  focusAreas?: string[];
  feedback?: string;
  selectedSuggestions?: string[];
  suggestionMode?: "all" | "critical" | "selected";
  language?: "preserve" | "en" | "ar";
  tone?: "preserve" | "professional" | "confident" | "warm" | "concise";
  desiredLength?: "preserve" | "shorter" | "longer";
  includeEmojis?: boolean;
  includePlaceholders?: boolean;
  geminiAnalysis?: {
    overallScore?: number;
    summary?: string;
    suggestions?: string[];
    strengths?: string[];
    weaknesses?: string[];
  };
  groqAnalysis?: {
    overallScore?: number;
    summary?: string;
    suggestions?: string[];
    strengths?: string[];
    weaknesses?: string[];
  };
  consensus?: {
    consensusScore?: number;
    agreementLevel?: "High" | "Medium" | "Low";
    finalRecommendation?: string;
    sharedWeaknesses?: string[];
  };
};

export async function fetchAiImprove(
  input: ImproveRequestInput,
): Promise<DualImproveResponse> {
  const response = await fetch(routes.api.ai.improve, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return parseAiResponse<DualImproveResponse>(response);
}

export async function fetchAiGenerate(input: {
  prompt: string;
  provider?: "groq" | "gemini";
}) {
  const response = await fetch(routes.api.ai.generate, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
  return parseAiResponse<{ content: string }>(response);
}
