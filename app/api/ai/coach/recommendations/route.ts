import { NextResponse } from "next/server";
import { z } from "zod";

import { getSessionContext } from "@/lib/auth/session";
import { DEFAULT_USER_ID } from "@/lib/constants/demo-user";
import { env } from "@/config/env";
import { aiService } from "@/services/ai/ai.service";

export const dynamic = "force-dynamic";

const coachRequestSchema = z.object({
  certificationId: z.string().optional(),
  temperature: z.number().min(0).max(2).optional(),
  maxTokens: z.number().int().min(1).max(16384).optional(),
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

    const body: unknown = await request.json().catch(() => ({}));
    const parsed = coachRequestSchema.safeParse(body);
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

    const result = await aiService.getCoachRecommendations({
      userId,
      certificationId: parsed.data.certificationId,
      temperature: parsed.data.temperature,
      maxTokens: parsed.data.maxTokens,
    });

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.message, code: result.error.code },
        { status: 503 }
      );
    }

    return NextResponse.json(result.data);
  } catch {
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
