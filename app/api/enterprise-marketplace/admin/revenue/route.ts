import { NextResponse } from "next/server";

import { eamResponse } from "@/lib/auth/eam-api-helpers";
import { requireAuthorizedSession } from "@/lib/auth/api-helpers";
import { enterpriseAiMarketplaceService } from "@/services/enterprise-ai-marketplace";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const auth = await requireAuthorizedSession({ roles: ["ADMIN", "SUPER_ADMIN"] });
    if ("error" in auth) return auth.error;

    const result = await enterpriseAiMarketplaceService.admin.getRevenueDashboard();
    return eamResponse(result);
  } catch {
    return NextResponse.json({ error: "Internal server error", code: "INTERNAL_ERROR" }, { status: 500 });
  }
}
