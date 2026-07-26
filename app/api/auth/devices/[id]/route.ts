import { NextResponse } from "next/server";

import { identityResponse, requireAuthenticatedSession } from "@/lib/auth/api-helpers";
import { identityPlatform } from "@/services/identity-platform";

export const dynamic = "force-dynamic";

type RouteParams = {
  params: Promise<{ id: string }>;
};

export async function PATCH(_request: Request, { params }: RouteParams) {
  try {
    const auth = await requireAuthenticatedSession();
    if ("error" in auth) {
      return auth.error;
    }

    const { id } = await params;
    const device = await identityPlatform.store.devices.findById(id);

    if (!device || device.userId !== auth.session.userId) {
      return NextResponse.json(
        { error: "Device not found", code: "NOT_FOUND" },
        { status: 404 }
      );
    }

    const result = await identityPlatform.devices.trustDevice(id, auth.session.userId);
    return identityResponse(result);
  } catch {
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, { params }: RouteParams) {
  try {
    const auth = await requireAuthenticatedSession();
    if ("error" in auth) {
      return auth.error;
    }

    const { id } = await params;
    const device = await identityPlatform.store.devices.findById(id);

    if (!device || device.userId !== auth.session.userId) {
      return NextResponse.json(
        { error: "Device not found", code: "NOT_FOUND" },
        { status: 404 }
      );
    }

    const result = await identityPlatform.devices.revokeDevice(id, auth.session.userId);
    return identityResponse(result);
  } catch {
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
