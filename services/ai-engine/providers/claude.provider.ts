/**
 * Anthropic Claude provider adapter.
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
  buildAnthropicMessages,
  buildCompletionResult,
  createStreamChunk,
  DEFAULT_MAX_TOKENS,
  DEFAULT_TEMPERATURE,
  DEFAULT_TIMEOUT_MS,
  extractAnthropicDelta,
  fetchWithTimeout,
  normalizeUsage,
  parseSseLines,
  readErrorBody,
  withRetry,
} from "./provider-utils";

const ANTHROPIC_BASE_URL = "https://api.anthropic.com/v1";
const ANTHROPIC_VERSION = "2023-06-01";

export class ClaudeProvider implements IAIProvider {
  readonly providerId = AIProviderId.CLAUDE;

  readonly config: AIProviderConfig = {
    providerId: AIProviderId.CLAUDE,
    displayName: "Anthropic Claude",
    defaultModel: "claude-3-5-sonnet-20241022",
    maxTokens: DEFAULT_MAX_TOKENS,
    timeoutMs: DEFAULT_TIMEOUT_MS,
    enabled: Boolean(env.anthropicApiKey),
  };

  async isAvailable(): Promise<boolean> {
    return Boolean(env.anthropicApiKey);
  }

  async getHealth(): Promise<AIProviderHealth> {
    const available = await this.isAvailable();
    return {
      providerId: this.providerId,
      available,
      lastCheckedAt: new Date().toISOString(),
      message: available
        ? "Anthropic API key configured"
        : "ANTHROPIC_API_KEY not set",
    };
  }

  async complete(options: AICompletionOptions): Promise<AICompletionResult> {
    const apiKey = env.anthropicApiKey;
    if (!apiKey) {
      throw new Error("ANTHROPIC_API_KEY is not configured");
    }

    const modelId = options.modelId ?? this.config.defaultModel;
    const startedAt = Date.now();

    return withRetry(async () => {
      const response = await fetchWithTimeout(
        `${ANTHROPIC_BASE_URL}/messages`,
        {
          method: "POST",
          headers: {
            "x-api-key": apiKey,
            "anthropic-version": ANTHROPIC_VERSION,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: modelId,
            system: options.systemPrompt,
            messages: buildAnthropicMessages(options),
            temperature: options.temperature ?? DEFAULT_TEMPERATURE,
            max_tokens: options.maxTokens ?? this.config.maxTokens,
          }),
        },
        this.config.timeoutMs
      );

      if (!response.ok) {
        const body = await readErrorBody(response);
        throw new Error(`Anthropic API error (${response.status}): ${body}`);
      }

      const data = (await response.json()) as {
        content?: Array<{ type?: string; text?: string }>;
        usage?: { input_tokens?: number; output_tokens?: number };
        stop_reason?: string;
      };

      const content =
        data.content?.find((block) => block.type === "text")?.text ?? "";

      return buildCompletionResult({
        content,
        modelId,
        providerId: this.providerId,
        usage: normalizeUsage({
          promptTokens: data.usage?.input_tokens ?? 0,
          completionTokens: data.usage?.output_tokens ?? 0,
          totalTokens:
            (data.usage?.input_tokens ?? 0) + (data.usage?.output_tokens ?? 0),
        }),
        finishReason: data.stop_reason,
        startedAt,
      });
    });
  }

  async *stream(
    options: AICompletionOptions
  ): AsyncGenerator<AIStreamChunk, AICompletionResult> {
    const apiKey = env.anthropicApiKey;
    if (!apiKey) {
      throw new Error("ANTHROPIC_API_KEY is not configured");
    }

    const modelId = options.modelId ?? this.config.defaultModel;
    const startedAt = Date.now();

    const response = await fetchWithTimeout(
      `${ANTHROPIC_BASE_URL}/messages`,
      {
        method: "POST",
        headers: {
          "x-api-key": apiKey,
          "anthropic-version": ANTHROPIC_VERSION,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: modelId,
          system: options.systemPrompt,
          messages: buildAnthropicMessages(options),
          temperature: options.temperature ?? DEFAULT_TEMPERATURE,
          max_tokens: options.maxTokens ?? this.config.maxTokens,
          stream: true,
        }),
      },
      this.config.timeoutMs
    );

    if (!response.ok) {
      const body = await readErrorBody(response);
      throw new Error(`Anthropic stream error (${response.status}): ${body}`);
    }

    if (!response.body) {
      throw new Error("Anthropic stream response has no body");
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
        const delta = extractAnthropicDelta(line);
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
      finishReason: "end_turn",
      startedAt,
    });
  }
}

export function createClaudeProvider(): ClaudeProvider {
  return new ClaudeProvider();
}
