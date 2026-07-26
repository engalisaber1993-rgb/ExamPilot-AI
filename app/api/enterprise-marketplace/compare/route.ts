import { NextResponse } from "next/server";
import { z } from "zod";

import { eamResponse } from "@/lib/auth/eam-api-helpers";
import { requireAuthenticatedSession } from "@/lib/auth/api-helpers";
import { enterpriseAiMarketplaceService } from "@/services/enterprise-ai-marketplace";

export const dynamic = "force-dynamic";

const compareSchema = z.object({ listingId: z.string().uuid() });

export async function GET() {
  try {
    const auth = await requireAuthenticatedSession();
    if ("error" in auth) return auth.error;

    const result = await enterpriseAiMarketplaceService.compare.list({ userId: auth.session.userId });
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
    const parsed = compareSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Validation failed", code: "VALIDATION_FAILED" }, { status: 400 });
    }

    const result = await enterpriseAiMarketplaceService.compare.add(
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

    const url = new URL(request.url);
    const listingId = url.searchParams.get("listingId");
    if (!listingId) {
      return NextResponse.json({ error: "listingId required", code: "VALIDATION_FAILED" }, { status: 400 });
    }

    const result = await enterpriseAiMarketplaceService.compare.remove(auth.session.userId, listingId);
    return eamResponse(result);
  } catch {
    return NextResponse.json({ error: "Internal server error", code: "INTERNAL_ERROR" }, { status: 500 });
  }
}
