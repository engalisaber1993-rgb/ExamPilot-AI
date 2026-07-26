/**
 * Shared HTTP utilities for LLM provider adapters.
 */

import type {
  AIChatMessage,
  AICompletionOptions,
  AICompletionResult,
  AIStreamChunk,
  AITokenUsage,
} from "@/types/ai-engine";
import { AIProviderId } from "@/types/ai-engine";

export const DEFAULT_TIMEOUT_MS = 60_000;
export const DEFAULT_MAX_TOKENS = 4096;
export const DEFAULT_TEMPERATURE = 0.7;
export const DEFAULT_RETRY_ATTEMPTS = 3;
export const DEFAULT_RETRY_DELAY_MS = 500;

export type ProviderHttpError = {
  status: number;
  message: string;
  body?: string;
};

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function mergeMessages(
  systemPrompt: string | undefined,
  messages: AIChatMessage[]
): AIChatMessage[] {
  const filtered = messages.filter((m) => m.role !== "system");
  if (!systemPrompt) {
    return filtered;
  }
  return [{ role: "system", content: systemPrompt }, ...filtered];
}

export function buildOpenAiMessages(
  options: AICompletionOptions
): Array<{ role: string; content: string }> {
  return mergeMessages(options.systemPrompt, options.messages).map((m) => ({
    role: m.role,
    content: m.content,
  }));
}

export function buildAnthropicMessages(
  options: AICompletionOptions
): Array<{ role: "user" | "assistant"; content: string }> {
  return options.messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
      content: m.content,
    }));
}

export function buildGeminiContents(
  options: AICompletionOptions
): Array<{ role: string; parts: Array<{ text: string }> }> {
  const merged = mergeMessages(options.systemPrompt, options.messages);
  return merged.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));
}

export async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

export async function readErrorBody(response: Response): Promise<string> {
  try {
    return await response.text();
  } catch {
    return "";
  }
}

export function parseSseLines(buffer: string): { lines: string[]; remainder: string } {
  const parts = buffer.split("\n");
  const remainder = parts.pop() ?? "";
  return { lines: parts, remainder };
}

export function extractOpenAiDelta(line: string): string | null {
  const trimmed = line.trim();
  if (!trimmed.startsWith("data:")) {
    return null;
  }
  const payload = trimmed.slice(5).trim();
  if (payload === "[DONE]") {
    return null;
  }
  try {
    const parsed = JSON.parse(payload) as {
      choices?: Array<{ delta?: { content?: string } }>;
    };
    return parsed.choices?.[0]?.delta?.content ?? null;
  } catch {
    return null;
  }
}

export function extractAnthropicDelta(line: string): string | null {
  const trimmed = line.trim();
  if (!trimmed.startsWith("data:")) {
    return null;
  }
  const payload = trimmed.slice(5).trim();
  try {
    const parsed = JSON.parse(payload) as {
      type?: string;
      delta?: { type?: string; text?: string };
    };
    if (parsed.type === "content_block_delta" && parsed.delta?.text) {
      return parsed.delta.text;
    }
    return null;
  } catch {
    return null;
  }
}

export function extractGeminiDelta(parsed: {
  candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
}): string | null {
  return parsed.candidates?.[0]?.content?.parts?.[0]?.text ?? null;
}

export function normalizeUsage(
  usage: Partial<AITokenUsage> | undefined
): AITokenUsage | undefined {
  if (!usage) {
    return undefined;
  }
  const promptTokens = usage.promptTokens ?? 0;
  const completionTokens = usage.completionTokens ?? 0;
  return {
    promptTokens,
    completionTokens,
    totalTokens: usage.totalTokens ?? promptTokens + completionTokens,
  };
}

export async function withRetry<T>(
  fn: () => Promise<T>,
  attempts = DEFAULT_RETRY_ATTEMPTS,
  delayMs = DEFAULT_RETRY_DELAY_MS
): Promise<T> {
  let lastError: unknown;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (attempt < attempts) {
        await sleep(delayMs * attempt);
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}

export function createStreamChunk(content: string, done: boolean): AIStreamChunk {
  return { content, done };
}

export function buildCompletionResult(params: {
  content: string;
  modelId: string;
  providerId: AIProviderId;
  usage?: AITokenUsage;
  finishReason?: string;
  startedAt: number;
}): AICompletionResult {
  return {
    content: params.content,
    modelId: params.modelId,
    providerId: params.providerId,
    usage: params.usage,
    finishReason: params.finishReason,
    latencyMs: Date.now() - params.startedAt,
  };
}
