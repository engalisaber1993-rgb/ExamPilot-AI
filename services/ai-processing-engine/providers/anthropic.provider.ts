/**
 * AI Processing Engine — Anthropic provider (delegates to AI engine Claude adapter).
 */

import { createClaudeProvider } from "@/services/ai-engine/providers/claude.provider";
import { createProcessingProviderAdapter } from "./processing-provider.adapter";
import { ANTHROPIC_PROVIDER_CONFIG } from "./provider.config";

export const anthropicProvider = createProcessingProviderAdapter(
  ANTHROPIC_PROVIDER_CONFIG,
  createClaudeProvider()
);

export function createAnthropicProvider() {
  return createProcessingProviderAdapter(
    ANTHROPIC_PROVIDER_CONFIG,
    createClaudeProvider()
  );
}
