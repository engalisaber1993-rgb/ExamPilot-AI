import { NextResponse } from "next/server";

import { eamResponse } from "@/lib/auth/eam-api-helpers";
import { getRequestSearchParams } from "@/lib/auth/api-helpers";
import { enterpriseAiMarketplaceService } from "@/services/enterprise-ai-marketplace";
import { EamSearchSortMode } from "@/types/enterprise-ai-marketplace";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const params = getRequestSearchParams(request);
    const q = params.get("q") ?? undefined;
    const page = Number(params.get("page") ?? 1);
    const pageSize = Number(params.get("pageSize") ?? 20);
    const sortMode = (params.get("sort") ?? EamSearchSortMode.AI_RANK) as typeof EamSearchSortMode[keyof typeof EamSearchSortMode];
    const minQualityScore = params.get("minQuality") ? Number(params.get("minQuality")) : undefined;
    const minPrice = params.get("minPrice") ? Number(params.get("minPrice")) : undefined;
    const maxPrice = params.get("maxPrice") ? Number(params.get("maxPrice")) : undefined;
    const productKind = params.get("productKind") ?? undefined;

    const result = await enterpriseAiMarketplaceService.search.search({
      q,
      page,
      pageSize,
      sortMode,
      minQualityScore,
      minPrice,
      maxPrice,
      productKinds: productKind ? [productKind as typeof import("@/types/enterprise-ai-marketplace").EamProductKind[keyof typeof import("@/types/enterprise-ai-marketplace").EamProductKind]] : undefined,
    });
    return eamResponse(result);
  } catch {
    return NextResponse.json({ error: "Internal server error", code: "INTERNAL_ERROR" }, { status: 500 });
  }
}
