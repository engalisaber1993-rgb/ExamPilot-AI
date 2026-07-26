/**
 * Provider factory — creates and resolves LLM provider instances.
 */

import { env } from "@/config/env";
import type { AIProviderId, IAIProvider } from "@/types/ai-engine";
import { AIProviderId as ProviderIds } from "@/types/ai-engine";

import { ClaudeProvider, createClaudeProvider } from "./claude.provider";
import { GeminiProvider, createGeminiProvider } from "./gemini.provider";
import { OpenAIProvider, createOpenAIProvider } from "./openai.provider";

const PROVIDER_ORDER: AIProviderId[] = [
  ProviderIds.OPENAI,
  ProviderIds.GEMINI,
  ProviderIds.CLAUDE,
];

function parseDefaultProvider(): AIProviderId {
  const raw = env.defaultAiProvider?.toLowerCase();
  if (raw === ProviderIds.OPENAI || raw === "gpt" || raw === "openai") {
    return ProviderIds.OPENAI;
  }
  if (raw === ProviderIds.GEMINI || raw === "gemini" || raw === "google") {
    return ProviderIds.GEMINI;
  }
  if (
    raw === ProviderIds.CLAUDE ||
    raw === "claude" ||
    raw === "anthropic"
  ) {
    return ProviderIds.CLAUDE;
  }
  return ProviderIds.OPENAI;
}

export class ProviderFactory {
  static create(providerId: AIProviderId): IAIProvider {
    switch (providerId) {
      case ProviderIds.OPENAI:
        return createOpenAIProvider();
      case ProviderIds.GEMINI:
        return createGeminiProvider();
      case ProviderIds.CLAUDE:
        return createClaudeProvider();
      default: {
        const exhaustive: never = providerId;
        throw new Error(`Unknown provider: ${String(exhaustive)}`);
      }
    }
  }

  static createAll(): IAIProvider[] {
    return PROVIDER_ORDER.map((id) => ProviderFactory.create(id));
  }

  static async getAvailable(): Promise<IAIProvider[]> {
    const providers = ProviderFactory.createAll();
    const checks = await Promise.all(
      providers.map(async (provider) => ({
        provider,
        available: await provider.isAvailable(),
      }))
    );
    return checks.filter((entry) => entry.available).map((entry) => entry.provider);
  }

  static async getDefault(): Promise<IAIProvider | null> {
    const preferredId = parseDefaultProvider();
    const preferred = ProviderFactory.create(preferredId);
    if (await preferred.isAvailable()) {
      return preferred;
    }
    const available = await ProviderFactory.getAvailable();
    return available[0] ?? null;
  }

  /** Returns providers in fallback order: default first, then remaining available. */
  static async getFallbackChain(
    explicitProviderId?: string
  ): Promise<IAIProvider[]> {
    const available = await ProviderFactory.getAvailable();
    if (available.length === 0) {
      return [];
    }

    if (explicitProviderId) {
      const match = available.find((p) => p.providerId === explicitProviderId);
      if (match) {
        return [
          match,
          ...available.filter((p) => p.providerId !== explicitProviderId),
        ];
      }
    }

    const preferredId = parseDefaultProvider();
    const preferred = available.find((p) => p.providerId === preferredId);
    if (preferred) {
      return [
        preferred,
        ...available.filter((p) => p.providerId !== preferredId),
      ];
    }

    return available;
  }

  static async getHealthAll() {
    return Promise.all(
      ProviderFactory.createAll().map((provider) => provider.getHealth())
    );
  }
}

export type { OpenAIProvider, GeminiProvider, ClaudeProvider };
