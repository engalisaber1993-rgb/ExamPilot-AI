/**
 * AI Processing Engine — provider abstraction types.
 * No LLM implementation — interfaces only for future provider integration.
 */

import type { AiModelCapability, AiProviderType } from "./enums";
import type { AiProcessingServiceResult } from "./result";

/** Provider configuration. */
export type AiProviderConfig = {
  providerId: AiProviderType;
  displayName: string;
  apiKeyEnvVar?: string;
  baseUrl?: string;
  defaultModel?: string;
  supportedCapabilities: AiModelCapability[];
  supportedModels: AiModelDescriptor[];
  maxTokens?: number;
  timeoutMs?: number;
  enabled: boolean;
};

/** Model descriptor for provider routing. */
export type AiModelDescriptor = {
  modelId: string;
  displayName: string;
  capabilities: AiModelCapability[];
  maxContextTokens?: number;
  maxOutputTokens?: number;
  supportsStreaming?: boolean;
  version?: string;
};

/** Generic AI completion request (provider-agnostic). */
export type AiCompletionRequest = {
  prompt: string;
  systemPrompt?: string;
  modelId?: string;
  maxTokens?: number;
  temperature?: number;
  responseFormat?: "text" | "json";
  metadata?: Record<string, unknown>;
};

/** Generic AI completion response (provider-agnostic). */
export type AiCompletionResponse = {
  content: string;
  modelId: string;
  providerId: AiProviderType;
  usage?: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  finishReason?: string;
  latencyMs?: number;
};

/** Embedding request. */
export type AiEmbeddingRequest = {
  input: string | string[];
  modelId?: string;
};

/** Embedding response. */
export type AiEmbeddingResponse = {
  embeddings: number[][];
  modelId: string;
  providerId: AiProviderType;
  dimensions: number;
};

/** Provider health status. */
export type AiProviderHealth = {
  providerId: AiProviderType;
  available: boolean;
  latencyMs?: number;
  lastCheckedAt: string;
  message?: string;
};

/**
 * AI provider interface — implemented by OpenAI, Anthropic, Gemini, Azure, Local, Stub.
 * No LLM calls in stub implementations.
 */
export interface IAiProvider {
  readonly providerId: AiProviderType;
  readonly config: AiProviderConfig;

  isAvailable(): Promise<boolean>;
  getHealth(): Promise<AiProviderHealth>;
  supportsCapability(capability: AiModelCapability): boolean;
  getModels(): AiModelDescriptor[];

  /** Text completion — stub returns placeholder. */
  complete(
    request: AiCompletionRequest
  ): Promise<AiProcessingServiceResult<AiCompletionResponse>>;

  /** Embeddings — stub returns empty vectors. */
  embed(
    request: AiEmbeddingRequest
  ): Promise<AiProcessingServiceResult<AiEmbeddingResponse>>;
}

/** Provider registry for routing requests to the correct provider. */
export interface IAiProviderRegistry {
  register(provider: IAiProvider): void;
  unregister(providerId: AiProviderType): void;
  get(providerId: AiProviderType): IAiProvider | undefined;
  getDefault(): IAiProvider;
  list(): IAiProvider[];
  resolveForCapability(capability: AiModelCapability): IAiProvider;
  getHealthAll(): Promise<AiProviderHealth[]>;
}
