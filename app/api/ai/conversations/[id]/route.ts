import { NextResponse } from "next/server";

import { getSessionContext } from "@/lib/auth/session";
import { DEFAULT_USER_ID } from "@/lib/constants/demo-user";
import { env } from "@/config/env";
import { prismaConversationRepository } from "@/lib/repositories/ai-engine/prisma-conversation.repository";
import { inMemoryConversationRepository } from "@/lib/repositories/ai-engine/in-memory-conversation.repository";

export const dynamic = "force-dynamic";

type RouteContext = {
  params: Promise<{ id: string }>;
};

async function resolveUserId(): Promise<string | null> {
  const session = await getSessionContext();
  if (session?.userId) {
    return session.userId;
  }
  if (!env.authEnforce) {
    return DEFAULT_USER_ID;
  }
  return null;
}

function getRepository() {
  return env.databaseUrl
    ? prismaConversationRepository
    : inMemoryConversationRepository;
}

export async function GET(_request: Request, context: RouteContext) {
  try {
    const userId = await resolveUserId();
    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized", code: "UNAUTHORIZED" },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const repository = getRepository();

    const conversationResult = await repository.getConversation(id);
    if (!conversationResult.success) {
      return NextResponse.json(
        { error: conversationResult.error.message, code: conversationResult.error.code },
        { status: 500 }
      );
    }

    if (!conversationResult.data) {
      return NextResponse.json(
        { error: "Conversation not found", code: "NOT_FOUND" },
        { status: 404 }
      );
    }

    if (conversationResult.data.userId !== userId) {
      return NextResponse.json(
        { error: "Forbidden", code: "FORBIDDEN" },
        { status: 403 }
      );
    }

    const messagesResult = await repository.getMessages(id);
    if (!messagesResult.success) {
      return NextResponse.json(
        { error: messagesResult.error.message, code: messagesResult.error.code },
        { status: 500 }
      );
    }

    return NextResponse.json({
      conversation: conversationResult.data,
      messages: messagesResult.data,
    });
  } catch {
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
