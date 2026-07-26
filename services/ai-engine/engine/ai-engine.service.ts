/**
 * AI Engine — unified LLM orchestration for Tutor, Mentor, and Coach.
 */

import { env } from "@/config/env";
import { prismaConversationRepository } from "@/lib/repositories/ai-engine/prisma-conversation.repository";
import { inMemoryConversationRepository } from "@/lib/repositories/ai-engine/in-memory-conversation.repository";
import { AIMessageRole, AIConversationContext } from "@/lib/generated/prisma";
import type {
  AIChatMessage,
  AIChatRequest,
  AIChatResponse,
  AICoachRequest,
  AIMentorPlanRequest,
  IAiEngine,
  IAIConversationRepository,
  IAIProvider,
} from "@/types/ai-engine";
import { AIPersona, AIEngineErrorCode } from "@/types/ai-engine";
import type { AIEngineServiceResult } from "@/types/ai-engine";

import { ProviderFactory } from "../providers/provider.factory";
import { aiBrainRouter, type RoutedChatRequest } from "../router/ai-brain-router";

export type AiEngineDependencies = {
  conversationRepository?: IAIConversationRepository;
};

function success<T>(data: T): AIEngineServiceResult<T> {
  return { success: true, data };
}

function failure(
  code: AIEngineErrorCode | string,
  message: string,
  details?: Record<string, unknown>
): AIEngineServiceResult<never> {
  return { success: false, error: { code, message, details } };
}

function resolveRepository(
  override?: IAIConversationRepository
): IAIConversationRepository {
  if (override) {
    return override;
  }
  return env.databaseUrl
    ? prismaConversationRepository
    : inMemoryConversationRepository;
}

function toChatRole(role: AIMessageRole): AIChatMessage["role"] {
  if (role === AIMessageRole.ASSISTANT) {
    return "assistant";
  }
  if (role === AIMessageRole.SYSTEM) {
    return "system";
  }
  return "user";
}

async function executeWithFallback(
  routed: RoutedChatRequest,
  explicitProviderId?: string
): Promise<{ provider: IAIProvider; result: Awaited<ReturnType<IAIProvider["complete"]>> }> {
  const chain = await ProviderFactory.getFallbackChain(explicitProviderId ?? routed.providerId);

  if (chain.length === 0) {
    throw new Error(
      "No LLM providers available. Configure OPENAI_API_KEY, GEMINI_API_KEY, or ANTHROPIC_API_KEY."
    );
  }

  let lastError: Error | null = null;

  for (const provider of chain) {
    try {
      const result = await provider.complete({
        messages: routed.messages,
        systemPrompt: routed.systemPrompt,
        temperature: routed.temperature,
        maxTokens: routed.maxTokens,
        certificationContext: routed.certificationContext,
      });
      return { provider, result };
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
    }
  }

  throw lastError ?? new Error("All LLM providers failed");
}

async function* executeStreamWithFallback(
  routed: RoutedChatRequest,
  explicitProviderId?: string
): AsyncGenerator<
  import("@/types/ai-engine").AIStreamChunk,
  { provider: IAIProvider; result: Awaited<ReturnType<IAIProvider["complete"]>> }
> {
  const chain = await ProviderFactory.getFallbackChain(explicitProviderId ?? routed.providerId);

  if (chain.length === 0) {
    throw new Error(
      "No LLM providers available. Configure OPENAI_API_KEY, GEMINI_API_KEY, or ANTHROPIC_API_KEY."
    );
  }

  let lastError: Error | null = null;

  for (const provider of chain) {
    try {
      const generator = provider.stream({
        messages: routed.messages,
        systemPrompt: routed.systemPrompt,
        temperature: routed.temperature,
        maxTokens: routed.maxTokens,
        certificationContext: routed.certificationContext,
      });

      let result = await generator.next();
      while (!result.done) {
        yield result.value;
        result = await generator.next();
      }

      return { provider, result: result.value };
    } catch (error) {
      lastError = error instanceof Error ? error : new Error(String(error));
    }
  }

  throw lastError ?? new Error("All LLM providers failed");
}

