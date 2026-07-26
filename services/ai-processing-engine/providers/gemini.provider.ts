/**
 * AI Processing Engine — Google Gemini provider (delegates to AI engine).
 */

import { createGeminiProvider as createEngineGeminiProvider } from "@/services/ai-engine/providers/gemini.provider";
import { createProcessingProviderAdapter } from "./processing-provider.adapter";
import { GEMINI_PROVIDER_CONFIG } from "./provider.config";

export const geminiProvider = createProcessingProviderAdapter(
  GEMINI_PROVIDER_CONFIG,
  createEngineGeminiProvider()
);

export function createGeminiProvider() {
  return createProcessingProviderAdapter(
    GEMINI_PROVIDER_CONFIG,
    createEngineGeminiProvider()
  );
}
