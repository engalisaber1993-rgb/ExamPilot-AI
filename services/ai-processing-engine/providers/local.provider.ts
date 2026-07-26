/**
 * AI Processing Engine — Local models provider stub.
 */

import { AiProviderType } from "@/types/ai-processing-engine";
import { createStubProvider } from "./base-stub.provider";
import { LOCAL_PROVIDER_CONFIG } from "./provider.config";

export const localProvider = createStubProvider(
  AiProviderType.LOCAL,
  LOCAL_PROVIDER_CONFIG
);

export function createLocalProvider() {
  return localProvider;
}
