import { NextResponse } from "next/server";

import { eamResponse } from "@/lib/auth/eam-api-helpers";
import { getRequestSearchParams, requireAuthenticatedSession } from "@/lib/auth/api-helpers";
import { enterpriseAiMarketplaceService } from "@/services/enterprise-ai-marketplace";

export const dynamic = "force-dynamic";

type RouteParams = { params: Promise<{ sellerId: string }> };

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const auth = await requireAuthenticatedSession();
    if ("error" in auth) return auth.error;

    const { sellerId } = await params;
    const result = await enterpriseAiMarketplaceService.creatorDashboard.getDashboard(sellerId);
    return eamResponse(result);
  } catch {
    return NextResponse.json({ error: "Internal server error", code: "INTERNAL_ERROR" }, { status: 500 });
  }
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const auth = await requireAuthenticatedSession();
    if ("error" in auth) return auth.error;

    const { sellerId } = await params;
    const body = await request.json();
    const amountCents = Number(body.amountCents ?? 0);

    if (!amountCents || amountCents <= 0) {
      return NextResponse.json({ error: "amountCents required", code: "VALIDATION_FAILED" }, { status: 400 });
    }

    const result = await enterpriseAiMarketplaceService.creatorDashboard.requestWithdrawal(
      sellerId,
      amountCents
    );
    return eamResponse(result, 201);
  } catch {
    return NextResponse.json({ error: "Internal server error", code: "INTERNAL_ERROR" }, { status: 500 });
  }
}
