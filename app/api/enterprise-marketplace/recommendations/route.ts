import { NextResponse } from "next/server";

import { eamResponse } from "@/lib/auth/eam-api-helpers";
import { getRequestSearchParams, requireAuthenticatedSession } from "@/lib/auth/api-helpers";
import { enterpriseAiMarketplaceService } from "@/services/enterprise-ai-marketplace";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const auth = await requireAuthenticatedSession();
    if ("error" in auth) return auth.error;

    const params = getRequestSearchParams(request);
    const limit = Number(params.get("limit") ?? 10);

    const result = await enterpriseAiMarketplaceService.recommendation.getForUser({
      userId: auth.session.userId,
      limit,
    });
    return eamResponse(result);
  } catch {
    return NextResponse.json({ error: "Internal server error", code: "INTERNAL_ERROR" }, { status: 500 });
  }
}
