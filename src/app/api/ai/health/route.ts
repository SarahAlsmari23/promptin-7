import {
  getGeminiApiKey,
  getGroqApiKey,
  isAiMockEnabled,
} from "@/features/ai/config/provider-config";
import { createAiService } from "@/features/ai/services/ai-service";
import {
  guardAiRoute,
  toAiHttpError,
} from "@/features/ai/server/route-helpers";
import { apiSuccess } from "@/services/api/responses";

export const runtime = "nodejs";

export async function GET() {
  const blocked = await guardAiRoute();
  if (blocked) return blocked;

  try {
    const ai = createAiService({ fallbackProvider: null });
    const providers = await ai.healthCheck();

    return apiSuccess({
      providers: providers.filter(
        (item) => item.providerId === "gemini" || item.providerId === "groq",
      ),
      mockMode: isAiMockEnabled(),
      groqConfigured: Boolean(getGroqApiKey()) || isAiMockEnabled(),
      geminiConfigured: Boolean(getGeminiApiKey()) || isAiMockEnabled(),
    });
  } catch (error) {
    return toAiHttpError(error);
  }
}
