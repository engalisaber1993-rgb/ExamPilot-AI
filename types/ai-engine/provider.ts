import type { AIProviderId } from "./enums";

/** Chat message role for LLM conversations. */
export type AIChatRole = "system" | "user" | "assistant";

/** Single message in a conversation. */
export type AIChatMessage = {
  role: AIChatRole;
  content: string;
};

/** Certification and learner context injected into prompts. */
export type AICertificationContext = {
  certificationId?: string;
  certificationName?: string;
  topicId?: string;
  topicName?: string;
  domainName?: string;
  readinessScore?: number;
  weakTopics?: string[];
  examDate?: string;
};

/** Provider-agnostic completion options. */
export type AICompletionOptions = {
  messages: AIChatMessage[];
  systemPrompt?: string;
  temperature?: number;
  maxTokens?: number;
  modelId?: string;
  certificationContext?: AICertificationContext;
};

/** Token usage metadata from provider responses. */
export type AITokenUsage = {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
};

/** Non-streaming completion result. */
export type AICompletionResult = {
  content: string;
  modelId: string;
  providerId: AIProviderId;
  usage?: AITokenUsage;
  finishReason?: string;
  latencyMs?: number;
};

/** Streaming chunk emitted during token generation. */
export type AIStreamChunk = {
  content: string;
  done: boolean;
};

/** Provider configuration snapshot. */
export type AIProviderConfig = {
  providerId: AIProviderId;
  displayName: string;
  defaultModel: string;
  maxTokens: number;
  timeoutMs: number;
  enabled: boolean;
};

/** Provider health status. */
export type AIProviderHealth = {
  providerId: AIProviderId;
  available: boolean;
  lastCheckedAt: string;
  message?: string;
};

/**
 * Core LLM provider interface — implemented by OpenAI, Gemini, and Claude adapters.
 */
export interface IAIProvider {
  readonly providerId: AIProviderId;
  readonly config: AIProviderConfig;

  isAvailable(): Promise<boolean>;
  getHealth(): Promise<AIProviderHealth>;

  /** Non-streaming text completion. */
  complete(options: AICompletionOptions): Promise<AICompletionResult>;

  /** Streaming text completion — yields chunks, returns final result. */
  stream(
    options: AICompletionOptions
  ): AsyncGenerator<AIStreamChunk, AICompletionResult>;
}
