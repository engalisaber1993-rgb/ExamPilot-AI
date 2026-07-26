import { NextResponse } from "next/server";
import { z } from "zod";

import { extractRequestContext } from "@/lib/auth/request-context";
import { identityResponse, requireAuthenticatedSession } from "@/lib/auth/api-helpers";
import { identityPlatform } from "@/services/identity-platform";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const auth = await requireAuthenticatedSession();
    if ("error" in auth) {
      return auth.error;
    }

    const result = await identityPlatform.mfa.setup(auth.session.userId);
    return identityResponse(result);
  } catch {
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}

const disableSchema = z.object({
  code: z.string().min(6).max(16),
});

export async function DELETE(request: Request) {
  try {
    const auth = await requireAuthenticatedSession();
    if ("error" in auth) {
      return auth.error;
    }

    const body = await request.json();
    const parsed = disableSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }

    const context = extractRequestContext(request);
    const result = await identityPlatform.mfa.disable(
      auth.session.userId,
      parsed.data.code,
      context
    );
    return identityResponse(result);
  } catch {
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
