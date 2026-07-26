/**
 * Enterprise Identity Platform — request context helpers.
 */

import { headers } from "next/headers";

import { Platform } from "@/lib/generated/prisma";
import type { RequestContext } from "@/types/identity-platform";

export function detectPlatform(userAgent: string | null): Platform {
  if (!userAgent) {
    return Platform.WEB;
  }
  const ua = userAgent.toLowerCase();
  if (ua.includes("exampilot-ios") || ua.includes("iphone") || ua.includes("ipad")) {
    return Platform.IOS;
  }
  if (ua.includes("exampilot-android") || ua.includes("android")) {
    return Platform.ANDROID;
  }
  if (ua.includes("exampilot-desktop") || ua.includes("electron")) {
    return Platform.DESKTOP;
  }
  if (ua.includes("exampilot-api") || ua.includes("curl") || ua.includes("postman")) {
    return Platform.API;
  }
  return Platform.WEB;
}

export function extractRequestContext(request?: Request): RequestContext {
  if (request) {
    const forwarded = request.headers.get("x-forwarded-for");
    const ipAddress = forwarded?.split(",")[0]?.trim() ?? request.headers.get("x-real-ip");
    const userAgent = request.headers.get("user-agent");
    return {
      ipAddress: ipAddress ?? null,
      userAgent,
      platform: detectPlatform(userAgent),
    };
  }

  return {
    ipAddress: null,
    userAgent: null,
    platform: Platform.WEB,
  };
}

export async function extractServerRequestContext(): Promise<RequestContext> {
  const headerStore = await headers();
  const forwarded = headerStore.get("x-forwarded-for");
  const ipAddress = forwarded?.split(",")[0]?.trim() ?? headerStore.get("x-real-ip");
  const userAgent = headerStore.get("user-agent");

  return {
    ipAddress: ipAddress ?? null,
    userAgent,
    platform: detectPlatform(userAgent),
  };
}

export function buildDeviceFingerprint(userAgent: string | null, ipAddress: string | null): string {
  const raw = `${userAgent ?? "unknown"}|${ipAddress ?? "unknown"}`;
  return raw.slice(0, 256);
}
