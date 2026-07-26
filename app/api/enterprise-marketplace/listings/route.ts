import { NextResponse } from "next/server";
import { z } from "zod";

import { eamResponse } from "@/lib/auth/eam-api-helpers";
import { getRequestSearchParams, requireAuthenticatedSession } from "@/lib/auth/api-helpers";
import { enterpriseAiMarketplaceService } from "@/services/enterprise-ai-marketplace";
import { EamListingStatus, EamPricingModel, EamProductKind } from "@/types/enterprise-ai-marketplace";

export const dynamic = "force-dynamic";

const createListingSchema = z.object({
  sellerId: z.string().uuid(),
  productKind: z.enum(Object.values(EamProductKind) as [string, ...string[]]),
  pricingModel: z.enum(Object.values(EamPricingModel) as [string, ...string[]]),
  slug: z.string().min(1).max(128),
  title: z.string().min(1).max(512),
  description: z.string().optional(),
  shortDescription: z.string().optional(),
  priceCents: z.number().int().min(0).default(0),
  currency: z.string().length(3).default("USD"),
  certificationIds: z.array(z.string()).optional(),
  categoryIds: z.array(z.string()).optional(),
  tagIds: z.array(z.string()).optional(),
});

export async function GET(request: Request) {
  try {
    const params = getRequestSearchParams(request);
    const page = Number(params.get("page") ?? 1);
    const pageSize = Number(params.get("pageSize") ?? 20);
    const productKind = params.get("productKind") ?? undefined;
    const status = params.get("status") ?? EamListingStatus.PUBLISHED;

    const result = await enterpriseAiMarketplaceService.listing.list({
      page,
      pageSize,
      productKind: productKind as typeof EamProductKind[keyof typeof EamProductKind] | undefined,
      status: status as typeof EamListingStatus[keyof typeof EamListingStatus],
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
    const parsed = createListingSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", code: "VALIDATION_FAILED", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const result = await enterpriseAiMarketplaceService.listing.create({
      sellerId: data.sellerId,
      productKind: data.productKind as typeof EamProductKind[keyof typeof EamProductKind],
      pricingModel: data.pricingModel as typeof EamPricingModel[keyof typeof EamPricingModel],
      status: EamListingStatus.DRAFT,
      slug: data.slug,
      title: data.title,
      description: data.description,
      shortDescription: data.shortDescription,
      price: { amount: data.priceCents / 100, currency: data.currency as "USD" },
      certificationIds: data.certificationIds ?? [],
      categoryIds: data.categoryIds ?? [],
      tagIds: data.tagIds ?? [],
      isFeatured: false,
      isOfficial: false,
      aiTags: [],
      aiKeywords: [],
      recommendedAudience: [],
    });

    if (result.success) {
      await enterpriseAiMarketplaceService.aiRanking.generateScores(result.data.id);
    }

    return eamResponse(result, 201);
  } catch {
    return NextResponse.json({ error: "Internal server error", code: "INTERNAL_ERROR" }, { status: 500 });
  }
}
