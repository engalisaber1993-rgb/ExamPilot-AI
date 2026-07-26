import { NextResponse } from "next/server";
import { z } from "zod";

import { eamResponse } from "@/lib/auth/eam-api-helpers";
import { getRequestSearchParams, requireAuthorizedSession } from "@/lib/auth/api-helpers";
import { enterpriseAiMarketplaceService } from "@/services/enterprise-ai-marketplace";

export const dynamic = "force-dynamic";

const moderateSchema = z.object({
  listingId: z.string().uuid(),
  reason: z.string().optional(),
});

export async function GET(request: Request) {
  try {
    const auth = await requireAuthorizedSession({ roles: ["ADMIN", "SUPER_ADMIN"] });
    if ("error" in auth) return auth.error;

    const params = getRequestSearchParams(request);
    const page = Number(params.get("page") ?? 1);
    const pageSize = Number(params.get("pageSize") ?? 20);

    const result = await enterpriseAiMarketplaceService.admin.listPendingModeration({ page, pageSize });
    return eamResponse(result);
  } catch {
    return NextResponse.json({ error: "Internal server error", code: "INTERNAL_ERROR" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAuthorizedSession({ roles: ["ADMIN", "SUPER_ADMIN"] });
    if ("error" in auth) return auth.error;

    const body = await request.json();
    const action = body.action as string;
    const parsed = moderateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed", code: "VALIDATION_FAILED" }, { status: 400 });
    }

    const { listingId, reason } = parsed.data;
    const moderatorId = auth.session.userId;

    let result;
    switch (action) {
      case "approve":
        result = await enterpriseAiMarketplaceService.admin.approveListing(listingId, moderatorId);
        break;
      case "reject":
        result = await enterpriseAiMarketplaceService.admin.rejectListing(listingId, moderatorId, reason ?? "");
        break;
      case "feature":
        result = await enterpriseAiMarketplaceService.admin.featureListing(listingId, moderatorId);
        break;
      default:
        return NextResponse.json({ error: "Unknown action", code: "VALIDATION_FAILED" }, { status: 400 });
    }

    return eamResponse(result);
  } catch {
    return NextResponse.json({ error: "Internal server error", code: "INTERNAL_ERROR" }, { status: 500 });
  }
}
