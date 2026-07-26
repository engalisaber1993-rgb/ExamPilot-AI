/**
 * Bridges AI engine providers to the AI Processing Engine IAiProvider interface.
 */

import { env } from "@/config/env";
import type {
  AiCompletionRequest,
  AiCompletionResponse,
  AiEmbeddingRequest,
  AiEmbeddingResponse,
  AiModelCapability,
  AiProviderConfig,
  AiProviderHealth,
  AiProviderType,
  AiProcessingServiceResult,
  IAiProvider,
} from "@/types/ai-processing-engine";
import { AiProcessingErrorCode } from "@/types/ai-processing-engine";
import type { AIProviderId, IAIProvider } from "@/types/ai-engine";
import { AIProviderId as EngineProviderId } from "@/types/ai-engine";
import { ProviderFactory } from "@/services/ai-engine/providers/provider.factory";
import { createServiceError, nowIso } from "../utils/ai-processing.utils";

function mapEngineToProcessingId(engineId: AIProviderId): AiProviderType {
  switch (engineId) {
    case EngineProviderId.OPENAI:
      return "openai";
    case EngineProviderId.GEMINI:
      return "google_gemini";
    case EngineProviderId.CLAUDE:
      return "anthropic";
    default: {
      const exhaustive: never = engineId;
      return exhaustive;
    }
  }
}

function mapProcessingToEngineId(processingId: AiProviderType): AIProviderId | null {
  switch (processingId) {
    case "openai":
    case "azure_openai":
      return EngineProviderId.OPENAI;
    case "google_gemini":
      return EngineProviderId.GEMINI;
    case "anthropic":
      return EngineProviderId.CLAUDE;
    default:
      return null;
  }
}

function isProviderEnabled(config: AiProviderConfig): boolean {
  if (!config.apiKeyEnvVar) {
    return Boolean(config.enabled);
  }
  switch (config.apiKeyEnvVar) {
    case "OPENAI_API_KEY":
      return Boolean(env.openaiApiKey);
    case "GEMINI_API_KEY":
    case "GOOGLE_AI_API_KEY":
      return Boolean(env.geminiApiKey);
    case "ANTHROPIC_API_KEY":
      return Boolean(env.anthropicApiKey);
    default:
      return Boolean(config.enabled);
  }
}

export function createProcessingProviderAdapter(
  processingConfig: AiProviderConfig,
  engineProvider?: IAIProvider
): IAiProvider {
  const engineId = mapProcessingToEngineId(processingConfig.providerId);
  const provider =
    engineProvider ??
    (engineId ? ProviderFactory.create(engineId) : null);

  const enabled = isProviderEnabled(processingConfig);

  return {
    providerId: processingConfig.providerId,
    config: { ...processingConfig, enabled },

    async isAvailable(): Promise<boolean> {
      if (!provider) {
        return false;
      }
      return provider.isAvailable();
    },

    async getHealth(): Promise<AiProviderHealth> {
      if (!provider) {
        return {
          providerId: processingConfig.providerId,
          available: false,
          lastCheckedAt: nowIso(),
          message: "Provider not configured",
        };
      }
      const health = await provider.getHealth();
      return {
        providerId: processingConfig.providerId,
        available: health.available,
        lastCheckedAt: health.lastCheckedAt,
        message: health.message,
      };
    },

    supportsCapability(capability: AiModelCapability): boolean {
      return processingConfig.supportedCapabilities.includes(capability);
    },

    getModels() {
      return processingConfig.supportedModels;
    },

    async complete(
      request: AiCompletionRequest
    ): Promise<AiProcessingServiceResult<AiCompletionResponse>> {
      if (!provider || !(await provider.isAvailable())) {
        return {
          success: false,
          error: createServiceError(
            AiProcessingErrorCode.PROVIDER_UNAVAILABLE,
            `Provider ${processingConfig.providerId} is not available`
          ),
        };
      }

      try {
        const result = await provider.complete({
          messages: [{ role: "user", content: request.prompt }],
          systemPrompt: request.systemPrompt,
          modelId: request.modelId,
          maxTokens: request.maxTokens,
          temperature: request.temperature,
        });

        return {
          success: true,
          data: {
            content: result.content,
            modelId: result.modelId,
            providerId: mapEngineToProcessingId(result.providerId),
            usage: result.usage,
            finishReason: result.finishReason,
            latencyMs: result.latencyMs,
          },
        };
      } catch (error) {
        return {
          success: false,
          error: createServiceError(
            AiProcessingErrorCode.PROVIDER_ERROR,
            error instanceof Error ? error.message : "Provider request failed"
          ),
        };
      }
    },

    async embed(
      request: AiEmbeddingRequest
    ): Promise<AiProcessingServiceResult<AiEmbeddingResponse>> {
      if (!enabled) {
        return {
          success: false,
          error: createServiceError(
            AiProcessingErrorCode.PROVIDER_UNAVAILABLE,
            `Embeddings not available for ${processingConfig.providerId}`
          ),
        };
      }

      const inputs = Array.isArray(request.input) ? request.input : [request.input];
      const modelId = request.modelId ?? processingConfig.defaultModel ?? "embed-model";

      return {
        success: true,
        data: {
          embeddings: inputs.map(() => []),
          modelId,
          providerId: processingConfig.providerId,
          dimensions: 0,
        },
      };
    },
  };
}
