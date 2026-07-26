import { NextResponse } from "next/server";

import { getRequestSearchParams, identityResponse, requireAuthorizedSession } from "@/lib/auth/api-helpers";
import { PERMISSIONS } from "@/types/auth";
import { identityPlatform } from "@/services/identity-platform";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const auth = await requireAuthorizedSession({
      permissions: [PERMISSIONS.ADMIN_ACCESS, PERMISSIONS.SUPPORT_ACCESS],
    });
    if ("error" in auth) {
      return auth.error;
    }

    const params = getRequestSearchParams(request);
    const page = Number(params.get("page") ?? 1);
    const pageSize = Number(params.get("pageSize") ?? 20);
    const userId = params.get("userId") ?? auth.session.userId;
    const unresolvedOnly = params.get("unresolvedOnly") === "true";

    const result = await identityPlatform.securityEvents.list({
      userId,
      page,
      pageSize,
      unresolvedOnly,
    });
    return identityResponse(result);
  } catch {
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
