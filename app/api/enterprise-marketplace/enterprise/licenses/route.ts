import { NextResponse } from "next/server";
import { z } from "zod";

import { eamResponse } from "@/lib/auth/eam-api-helpers";
import { requireAuthorizedSession } from "@/lib/auth/api-helpers";
import { enterpriseAiMarketplaceService } from "@/services/enterprise-ai-marketplace";

export const dynamic = "force-dynamic";

const licenseSchema = z.object({
  organizationId: z.string().uuid(),
  listingId: z.string().uuid(),
  seatLimit: z.number().int().min(1).default(10),
});

const assignSchema = z.object({
  licenseId: z.string().uuid(),
  userId: z.string().uuid(),
});

export async function POST(request: Request) {
  try {
    const auth = await requireAuthorizedSession({ roles: ["ORG_ADMIN", "ADMIN", "SUPER_ADMIN"] });
    if ("error" in auth) return auth.error;

    const body = await request.json();
    const action = body.action as string;

    if (action === "purchase") {
      const parsed = licenseSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Validation failed", code: "VALIDATION_FAILED" }, { status: 400 });
      }
      const result = await enterpriseAiMarketplaceService.enterprise.purchaseLicense(
        parsed.data.organizationId,
        parsed.data.listingId,
        auth.session.userId,
        parsed.data.seatLimit
      );
      return eamResponse(result, 201);
    }

    if (action === "assign") {
      const parsed = assignSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json({ error: "Validation failed", code: "VALIDATION_FAILED" }, { status: 400 });
      }
      const result = await enterpriseAiMarketplaceService.enterprise.assignContent(
        parsed.data.licenseId,
        parsed.data.userId,
        auth.session.userId
      );
      return eamResponse(result, 201);
    }

    return NextResponse.json({ error: "Unknown action", code: "VALIDATION_FAILED" }, { status: 400 });
  } catch {
    return NextResponse.json({ error: "Internal server error", code: "INTERNAL_ERROR" }, { status: 500 });
  }
}

export async function GET(request: Request) {
  try {
    const auth = await requireAuthorizedSession({ roles: ["ORG_ADMIN", "ADMIN", "SUPER_ADMIN"] });
    if ("error" in auth) return auth.error;

    const url = new URL(request.url);
    const organizationId = url.searchParams.get("organizationId");
    if (!organizationId) {
      return NextResponse.json({ error: "organizationId required", code: "VALIDATION_FAILED" }, { status: 400 });
    }

    const result = await enterpriseAiMarketplaceService.enterprise.getOrgAnalytics(organizationId);
    return eamResponse(result);
  } catch {
    return NextResponse.json({ error: "Internal server error", code: "INTERNAL_ERROR" }, { status: 500 });
  }
}
