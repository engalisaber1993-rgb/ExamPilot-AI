import { NextResponse } from "next/server";

import { extractServerRequestContext } from "@/lib/auth/request-context";
import { identityResponse, requireAuthenticatedSession } from "@/lib/auth/api-helpers";
import { identityPlatform } from "@/services/identity-platform";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    const auth = await requireAuthenticatedSession();
    if ("error" in auth) {
      return auth.error;
    }

    const context = await extractServerRequestContext();
    const result = await identityPlatform.emailVerification.sendVerification(
      auth.session.userId,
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
