/**
 * Shared helpers for identity API routes.
 */

import { NextResponse } from "next/server";

import { getSessionContext } from "@/lib/auth/session";
import { hasAnyPermission, hasAnyRole } from "@/lib/auth/rbac";
import type { PermissionSlug } from "@/types/auth";
import type { UserRole } from "@/types/auth";
import type { IdentityResult } from "@/types/identity-platform";

export async function requireAuthenticatedSession() {
  const session = await getSessionContext();
  if (!session) {
    return {
      error: NextResponse.json(
        { error: "Unauthorized", code: "UNAUTHORIZED" },
        { status: 401 }
      ),
    };
  }
  return { session };
}

export async function requireAuthorizedSession(options: {
  permissions?: PermissionSlug[];
  roles?: UserRole[];
}) {
  const auth = await requireAuthenticatedSession();
  if ("error" in auth) {
    return auth;
  }

  const { session } = auth;
  const permissionOk =
    !options.permissions?.length ||
    hasAnyPermission(session.permissions, options.permissions);
  const roleOk = !options.roles?.length || hasAnyRole(session.roles, options.roles);

  if (!permissionOk && !roleOk) {
    return {
      error: NextResponse.json(
        { error: "Forbidden", code: "FORBIDDEN" },
        { status: 403 }
      ),
    };
  }

  return { session };
}

export function getRequestSearchParams(request: Request): URLSearchParams {
  return new URL(request.url).searchParams;
}

export function identityResponse<T>(result: IdentityResult<T>, successStatus = 200) {
  if (!result.success) {
    const status =
      result.error.code === "NOT_FOUND"
        ? 404
        : result.error.code === "UNAUTHORIZED"
          ? 401
          : result.error.code === "FORBIDDEN"
            ? 403
            : result.error.code === "VALIDATION_ERROR" ||
                result.error.code === "WEAK_PASSWORD" ||
                result.error.code === "MFA_INVALID"
              ? 400
              : result.error.code === "TOKEN_EXPIRED" ||
                  result.error.code === "TOKEN_INVALID" ||
                  result.error.code === "TOKEN_REUSED"
                ? 401
                : 409;

    return NextResponse.json(
      { error: result.error.message, code: result.error.code },
      { status }
    );
  }

  return NextResponse.json(result.data, { status: successStatus });
}
