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
    const actorId = params.get("actorId") ?? undefined;
    const organizationId = params.get("organizationId") ?? undefined;
    const resourceType = params.get("resourceType") ?? undefined;

    const result = await identityPlatform.auditLogs.list({
      actorId,
      organizationId,
      resourceType,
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
