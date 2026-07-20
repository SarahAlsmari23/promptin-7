import { apiAnalyzeBodySchema } from "@/features/ai/schemas/api-schemas";
import { runDualAnalyze } from "@/features/ai/services/dual-analyze";
import type { ProviderFullAnalysis } from "@/features/ai/types/analysis";
import {
  guardAiRoute,
  toAiHttpError,
} from "@/features/ai/server/route-helpers";
import { apiSuccess } from "@/services/api/responses";

export const runtime = "nodejs";
export const maxDuration = 120;

function asPrior(value: unknown): ProviderFullAnalysis | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as ProviderFullAnalysis;
  if (
    typeof candidate.overallScore === "number" &&
    Array.isArray(candidate.rctcf)
  ) {
    return candidate;
  }
  return null;
}

export async function POST(request: Request) {
  const blocked = await guardAiRoute();
  if (blocked) return blocked;

  try {
    const body = apiAnalyzeBodySchema.parse(await request.json());
    const result = await runDualAnalyze({
      prompt: body.prompt,
      retryProvider: body.retryProvider,
      priorGroq: asPrior(body.priorGroq),
      priorGemini: asPrior(body.priorGemini),
    });

    return apiSuccess(result);
  } catch (error) {
    return toAiHttpError(error);
  }
}