export function createAiEngine(deps: AiEngineDependencies = {}): IAiEngine {
  const repository = resolveRepository(deps.conversationRepository);

  async function resolveConversation(
    request: AIChatRequest,
    context: AIConversationContext = AIConversationContext.GENERAL
  ) {
    if (request.conversationId) {
      const existing = await repository.getConversation(request.conversationId);
      if (!existing.success) {
        return existing;
      }
      if (!existing.data) {
        return failure(AIEngineErrorCode.CONVERSATION_NOT_FOUND, "Conversation not found");
      }
      if (existing.data.userId !== request.userId) {
        return failure(AIEngineErrorCode.UNAUTHORIZED, "Conversation access denied");
      }
      return success(existing.data);
    }

    return repository.createConversation({
      userId: request.userId,
      context,
      contextId: request.certificationContext?.topicId,
      title: request.message.slice(0, 120),
      metadata: {
        persona: request.persona,
        certificationId: request.certificationContext?.certificationId,
      },
    });
  }

  async function loadHistory(conversationId: string): Promise<AIChatMessage[]> {
    const historyResult = await repository.getMessages(conversationId);
    if (!historyResult.success) {
      return [];
    }
    return historyResult.data.map((message) => ({
      role: toChatRole(message.role),
      content: message.content,
    }));
  }

  async function persistExchange(params: {
    conversationId: string;
    userMessage: string;
    assistantContent: string;
    providerId: string;
    modelId: string;
    usage?: { promptTokens: number; completionTokens: number; totalTokens: number };
  }): Promise<AIEngineServiceResult<AIChatResponse>> {
    await repository.appendMessage({
      conversationId: params.conversationId,
      role: AIMessageRole.USER,
      content: params.userMessage,
    });

    const assistantResult = await repository.appendMessage({
      conversationId: params.conversationId,
      role: AIMessageRole.ASSISTANT,
      content: params.assistantContent,
      model: params.modelId,
      tokenCount: params.usage?.completionTokens,
      metadata: {
        providerId: params.providerId,
        usage: params.usage,
      },
    });

    if (!assistantResult.success) {
      return assistantResult;
    }

    return success({
      role: "assistant",
      content: params.assistantContent,
      conversationId: params.conversationId,
      messageId: assistantResult.data.id,
      providerId: params.providerId,
      modelId: params.modelId,
      usage: params.usage,
    });
  }

  return {
    async chat(request) {
      try {
        const conversationResult = await resolveConversation(request);
        if (!conversationResult.success) {
          return conversationResult;
        }

        const history = await loadHistory(conversationResult.data.id);
        const routed = aiBrainRouter.routeChat({
          ...request,
          conversationId: conversationResult.data.id,
          messages: history,
        });

        const { provider, result } = await executeWithFallback(routed, request.providerId);

        return persistExchange({
          conversationId: conversationResult.data.id,
          userMessage: request.message,
          assistantContent: result.content,
          providerId: provider.providerId,
          modelId: result.modelId,
          usage: result.usage,
        });
      } catch (error) {
        return failure(
          AIEngineErrorCode.RETRY_EXHAUSTED,
          error instanceof Error ? error.message : "Chat request failed"
        );
      }
    },

    async *streamChat(request) {
      try {
        const conversationResult = await resolveConversation(request);
        if (!conversationResult.success) {
          return conversationResult;
        }

        const history = await loadHistory(conversationResult.data.id);
        const routed = aiBrainRouter.routeChat({
          ...request,
          conversationId: conversationResult.data.id,
          messages: history,
        });

        let fullContent = "";
        let providerId = "";
        let modelId = "";

        const streamResult = yield* executeStreamWithFallback(routed, request.providerId);
        fullContent = streamResult.result.content;
        providerId = streamResult.provider.providerId;
        modelId = streamResult.result.modelId;
        const usage = streamResult.result.usage;

        return persistExchange({
          conversationId: conversationResult.data.id,
          userMessage: request.message,
          assistantContent: fullContent,
          providerId,
          modelId,
          usage,
        });
      } catch (error) {
        return failure(
          AIEngineErrorCode.RETRY_EXHAUSTED,
          error instanceof Error ? error.message : "Stream chat failed"
        );
      }
    },

    async generateMentorPlan(request: AIMentorPlanRequest) {
      try {
        const chatRequest: AIChatRequest = {
          userId: request.userId,
          persona: AIPersona.MENTOR,
          message:
            "Generate my personalized weekly study plan based on my current progress and exam timeline.",
          certificationContext: request.certificationContext,
          temperature: request.temperature,
          maxTokens: request.maxTokens,
        };

        const conversationResult = await resolveConversation(
          chatRequest,
          AIConversationContext.STUDY_PLAN
        );
        if (!conversationResult.success) {
          return conversationResult;
        }

        const routed = aiBrainRouter.routeMentorPlan(request);
        const { provider, result } = await executeWithFallback(routed);

        return persistExchange({
          conversationId: conversationResult.data.id,
          userMessage: chatRequest.message,
          assistantContent: result.content,
          providerId: provider.providerId,
          modelId: result.modelId,
          usage: result.usage,
        });
      } catch (error) {
        return failure(
          AIEngineErrorCode.RETRY_EXHAUSTED,
          error instanceof Error ? error.message : "Mentor plan generation failed"
        );
      }
    },

    async generateCoachInsights(request: AICoachRequest) {
      try {
        const chatRequest: AIChatRequest = {
          userId: request.userId,
          persona: AIPersona.COACH,
          message: "Generate today's coaching insights.",
          certificationContext: request.certificationContext,
          temperature: request.temperature,
          maxTokens: request.maxTokens,
        };

        const conversationResult = await resolveConversation(chatRequest);
        if (!conversationResult.success) {
          return conversationResult;
        }

        const routed = aiBrainRouter.routeCoach(request);
        const { provider, result } = await executeWithFallback(routed);

        return persistExchange({
          conversationId: conversationResult.data.id,
          userMessage: chatRequest.message,
          assistantContent: result.content,
          providerId: provider.providerId,
          modelId: result.modelId,
          usage: result.usage,
        });
      } catch (error) {
        return failure(
          AIEngineErrorCode.RETRY_EXHAUSTED,
          error instanceof Error ? error.message : "Coach insight generation failed"
        );
      }
    },
  };
}

export const aiEngine = createAiEngine();
