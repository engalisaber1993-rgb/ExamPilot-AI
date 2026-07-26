import { NextResponse } from "next/server";
import { z } from "zod";

import { extractRequestContext } from "@/lib/auth/request-context";
import { identityResponse } from "@/lib/auth/api-helpers";
import { identityPlatform } from "@/services/identity-platform";

export const dynamic = "force-dynamic";

const confirmSchema = z.object({
  token: z.string().min(1),
  password: z.string().min(8),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = confirmSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }

    const context = extractRequestContext(request);
    const result = await identityPlatform.passwordReset.confirmReset(
      parsed.data.token,
      parsed.data.password,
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
