/**
 * AI conversation repository — Prisma-backed persistence.
 */

import { prisma } from "@/lib/db/prisma";
import type { Prisma } from "@/lib/generated/prisma";
import { AIMessageRole, AIConversationContext } from "@/lib/generated/prisma";
import { asJsonValue } from "../base/utils";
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

function toRecord(value: Prisma.JsonValue | null): Record<string, unknown> | undefined {
  if (value === null || value === undefined) {
    return undefined;
  }
  if (typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return undefined;
}

function mapConversation(row: {
  id: string;
  userId: string;
  context: AIConversationContext;
  contextId: string | null;
  title: string | null;
  metadata: Prisma.JsonValue | null;
  createdAt: Date;
  updatedAt: Date;
}): AIConversation {
  return {
    id: row.id,
    userId: row.userId,
    context: row.context,
    contextId: row.contextId ?? undefined,
    title: row.title ?? undefined,
    metadata: toRecord(row.metadata),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function mapMessage(row: {
  id: string;
  conversationId: string;
  role: AIMessageRole;
  content: string;
  tokenCount: number | null;
  model: string | null;
  metadata: Prisma.JsonValue | null;
  createdAt: Date;
}): AIConversationMessage {
  return {
    id: row.id,
    conversationId: row.conversationId,
    role: row.role,
    content: row.content,
    tokenCount: row.tokenCount ?? undefined,
    model: row.model ?? undefined,
    metadata: toRecord(row.metadata),
    createdAt: row.createdAt.toISOString(),
  };
}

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

export const prismaConversationRepository: IAIConversationRepository = {
  async createConversation(input: CreateConversationInput) {
    try {
      const row = await prisma.aIConversation.create({
        data: {
          userId: input.userId,
          context: input.context ?? AIConversationContext.GENERAL,
          contextId: input.contextId ?? null,
          title: input.title ?? null,
          metadata: input.metadata ? asJsonValue(input.metadata) : undefined,
        },
      });
      return success(mapConversation(row));
    } catch (error) {
      return failure(
        AIEngineErrorCode.PROVIDER_ERROR,
        error instanceof Error ? error.message : "Failed to create conversation"
      );
    }
  },

  async getConversation(id) {
    try {
      const row = await prisma.aIConversation.findFirst({
        where: { id, deletedAt: null },
      });
      return success(row ? mapConversation(row) : null);
    } catch (error) {
      return failure(
        AIEngineErrorCode.PROVIDER_ERROR,
        error instanceof Error ? error.message : "Failed to load conversation"
      );
    }
  },

  async listConversations(query) {
    try {
      const rows = await prisma.aIConversation.findMany({
        where: {
          userId: query.userId,
          deletedAt: null,
          ...(query.context ? { context: query.context } : {}),
        },
        orderBy: { updatedAt: "desc" },
        take: query.limit ?? 20,
      });
      return success(rows.map(mapConversation));
    } catch (error) {
      return failure(
        AIEngineErrorCode.PROVIDER_ERROR,
        error instanceof Error ? error.message : "Failed to list conversations"
      );
    }
  },

  async appendMessage(input: AppendMessageInput) {
    try {
      const row = await prisma.aIMessage.create({
        data: {
          conversationId: input.conversationId,
          role: input.role,
          content: input.content,
          tokenCount: input.tokenCount ?? null,
          model: input.model ?? null,
          metadata: input.metadata ? asJsonValue(input.metadata) : undefined,
        },
      });

      await prisma.aIConversation.update({
        where: { id: input.conversationId },
        data: { updatedAt: new Date() },
      });

      return success(mapMessage(row));
    } catch (error) {
      return failure(
        AIEngineErrorCode.PROVIDER_ERROR,
        error instanceof Error ? error.message : "Failed to append message"
      );
    }
  },

  async getMessages(conversationId) {
    try {
      const rows = await prisma.aIMessage.findMany({
        where: { conversationId },
        orderBy: { createdAt: "asc" },
      });
      return success(rows.map(mapMessage));
    } catch (error) {
      return failure(
        AIEngineErrorCode.PROVIDER_ERROR,
        error instanceof Error ? error.message : "Failed to load messages"
      );
    }
  },
};
