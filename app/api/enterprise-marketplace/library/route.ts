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
    const page = Number(params.get("page") ?? 1);
    const pageSize = Number(params.get("pageSize") ?? 20);
    const inProgress = params.get("inProgress") === "true";

    const result = await enterpriseAiMarketplaceService.library.list({
      userId: auth.session.userId,
      page,
      pageSize,
      inProgress,
    });
    return eamResponse(result);
  } catch {
    return NextResponse.json({ error: "Internal server error", code: "INTERNAL_ERROR" }, { status: 500 });
  }
}
