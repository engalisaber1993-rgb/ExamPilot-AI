/**
 * OpenAI GPT provider adapter.
 */

import { env } from "@/config/env";
import type {
  AICompletionOptions,
  AICompletionResult,
  AIProviderConfig,
  AIProviderHealth,
  AIStreamChunk,
  IAIProvider,
} from "@/types/ai-engine";
import { AIProviderId } from "@/types/ai-engine";

import {
  buildCompletionResult,
  buildOpenAiMessages,
  createStreamChunk,
  DEFAULT_MAX_TOKENS,
  DEFAULT_TEMPERATURE,
  DEFAULT_TIMEOUT_MS,
  extractOpenAiDelta,
  fetchWithTimeout,
  normalizeUsage,
  parseSseLines,
  readErrorBody,
  withRetry,
} from "./provider-utils";

const OPENAI_BASE_URL = "https://api.openai.com/v1";

export class OpenAIProvider implements IAIProvider {
  readonly providerId = AIProviderId.OPENAI;

  readonly config: AIProviderConfig = {
    providerId: AIProviderId.OPENAI,
    displayName: "OpenAI GPT",
    defaultModel: "gpt-4o",
    maxTokens: DEFAULT_MAX_TOKENS,
    timeoutMs: DEFAULT_TIMEOUT_MS,
    enabled: Boolean(env.openaiApiKey),
  };

  async isAvailable(): Promise<boolean> {
    return Boolean(env.openaiApiKey);
  }

  async getHealth(): Promise<AIProviderHealth> {
    const available = await this.isAvailable();
    return {
      providerId: this.providerId,
      available,
      lastCheckedAt: new Date().toISOString(),
      message: available ? "OpenAI API key configured" : "OPENAI_API_KEY not set",
    };
  }

  async complete(options: AICompletionOptions): Promise<AICompletionResult> {
    const apiKey = env.openaiApiKey;
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY is not configured");
    }

    const modelId = options.modelId ?? this.config.defaultModel;
    const startedAt = Date.now();

    return withRetry(async () => {
      const response = await fetchWithTimeout(
        `${OPENAI_BASE_URL}/chat/completions`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: modelId,
            messages: buildOpenAiMessages(options),
            temperature: options.temperature ?? DEFAULT_TEMPERATURE,
            max_tokens: options.maxTokens ?? this.config.maxTokens,
          }),
        },
        this.config.timeoutMs
      );

      if (!response.ok) {
        const body = await readErrorBody(response);
        throw new Error(`OpenAI API error (${response.status}): ${body}`);
      }

      const data = (await response.json()) as {
        choices?: Array<{ message?: { content?: string }; finish_reason?: string }>;
        usage?: { prompt_tokens?: number; completion_tokens?: number; total_tokens?: number };
      };

      const content = data.choices?.[0]?.message?.content ?? "";
      return buildCompletionResult({
        content,
        modelId,
        providerId: this.providerId,
        usage: normalizeUsage({
          promptTokens: data.usage?.prompt_tokens ?? 0,
          completionTokens: data.usage?.completion_tokens ?? 0,
          totalTokens: data.usage?.total_tokens ?? 0,
        }),
        finishReason: data.choices?.[0]?.finish_reason,
        startedAt,
      });
    });
  }

  async *stream(
    options: AICompletionOptions
  ): AsyncGenerator<AIStreamChunk, AICompletionResult> {
    const apiKey = env.openaiApiKey;
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY is not configured");
    }

    const modelId = options.modelId ?? this.config.defaultModel;
    const startedAt = Date.now();

    const response = await fetchWithTimeout(
      `${OPENAI_BASE_URL}/chat/completions`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: modelId,
          messages: buildOpenAiMessages(options),
          temperature: options.temperature ?? DEFAULT_TEMPERATURE,
          max_tokens: options.maxTokens ?? this.config.maxTokens,
          stream: true,
        }),
      },
      this.config.timeoutMs
    );

    if (!response.ok) {
      const body = await readErrorBody(response);
      throw new Error(`OpenAI stream error (${response.status}): ${body}`);
    }

    if (!response.body) {
      throw new Error("OpenAI stream response has no body");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let fullContent = "";

    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }

      buffer += decoder.decode(value, { stream: true });
      const { lines, remainder } = parseSseLines(buffer);
      buffer = remainder;

      for (const line of lines) {
        const delta = extractOpenAiDelta(line);
        if (delta) {
          fullContent += delta;
          yield createStreamChunk(delta, false);
        }
      }
    }

    yield createStreamChunk("", true);

    return buildCompletionResult({
      content: fullContent,
      modelId,
      providerId: this.providerId,
      finishReason: "stop",
      startedAt,
    });
  }
}

export function createOpenAIProvider(): OpenAIProvider {
  return new OpenAIProvider();
}
