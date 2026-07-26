import { ROUTES } from "@/constants/routes";

/** Paths that never require authentication. */
export const PUBLIC_PATHS = [
  "/api/health",
  "/api/auth",
  "/login",
  "/register",
  "/verify-email",
  "/password-reset",
] as const;

/** Paths that require admin role when AUTH_ENFORCE is enabled. */
export const ADMIN_PATHS = [ROUTES.admin] as const;

/** Default redirect for unauthenticated users. */
export const LOGIN_PATH = "/login";

/** Whether route protection is active. Disabled by default to preserve existing routes. */
export function isAuthEnforced(): boolean {
  return process.env.AUTH_ENFORCE === "true";
}

export function isPublicPath(pathname: string): boolean {
  return PUBLIC_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  );
}

export function isAdminPath(pathname: string): boolean {
  return ADMIN_PATHS.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  );
}

export const PROXY_MATCHER = [
  "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
] as const;
