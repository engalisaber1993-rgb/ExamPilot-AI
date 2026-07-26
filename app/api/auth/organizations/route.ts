import { NextResponse } from "next/server";
import { z } from "zod";

import { extractRequestContext } from "@/lib/auth/request-context";
import {
  getRequestSearchParams,
  identityResponse,
  requireAuthenticatedSession,
} from "@/lib/auth/api-helpers";
import { OrganizationType } from "@/lib/generated/prisma";
import { identityPlatform } from "@/services/identity-platform";

export const dynamic = "force-dynamic";

const createOrgSchema = z.object({
  name: z.string().min(2).max(255),
  slug: z.string().min(2).max(128).optional(),
  type: z.nativeEnum(OrganizationType).optional(),
  billingEmail: z.string().email().optional(),
  maxSeats: z.number().int().positive().optional(),
});

export async function GET(request: Request) {
  try {
    const auth = await requireAuthenticatedSession();
    if ("error" in auth) {
      return auth.error;
    }

    const params = getRequestSearchParams(request);
    const page = Number(params.get("page") ?? 1);
    const pageSize = Number(params.get("pageSize") ?? 20);

    const result = await identityPlatform.organizations.list({
      userId: auth.session.userId,
      page,
      pageSize,
    });
    return identityResponse(result);
  } catch {
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const auth = await requireAuthenticatedSession();
    if ("error" in auth) {
      return auth.error;
    }

    const body = await request.json();
    const parsed = createOrgSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }

    const context = extractRequestContext(request);
    const result = await identityPlatform.organizations.create(
      {
        ...parsed.data,
        ownerUserId: auth.session.userId,
      },
      context
    );
    return identityResponse(result, 201);
  } catch {
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
