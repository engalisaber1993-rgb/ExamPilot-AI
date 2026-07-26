import { NextResponse } from "next/server";

import { eamResponse } from "@/lib/auth/eam-api-helpers";
import { requireAuthenticatedSession } from "@/lib/auth/api-helpers";
import { enterpriseAiMarketplaceService } from "@/services/enterprise-ai-marketplace";

export const dynamic = "force-dynamic";

type RouteParams = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const { id } = await params;
    const result = await enterpriseAiMarketplaceService.listing.getById(id);
    return eamResponse(result);
  } catch {
    return NextResponse.json({ error: "Internal server error", code: "INTERNAL_ERROR" }, { status: 500 });
  }
}

export async function PATCH(request: Request, { params }: RouteParams) {
  try {
    const auth = await requireAuthenticatedSession();
    if ("error" in auth) return auth.error;

    const { id } = await params;
    const body = await request.json();
    const result = await enterpriseAiMarketplaceService.listing.update(id, body);
    return eamResponse(result);
  } catch {
    return NextResponse.json({ error: "Internal server error", code: "INTERNAL_ERROR" }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const auth = await requireAuthenticatedSession();
    if ("error" in auth) return auth.error;

    const { id } = await params;
    const body = await request.json();
    const action = body.action as string;

    if (action === "publish") {
      const result = await enterpriseAiMarketplaceService.listing.publish(id);
      return eamResponse(result);
    }
    if (action === "archive") {
      const result = await enterpriseAiMarketplaceService.listing.archive(id);
      return eamResponse(result);
    }
    if (action === "generate-ai-scores") {
      const result = await enterpriseAiMarketplaceService.aiRanking.generateScores(id);
      return eamResponse(result);
    }

    return NextResponse.json({ error: "Unknown action", code: "VALIDATION_FAILED" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Internal server error", code: "INTERNAL_ERROR" }, { status: 500 });
  }
}
