/**
 * AI Processing Engine — Azure OpenAI provider stub.
 */

import { AiProviderType } from "@/types/ai-processing-engine";
import { createStubProvider } from "./base-stub.provider";
import { AZURE_OPENAI_PROVIDER_CONFIG } from "./provider.config";

export const azureOpenAiProvider = createStubProvider(
  AiProviderType.AZURE_OPENAI,
  AZURE_OPENAI_PROVIDER_CONFIG
);

export function createAzureOpenAiProvider() {
  return azureOpenAiProvider;
}
