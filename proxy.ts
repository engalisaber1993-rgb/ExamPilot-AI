import { NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { handleAuthMiddleware } from "@/middleware/auth.middleware";
import { applySecurityHeaders } from "@/lib/security/headers";
import {
  applyRateLimitHeaders,
  checkRateLimit,
  getRateLimitKey,
} from "@/lib/security/rate-limit";

/**
 * Next.js 16 proxy — route protection layer.
 * AUTH_ENFORCE=false by default so existing routes remain accessible.
 */
export const proxy = auth((request) => {
  const rateLimitKey = getRateLimitKey(request, "api");
  const rateLimit = checkRateLimit(rateLimitKey);

  if (!rateLimit.allowed && request.nextUrl.pathname.startsWith("/api/")) {
    const response = NextResponse.json({ error: "Too many requests" }, { status: 429 });
    applyRateLimitHeaders(response.headers, rateLimit);
    return applySecurityHeaders(response);
  }

  const response = handleAuthMiddleware(request, request.auth);
  applyRateLimitHeaders(response.headers, rateLimit);
  return applySecurityHeaders(response);
});

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
