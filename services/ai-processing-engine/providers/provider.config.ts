/**
 * AI Processing Engine — provider configurations.
 */

import type { AiProviderConfig } from "@/types/ai-processing-engine";
import { AiModelCapability, AiProviderType } from "@/types/ai-processing-engine";

const BASE_CAPABILITIES = [
  AiModelCapability.TEXT_GENERATION,
  AiModelCapability.SUMMARIZATION,
  AiModelCapability.CLASSIFICATION,
  AiModelCapability.STRUCTURED_OUTPUT,
] as const;

export const STUB_PROVIDER_CONFIG: AiProviderConfig = {
  providerId: AiProviderType.STUB,
  displayName: "Stub Provider",
  defaultModel: "stub-v1",
  supportedCapabilities: [...BASE_CAPABILITIES, AiModelCapability.EMBEDDINGS],
  supportedModels: [
    {
      modelId: "stub-v1",
      displayName: "Stub Model v1",
      capabilities: [...BASE_CAPABILITIES, AiModelCapability.EMBEDDINGS],
    },
  ],
  enabled: true,
};

export const OPENAI_PROVIDER_CONFIG: AiProviderConfig = {
  providerId: AiProviderType.OPENAI,
  displayName: "OpenAI",
  apiKeyEnvVar: "OPENAI_API_KEY",
  defaultModel: "gpt-4o",
  supportedCapabilities: [
    ...BASE_CAPABILITIES,
    AiModelCapability.EMBEDDINGS,
    AiModelCapability.TRANSLATION,
    AiModelCapability.QUESTION_ANSWERING,
  ],
  supportedModels: [
    {
      modelId: "gpt-4o",
      displayName: "GPT-4o",
      capabilities: [...BASE_CAPABILITIES, AiModelCapability.TRANSLATION],
      maxContextTokens: 128000,
    },
    {
      modelId: "text-embedding-3-small",
      displayName: "Text Embedding 3 Small",
      capabilities: [AiModelCapability.EMBEDDINGS],
    },
  ],
  enabled: false,
};

export const ANTHROPIC_PROVIDER_CONFIG: AiProviderConfig = {
  providerId: AiProviderType.ANTHROPIC,
  displayName: "Anthropic",
  apiKeyEnvVar: "ANTHROPIC_API_KEY",
  defaultModel: "claude-3-5-sonnet",
  supportedCapabilities: [
    ...BASE_CAPABILITIES,
    AiModelCapability.TRANSLATION,
    AiModelCapability.QUESTION_ANSWERING,
  ],
  supportedModels: [
    {
      modelId: "claude-3-5-sonnet",
      displayName: "Claude 3.5 Sonnet",
      capabilities: [...BASE_CAPABILITIES, AiModelCapability.TRANSLATION],
      maxContextTokens: 200000,
    },
  ],
  enabled: false,
};

export const GEMINI_PROVIDER_CONFIG: AiProviderConfig = {
  providerId: AiProviderType.GOOGLE_GEMINI,
  displayName: "Google Gemini",
  apiKeyEnvVar: "GEMINI_API_KEY",
  defaultModel: "gemini-1.5-pro",
  supportedCapabilities: [
    ...BASE_CAPABILITIES,
    AiModelCapability.EMBEDDINGS,
    AiModelCapability.TRANSLATION,
  ],
  supportedModels: [
    {
      modelId: "gemini-1.5-pro",
      displayName: "Gemini 1.5 Pro",
      capabilities: [...BASE_CAPABILITIES, AiModelCapability.TRANSLATION],
    },
  ],
  enabled: false,
};

export const AZURE_OPENAI_PROVIDER_CONFIG: AiProviderConfig = {
  providerId: AiProviderType.AZURE_OPENAI,
  displayName: "Azure OpenAI",
  apiKeyEnvVar: "AZURE_OPENAI_API_KEY",
  baseUrl: process.env.AZURE_OPENAI_ENDPOINT,
  defaultModel: "gpt-4o",
  supportedCapabilities: [
    ...BASE_CAPABILITIES,
    AiModelCapability.EMBEDDINGS,
    AiModelCapability.TRANSLATION,
  ],
  supportedModels: [
    {
      modelId: "gpt-4o",
      displayName: "Azure GPT-4o",
      capabilities: [...BASE_CAPABILITIES, AiModelCapability.TRANSLATION],
    },
  ],
  enabled: false,
};

export const LOCAL_PROVIDER_CONFIG: AiProviderConfig = {
  providerId: AiProviderType.LOCAL,
  displayName: "Local Models",
  baseUrl: "http://localhost:11434",
  defaultModel: "llama3",
  supportedCapabilities: [...BASE_CAPABILITIES],
  supportedModels: [
    {
      modelId: "llama3",
      displayName: "Llama 3",
      capabilities: [...BASE_CAPABILITIES],
    },
  ],
  enabled: false,
};
