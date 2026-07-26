import { NextResponse } from "next/server";

import { identityResponse, requireAuthorizedSession } from "@/lib/auth/api-helpers";
import { PERMISSIONS } from "@/types/auth";
import { identityPlatform } from "@/services/identity-platform";

export const dynamic = "force-dynamic";

type RouteParams = {
  params: Promise<{ id: string }>;
};

export async function PATCH(_request: Request, { params }: RouteParams) {
  try {
    const auth = await requireAuthorizedSession({
      permissions: [PERMISSIONS.ADMIN_ACCESS, PERMISSIONS.SUPPORT_ACCESS],
    });
    if ("error" in auth) {
      return auth.error;
    }

    const { id } = await params;
    const result = await identityPlatform.securityEvents.resolve(id, auth.session.userId);
    return identityResponse(result);
  } catch {
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
