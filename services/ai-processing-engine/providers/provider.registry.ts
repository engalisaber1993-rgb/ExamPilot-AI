/**
 * AI Processing Engine — provider registry.
 * Routes AI requests to the appropriate provider by capability or explicit selection.
 */

import type {
  AiModelCapability,
  AiProviderType,
  IAiProvider,
  IAiProviderRegistry,
} from "@/types/ai-processing-engine";
import { AiProviderType as AiProviderTypeEnum } from "@/types/ai-processing-engine";
import { env } from "@/config/env";
import { anthropicProvider } from "./anthropic.provider";
import { azureOpenAiProvider } from "./azure-openai.provider";
import { geminiProvider } from "./gemini.provider";
import { localProvider } from "./local.provider";
import { openAiProvider } from "./openai.provider";
import { stubAiProvider } from "./stub.provider";

export function createAiProviderRegistry(
  providers: IAiProvider[] = [
    stubAiProvider,
    openAiProvider,
    anthropicProvider,
    geminiProvider,
    azureOpenAiProvider,
    localProvider,
  ]
): IAiProviderRegistry {
  const registry = new Map<AiProviderType, IAiProvider>();

  for (const provider of providers) {
    registry.set(provider.providerId, provider);
  }

  return {
    register(provider: IAiProvider): void {
      registry.set(provider.providerId, provider);
    },

    unregister(providerId: AiProviderType): void {
      registry.delete(providerId);
    },

    get(providerId: AiProviderType): IAiProvider | undefined {
      return registry.get(providerId);
    },

    getDefault(): IAiProvider {
      const preferred = env.defaultAiProvider?.toLowerCase();
      const preferredProvider = Array.from(registry.values()).find((p) => {
        if (!p.config.enabled && p.providerId !== AiProviderTypeEnum.STUB) {
          return false;
        }
        if (preferred === "openai" && p.providerId === AiProviderTypeEnum.OPENAI) return true;
        if (preferred === "gemini" && p.providerId === AiProviderTypeEnum.GOOGLE_GEMINI) return true;
        if (
          (preferred === "claude" || preferred === "anthropic") &&
          p.providerId === AiProviderTypeEnum.ANTHROPIC
        ) {
          return true;
        }
        return false;
      });

      if (preferredProvider) {
        return preferredProvider;
      }

      const enabled = Array.from(registry.values()).find(
        (p) => p.config.enabled && p.providerId !== AiProviderTypeEnum.STUB
      );
      if (enabled) return enabled;

      const stubEnabled = Array.from(registry.values()).find((p) => p.config.enabled);
      return stubEnabled ?? stubAiProvider;
    },

    list(): IAiProvider[] {
      return Array.from(registry.values());
    },

    resolveForCapability(capability: AiModelCapability): IAiProvider {
      const capable = Array.from(registry.values()).find(
        (p) => p.config.enabled && p.supportsCapability(capability)
      );
      if (capable) return capable;

      const fallback = registry.get(AiProviderTypeEnum.STUB);
      if (fallback) return fallback;

      return stubAiProvider;
    },

    async getHealthAll() {
      return Promise.all(Array.from(registry.values()).map((p) => p.getHealth()));
    },
  };
}

export const aiProviderRegistry = createAiProviderRegistry();
