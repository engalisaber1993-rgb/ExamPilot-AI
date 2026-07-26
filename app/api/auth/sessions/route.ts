import { NextResponse } from "next/server";

import { getRequestSearchParams, identityResponse, requireAuthenticatedSession } from "@/lib/auth/api-helpers";
import { identityPlatform } from "@/services/identity-platform";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const auth = await requireAuthenticatedSession();
    if ("error" in auth) {
      return auth.error;
    }

    const params = getRequestSearchParams(request);
    const page = Number(params.get("page") ?? 1);
    const pageSize = Number(params.get("pageSize") ?? 20);

    const result = await identityPlatform.sessions.listSessions({
      userId: auth.session.userId,
      activeOnly: true,
      page,
      pageSize,
    });
    return identityResponse(result);
  } catch {
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const auth = await requireAuthenticatedSession();
    if ("error" in auth) {
      return auth.error;
    }

    const result = await identityPlatform.sessions.revokeAllSessions(auth.session.userId);
    return identityResponse(result);
  } catch {
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
