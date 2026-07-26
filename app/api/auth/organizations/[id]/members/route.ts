import { NextResponse } from "next/server";
import { z } from "zod";

import { extractRequestContext } from "@/lib/auth/request-context";
import {
  getRequestSearchParams,
  identityResponse,
  requireAuthenticatedSession,
} from "@/lib/auth/api-helpers";
import { identityPlatform } from "@/services/identity-platform";

export const dynamic = "force-dynamic";

type RouteParams = {
  params: Promise<{ id: string }>;
};

const addMemberSchema = z.object({
  userId: z.string().uuid(),
  roleSlug: z.string().min(1).default("org_member"),
  title: z.string().max(128).optional(),
  department: z.string().max(128).optional(),
});

export async function GET(_request: Request, { params }: RouteParams) {
  try {
    const auth = await requireAuthenticatedSession();
    if ("error" in auth) {
      return auth.error;
    }

    const { id } = await params;
    const members = await identityPlatform.store.organizations.listMembers(id);
    return NextResponse.json({ items: members, total: members.length });
  } catch {
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request, { params }: RouteParams) {
  try {
    const auth = await requireAuthenticatedSession();
    if ("error" in auth) {
      return auth.error;
    }

    const { id } = await params;
    const body = await request.json();
    const parsed = addMemberSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }

    const context = extractRequestContext(request);
    const result = await identityPlatform.organizations.addMember(
      id,
      parsed.data.userId,
      parsed.data.roleSlug,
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

export async function DELETE(request: Request, { params }: RouteParams) {
  try {
    const auth = await requireAuthenticatedSession();
    if ("error" in auth) {
      return auth.error;
    }

    const { id } = await params;
    const userId = getRequestSearchParams(request).get("userId");
    if (!userId) {
      return NextResponse.json(
        { error: "userId query parameter is required", code: "VALIDATION_ERROR" },
        { status: 400 }
      );
    }

    const context = extractRequestContext(request);
    const result = await identityPlatform.organizations.removeMember(id, userId, context);
    return identityResponse(result);
  } catch {
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
