/**
 * AI Processing Engine — default stub provider (active in development).
 */

import { AiProviderType } from "@/types/ai-processing-engine";
import { createStubProvider } from "./base-stub.provider";
import { STUB_PROVIDER_CONFIG } from "./provider.config";

export const stubAiProvider = createStubProvider(
  AiProviderType.STUB,
  STUB_PROVIDER_CONFIG
);

export function createStubAiProvider() {
  return stubAiProvider;
}
