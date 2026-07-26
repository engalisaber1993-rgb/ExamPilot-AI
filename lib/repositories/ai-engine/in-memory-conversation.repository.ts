/**
 * In-memory AI conversation repository — used when DB is unavailable.
 */

import { randomUUID } from "crypto";

import { AIConversationContext, AIMessageRole } from "@/lib/generated/prisma";
import type {
  AIConversation,
  AIConversationMessage,
  AppendMessageInput,
  CreateConversationInput,
  IAIConversationRepository,
  ListConversationsQuery,
} from "@/types/ai-engine";
import { AIEngineErrorCode } from "@/types/ai-engine";
import type { AIEngineServiceResult } from "@/types/ai-engine";

function success<T>(data: T): AIEngineServiceResult<T> {
  return { success: true, data };
}

function failure(message: string): AIEngineServiceResult<never> {
  return {
    success: false,
    error: { code: AIEngineErrorCode.CONVERSATION_NOT_FOUND, message },
  };
}

export function createInMemoryConversationRepository(): IAIConversationRepository {
  const conversations = new Map<string, AIConversation>();
  const messages = new Map<string, AIConversationMessage[]>();

  return {
    async createConversation(input: CreateConversationInput) {
      const now = new Date().toISOString();
      const conversation: AIConversation = {
        id: randomUUID(),
        userId: input.userId,
        context: input.context ?? AIConversationContext.GENERAL,
        contextId: input.contextId,
        title: input.title,
        metadata: input.metadata,
        createdAt: now,
        updatedAt: now,
      };
      conversations.set(conversation.id, conversation);
      messages.set(conversation.id, []);
      return success(conversation);
    },

    async getConversation(id) {
      return success(conversations.get(id) ?? null);
    },

    async listConversations(query: ListConversationsQuery) {
      const items = Array.from(conversations.values())
        .filter((c) => c.userId === query.userId)
        .filter((c) => (query.context ? c.context === query.context : true))
        .sort(
          (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        )
        .slice(0, query.limit ?? 20);
      return success(items);
    },

    async appendMessage(input: AppendMessageInput) {
      const conversation = conversations.get(input.conversationId);
      if (!conversation) {
        return failure("Conversation not found");
      }

      const message: AIConversationMessage = {
        id: randomUUID(),
        conversationId: input.conversationId,
        role: input.role,
        content: input.content,
        tokenCount: input.tokenCount,
        model: input.model,
        metadata: input.metadata,
        createdAt: new Date().toISOString(),
      };

      const list = messages.get(input.conversationId) ?? [];
      list.push(message);
      messages.set(input.conversationId, list);

      conversations.set(input.conversationId, {
        ...conversation,
        updatedAt: new Date().toISOString(),
      });

      return success(message);
    },

    async getMessages(conversationId) {
      return success(messages.get(conversationId) ?? []);
    },
  };
}

export const inMemoryConversationRepository = createInMemoryConversationRepository();
