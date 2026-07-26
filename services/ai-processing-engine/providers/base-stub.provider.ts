/**
 * AI Processing Engine — base stub provider.
 * No LLM implementation — returns placeholder responses.
 */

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
import { createServiceError, nowIso } from "../utils/ai-processing.utils";

export function createStubProvider(
  providerId: AiProviderType,
  config: AiProviderConfig
): IAiProvider {
  return {
    providerId,
    config,

    async isAvailable(): Promise<boolean> {
      return config.enabled;
    },

    async getHealth(): Promise<AiProviderHealth> {
      return {
        providerId,
        available: config.enabled,
        lastCheckedAt: nowIso(),
        message: config.enabled ? "Stub provider ready" : "Provider disabled",
      };
    },

    supportsCapability(capability: AiModelCapability): boolean {
      return config.supportedCapabilities.includes(capability);
    },

    getModels() {
      return config.supportedModels;
    },

    async complete(
      request: AiCompletionRequest
    ): Promise<AiProcessingServiceResult<AiCompletionResponse>> {
      if (!config.enabled) {
        return {
          success: false,
          error: createServiceError(
            AiProcessingErrorCode.PROVIDER_UNAVAILABLE,
            `Provider ${providerId} is not enabled`
          ),
        };
      }

      const modelId = request.modelId ?? config.defaultModel ?? "stub-model";
      return {
        success: true,
        data: {
          content: `[stub:${providerId}] ${request.prompt.slice(0, 100)}`,
          modelId,
          providerId,
          usage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
          finishReason: "stub",
          latencyMs: 0,
        },
      };
    },

    async embed(
      request: AiEmbeddingRequest
    ): Promise<AiProcessingServiceResult<AiEmbeddingResponse>> {
      if (!config.enabled) {
        return {
          success: false,
          error: createServiceError(
            AiProcessingErrorCode.PROVIDER_UNAVAILABLE,
            `Provider ${providerId} is not enabled`
          ),
        };
      }

      const inputs = Array.isArray(request.input) ? request.input : [request.input];
      const modelId = request.modelId ?? config.defaultModel ?? "stub-embed";
      return {
        success: true,
        data: {
          embeddings: inputs.map(() => []),
          modelId,
          providerId,
          dimensions: 0,
        },
      };
    },
  };
}
