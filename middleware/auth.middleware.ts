import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { ROUTE_PERMISSIONS, ROUTE_ROLES } from "@/lib/auth/permissions";
import { authorize, isAdminRole } from "@/lib/auth/rbac";
import type { UserRole } from "@/types/auth";
import type { PermissionSlug } from "@/types/auth";

import {
  isAdminPath,
  isAuthEnforced,
  isPublicPath,
  LOGIN_PATH,
} from "./config";

export type AuthToken = {
  id?: string;
  roles?: UserRole[];
  permissions?: string[];
  subscriptionPlan?: string;
};

function getRouteRequirements(pathname: string): {
  permissions: PermissionSlug[];
  roles: UserRole[];
} {
  let permissions: PermissionSlug[] = [];
  let roles: UserRole[] = [];

  for (const [route, perms] of Object.entries(ROUTE_PERMISSIONS)) {
    if (pathname === route || pathname.startsWith(`${route}/`)) {
      permissions = [...permissions, ...perms];
    }
  }

  for (const [route, routeRoles] of Object.entries(ROUTE_ROLES)) {
    if (pathname === route || pathname.startsWith(`${route}/`)) {
      roles = [...roles, ...routeRoles];
    }
  }

  return { permissions, roles };
}

/**
 * Core auth middleware logic — used by proxy.ts.
 * Pass-through when AUTH_ENFORCE is disabled (default).
 */
export function handleAuthMiddleware(
  request: NextRequest,
  auth: { user?: AuthToken } | null
): NextResponse {
  const { pathname } = request.nextUrl;

  if (!isAuthEnforced() || isPublicPath(pathname)) {
    return NextResponse.next();
  }

  const user = auth?.user;
  const isLoggedIn = !!user?.id;

  if (!isLoggedIn) {
    const loginUrl = new URL(LOGIN_PATH, request.url);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const userRoles = (user?.roles ?? []) as UserRole[];
  const userPermissions = user?.permissions ?? [];

  if (isAdminPath(pathname) && !isAdminRole(userRoles)) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  const { permissions, roles } = getRouteRequirements(pathname);

  if (permissions.length > 0 || roles.length > 0) {
    const result = authorize({
      userRoles,
      userPermissions,
      requiredRoles: roles,
      requiredPermissions: permissions,
    });

    if (!result.allowed) {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return NextResponse.next();
}
