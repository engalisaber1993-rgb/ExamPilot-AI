/**
 * Platform Integration Layer — shared utilities.
 */

import { randomUUID } from "crypto";

import type { PlatformServiceError, PlatformServiceResult } from "@/types/platform-integration";
import { PlatformErrorCode } from "@/types/platform-integration";

export function createPlatformError(
  code: PlatformErrorCode | string,
  message: string,
  details?: Record<string, unknown>
): PlatformServiceError {
  return { code, message, details };
}

export function platformSuccess<T>(data: T): PlatformServiceResult<T> {
  return { success: true, data };
}

export function platformFailure<T>(
  error: PlatformServiceError
): PlatformServiceResult<T> {
  return { success: false, error };
}

export function generateEventId(): string {
  return randomUUID();
}

export function generateSessionId(): string {
  return randomUUID();
}

export function nowIso(): string {
  return new Date().toISOString();
}

export { PlatformErrorCode };
