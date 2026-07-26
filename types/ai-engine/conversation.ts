import type { AIConversationContext, AIMessageRole } from "@/lib/generated/prisma";

/** Domain conversation record (maps to Prisma AIConversation). */
export type AIConversation = {
  id: string;
  userId: string;
  context: AIConversationContext;
  contextId?: string;
  title?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
};

/** Domain message record (maps to Prisma AIMessage). */
export type AIConversationMessage = {
  id: string;
  conversationId: string;
  role: AIMessageRole;
  content: string;
  tokenCount?: number;
  model?: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
};

/** Input for creating a new conversation. */
export type CreateConversationInput = {
  userId: string;
  context?: AIConversationContext;
  contextId?: string;
  title?: string;
  metadata?: Record<string, unknown>;
};

/** Input for appending a message to a conversation. */
export type AppendMessageInput = {
  conversationId: string;
  role: AIMessageRole;
  content: string;
  tokenCount?: number;
  model?: string;
  metadata?: Record<string, unknown>;
};

/** Query for listing user conversations. */
export type ListConversationsQuery = {
  userId: string;
  context?: AIConversationContext;
  limit?: number;
};
