/**
 * Google Gemini provider adapter.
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
  buildGeminiContents,
  createStreamChunk,
  DEFAULT_MAX_TOKENS,
  DEFAULT_TEMPERATURE,
  DEFAULT_TIMEOUT_MS,
  extractGeminiDelta,
  fetchWithTimeout,
  parseSseLines,
  readErrorBody,
  withRetry,
} from "./provider-utils";

const GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta";

export class GeminiProvider implements IAIProvider {
  readonly providerId = AIProviderId.GEMINI;

  readonly config: AIProviderConfig = {
    providerId: AIProviderId.GEMINI,
    displayName: "Google Gemini",
    defaultModel: "gemini-1.5-pro",
    maxTokens: DEFAULT_MAX_TOKENS,
    timeoutMs: DEFAULT_TIMEOUT_MS,
    enabled: Boolean(env.geminiApiKey),
  };

  async isAvailable(): Promise<boolean> {
    return Boolean(env.geminiApiKey);
  }

  async getHealth(): Promise<AIProviderHealth> {
    const available = await this.isAvailable();
    return {
      providerId: this.providerId,
      available,
      lastCheckedAt: new Date().toISOString(),
      message: available ? "Gemini API key configured" : "GEMINI_API_KEY not set",
    };
  }

  async complete(options: AICompletionOptions): Promise<AICompletionResult> {
    const apiKey = env.geminiApiKey;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not configured");
    }

    const modelId = options.modelId ?? this.config.defaultModel;
    const startedAt = Date.now();

    return withRetry(async () => {
      const url = `${GEMINI_BASE_URL}/models/${modelId}:generateContent?key=${encodeURIComponent(apiKey)}`;
      const response = await fetchWithTimeout(
        url,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: buildGeminiContents(options),
            generationConfig: {
              temperature: options.temperature ?? DEFAULT_TEMPERATURE,
              maxOutputTokens: options.maxTokens ?? this.config.maxTokens,
            },
          }),
        },
        this.config.timeoutMs
      );

      if (!response.ok) {
        const body = await readErrorBody(response);
        throw new Error(`Gemini API error (${response.status}): ${body}`);
      }

      const data = (await response.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        usageMetadata?: {
          promptTokenCount?: number;
          candidatesTokenCount?: number;
          totalTokenCount?: number;
        };
      };

      const content = extractGeminiDelta(data) ?? "";

      return buildCompletionResult({
        content,
        modelId,
        providerId: this.providerId,
        usage: data.usageMetadata
          ? {
              promptTokens: data.usageMetadata.promptTokenCount ?? 0,
              completionTokens: data.usageMetadata.candidatesTokenCount ?? 0,
              totalTokens: data.usageMetadata.totalTokenCount ?? 0,
            }
          : undefined,
        finishReason: "stop",
        startedAt,
      });
    });
  }

  async *stream(
    options: AICompletionOptions
  ): AsyncGenerator<AIStreamChunk, AICompletionResult> {
    const apiKey = env.geminiApiKey;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not configured");
    }

    const modelId = options.modelId ?? this.config.defaultModel;
    const startedAt = Date.now();

    const url = `${GEMINI_BASE_URL}/models/${modelId}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`;
    const response = await fetchWithTimeout(
      url,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: buildGeminiContents(options),
          generationConfig: {
            temperature: options.temperature ?? DEFAULT_TEMPERATURE,
            maxOutputTokens: options.maxTokens ?? this.config.maxTokens,
          },
        }),
      },
      this.config.timeoutMs
    );

    if (!response.ok) {
      const body = await readErrorBody(response);
      throw new Error(`Gemini stream error (${response.status}): ${body}`);
    }

    if (!response.body) {
      throw new Error("Gemini stream response has no body");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let fullContent = "";
    let previousLength = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) {
        break;
      }

      buffer += decoder.decode(value, { stream: true });
      const { lines, remainder } = parseSseLines(buffer);
      buffer = remainder;

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) {
          continue;
        }
        const payload = trimmed.slice(5).trim();
        try {
          const parsed = JSON.parse(payload) as {
            candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
          };
          const text = extractGeminiDelta(parsed);
          if (text && text.length > previousLength) {
            const delta = text.slice(previousLength);
            previousLength = text.length;
            fullContent = text;
            yield createStreamChunk(delta, false);
          }
        } catch {
          // skip malformed SSE chunks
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

export function createGeminiProvider(): GeminiProvider {
  return new GeminiProvider();
}
