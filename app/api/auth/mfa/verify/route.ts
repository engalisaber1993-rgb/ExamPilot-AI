import { NextResponse } from "next/server";
import { z } from "zod";

import { extractRequestContext } from "@/lib/auth/request-context";
import { identityResponse, requireAuthenticatedSession } from "@/lib/auth/api-helpers";
import { identityPlatform } from "@/services/identity-platform";

export const dynamic = "force-dynamic";

const verifySchema = z.object({
  code: z.string().min(6).max(16),
});

export async function POST(request: Request) {
  try {
    const auth = await requireAuthenticatedSession();
    if ("error" in auth) {
      return auth.error;
    }

    const body = await request.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }

    const context = extractRequestContext(request);
    const result = await identityPlatform.mfa.confirmSetup(
      auth.session.userId,
      parsed.data.code
    );

    if (result.success) {
      await identityPlatform.auditLogs.record({
        actorId: auth.session.userId,
        action: "UPDATE",
        resourceType: "mfa_credential",
        resourceId: auth.session.userId,
        context,
      });
    }

    return identityResponse(result);
  } catch {
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const auth = await requireAuthenticatedSession();
    if ("error" in auth) {
      return auth.error;
    }

    const body = await request.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }

    const result = await identityPlatform.mfa.verify(auth.session.userId, parsed.data.code);
    return identityResponse(result);
  } catch {
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
