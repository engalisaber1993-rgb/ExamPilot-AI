import { NextResponse } from "next/server";

import { identityResponse, requireAuthenticatedSession } from "@/lib/auth/api-helpers";
import { identityPlatform } from "@/services/identity-platform";

export const dynamic = "force-dynamic";

type RouteParams = {
  params: Promise<{ id: string }>;
};

export async function DELETE(_request: Request, { params }: RouteParams) {
  try {
    const auth = await requireAuthenticatedSession();
    if ("error" in auth) {
      return auth.error;
    }

    const { id } = await params;
    const session = await identityPlatform.store.sessions.findById(id);

    if (!session || session.userId !== auth.session.userId) {
      return NextResponse.json(
        { error: "Session not found", code: "NOT_FOUND" },
        { status: 404 }
      );
    }

    const result = await identityPlatform.sessions.revokeSession(id, auth.session.userId);
    return identityResponse(result);
  } catch {
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
