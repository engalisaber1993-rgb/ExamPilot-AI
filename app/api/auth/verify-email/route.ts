import { NextResponse } from "next/server";
import { z } from "zod";

import { extractRequestContext } from "@/lib/auth/request-context";
import { getRequestSearchParams, identityResponse } from "@/lib/auth/api-helpers";
import { identityPlatform } from "@/services/identity-platform";

export const dynamic = "force-dynamic";

const verifySchema = z.object({
  token: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = verifySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }

    const context = extractRequestContext(request);
    const result = await identityPlatform.emailVerification.verify(
      parsed.data.token,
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

export async function GET(request: Request) {
  const token = getRequestSearchParams(request).get("token");
  if (!token) {
    return NextResponse.json(
      { error: "Token is required", code: "VALIDATION_ERROR" },
      { status: 400 }
    );
  }

  const context = extractRequestContext(request);
  const result = await identityPlatform.emailVerification.verify(token, context);
  return identityResponse(result);
}
