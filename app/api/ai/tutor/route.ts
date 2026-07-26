import { NextResponse } from "next/server";
import { z } from "zod";

import { getSessionContext } from "@/lib/auth/session";
import { DEFAULT_USER_ID } from "@/lib/constants/demo-user";
import { env } from "@/config/env";
import { aiEngine } from "@/services/ai-engine";
import { getBcp47Locale } from "@/lib/i18n/locale-config";
import { getServerLocale } from "@/lib/i18n/server-locale";
import { AIPersona } from "@/types/ai-engine";

export const dynamic = "force-dynamic";

const tutorRequestSchema = z.object({
  question: z.string().min(1).max(8000),
  topicId: z.string().optional(),
  certificationId: z.string().optional(),
  conversationId: z.string().uuid().optional(),
  temperature: z.number().min(0).max(2).optional(),
  maxTokens: z.number().int().min(1).max(16384).optional(),
  stream: z.boolean().optional(),
  providerId: z.string().optional(),
});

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

export async function POST(request: Request) {
  try {
    const userId = await resolveUserId();
    if (!userId) {
      return NextResponse.json(
        { error: "Unauthorized", code: "UNAUTHORIZED" },
        { status: 401 }
      );
    }

    const body: unknown = await request.json();
    const parsed = tutorRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Validation failed",
          code: "VALIDATION_FAILED",
          details: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const payload = parsed.data;
    const locale = await getServerLocale();
    const languageCode = getBcp47Locale(locale);

    if (payload.stream) {
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        async start(controller) {
          const generator = aiEngine.streamChat({
            userId,
            persona: AIPersona.TUTOR,
            message: payload.question,
            conversationId: payload.conversationId,
            certificationContext: {
              certificationId: payload.certificationId,
              topicId: payload.topicId,
            },
            temperature: payload.temperature,
            maxTokens: payload.maxTokens,
            providerId: payload.providerId,
            languageCode,
            stream: true,
          });

          let finalResult = await generator.next();
          while (!finalResult.done) {
            const chunk = finalResult.value;
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ content: chunk.content, done: chunk.done })}\n\n`)
            );
            finalResult = await generator.next();
          }

          const response = finalResult.value;
          if (response.success) {
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({
                  done: true,
                  conversationId: response.data.conversationId,
                  messageId: response.data.messageId,
                  providerId: response.data.providerId,
                  modelId: response.data.modelId,
                })}\n\n`
              )
            );
          } else {
            controller.enqueue(
              encoder.encode(
                `data: ${JSON.stringify({ error: response.error.message, code: response.error.code })}\n\n`
              )
            );
          }

          controller.close();
        },
      });

      return new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      });
    }

    const result = await aiEngine.chat({
      userId,
      persona: AIPersona.TUTOR,
      message: payload.question,
      conversationId: payload.conversationId,
      certificationContext: {
        certificationId: payload.certificationId,
        topicId: payload.topicId,
      },
      temperature: payload.temperature,
      maxTokens: payload.maxTokens,
      providerId: payload.providerId,
      languageCode,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.message, code: result.error.code },
        { status: result.error.code === "UNAUTHORIZED" ? 403 : 503 }
      );
    }

    return NextResponse.json({
      role: result.data.role,
      content: result.data.content,
      conversationId: result.data.conversationId,
      messageId: result.data.messageId,
      providerId: result.data.providerId,
      modelId: result.data.modelId,
      usage: result.data.usage,
    });
  } catch {
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
