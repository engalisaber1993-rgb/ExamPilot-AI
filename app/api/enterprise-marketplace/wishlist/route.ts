import { NextResponse } from "next/server";
import { z } from "zod";

import { eamResponse } from "@/lib/auth/eam-api-helpers";
import { getRequestSearchParams, requireAuthenticatedSession } from "@/lib/auth/api-helpers";
import { enterpriseAiMarketplaceService } from "@/services/enterprise-ai-marketplace";

export const dynamic = "force-dynamic";

const actionSchema = z.object({
  listingId: z.string().uuid(),
});

export async function GET(request: Request) {
  try {
    const auth = await requireAuthenticatedSession();
    if ("error" in auth) return auth.error;

    const params = getRequestSearchParams(request);
    const page = Number(params.get("page") ?? 1);
    const pageSize = Number(params.get("pageSize") ?? 20);

    const result = await enterpriseAiMarketplaceService.wishlist.list({
      userId: auth.session.userId,
      page,
      pageSize,
    });
    return eamResponse(result);
  } catch {
    return NextResponse.json({ error: "Internal server error", code: "INTERNAL_ERROR" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAuthenticatedSession();
    if ("error" in auth) return auth.error;

    const body = await request.json();
    const parsed = actionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed", code: "VALIDATION_FAILED" }, { status: 400 });
    }

    const result = await enterpriseAiMarketplaceService.wishlist.add(
      auth.session.userId,
      parsed.data.listingId
    );
    return eamResponse(result, 201);
  } catch {
    return NextResponse.json({ error: "Internal server error", code: "INTERNAL_ERROR" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const auth = await requireAuthenticatedSession();
    if ("error" in auth) return auth.error;

    const params = getRequestSearchParams(request);
    const listingId = params.get("listingId");
    if (!listingId) {
      return NextResponse.json({ error: "listingId required", code: "VALIDATION_FAILED" }, { status: 400 });
    }

    const result = await enterpriseAiMarketplaceService.wishlist.remove(auth.session.userId, listingId);
    return eamResponse(result);
  } catch {
    return NextResponse.json({ error: "Internal server error", code: "INTERNAL_ERROR" }, { status: 500 });
  }
}
