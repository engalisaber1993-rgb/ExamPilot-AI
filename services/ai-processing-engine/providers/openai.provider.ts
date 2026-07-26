/**
 * AI Processing Engine — OpenAI provider (delegates to AI engine).
 */

import { AiProviderType } from "@/types/ai-processing-engine";
import { createOpenAIProvider } from "@/services/ai-engine/providers/openai.provider";
import { createProcessingProviderAdapter } from "./processing-provider.adapter";
import { OPENAI_PROVIDER_CONFIG } from "./provider.config";

export const openAiProvider = createProcessingProviderAdapter(
  OPENAI_PROVIDER_CONFIG,
  createOpenAIProvider()
);

export function createOpenAiProvider() {
  return createProcessingProviderAdapter(
    OPENAI_PROVIDER_CONFIG,
    createOpenAIProvider()
  );
}
