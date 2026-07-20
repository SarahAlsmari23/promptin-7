import { createAiService } from "@/features/ai/services/ai-service";
import { apiGenerateBodySchema } from "@/features/ai/schemas/api-schemas";
import {
  getGeminiApiKey,
  getGroqApiKey,
  isAiMockEnabled,
} from "@/features/ai/config/provider-config";
import {
  guardAiRoute,
  toAiHttpError,
} from "@/features/ai/server/route-helpers";
import { apiFailure, apiSuccess } from "@/services/api/responses";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
  const blocked = await guardAiRoute();
  if (blocked) return blocked;

  try {
    const body = apiGenerateBodySchema.parse(await request.json());
    const provider = body.provider ?? "gemini";

    if (!isAiMockEnabled()) {
      if (provider === "groq" && !getGroqApiKey()) {
        return apiFailure("INVALID_KEY", "GROQ_API_KEY is not configured.", {
          status: 503,
        });
      }
      if (provider === "gemini" && !getGeminiApiKey()) {
        return apiFailure(
          "INVALID_KEY",
          "GOOGLE_GEMINI_API_KEY is not configured.",
          { status: 503 },
        );
      }
    }

    const ai = createAiService({ fallbackProvider: null });
    const result = await ai.generatePrompt(
      { prompt: body.prompt, context: body.context },
      provider,
    );

    return apiSuccess(result);
  } catch (error) {
    return toAiHttpError(error);
  }
}
