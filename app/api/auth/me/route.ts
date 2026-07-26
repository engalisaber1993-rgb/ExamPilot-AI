import { NextResponse } from "next/server";

import { getSessionContext } from "@/lib/auth/session";
import { authService } from "@/services/auth";
import { rbacService } from "@/services/auth/rbac.service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getSessionContext();

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized", code: "UNAUTHORIZED" },
        { status: 401 }
      );
    }

    const user = await authService.getUserById(session.userId);

    if (!user) {
      return NextResponse.json(
        { error: "User not found", code: "NOT_FOUND" },
        { status: 404 }
      );
    }

    const authContext = await rbacService.getUserAuthContext(session.userId);

    return NextResponse.json({
      id: user.id,
      email: user.email,
      name: user.name,
      image: user.image,
      emailVerified: user.emailVerified,
      profile: user.profile,
      subscription: user.subscription,
      roles: authContext.roles,
      permissions: authContext.permissions,
    });
  } catch {
    return NextResponse.json(
      { error: "Internal server error", code: "INTERNAL_ERROR" },
      { status: 500 }
    );
  }
}
