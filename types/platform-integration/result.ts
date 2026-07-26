/**
 * Platform Integration Layer — result types.
 */

import type { PlatformErrorCode } from "./enums";

export type PlatformServiceError = {
  code: PlatformErrorCode | string;
  message: string;
  details?: Record<string, unknown>;
};

export type PlatformServiceResult<T> =
  | { success: true; data: T }
  | { success: false; error: PlatformServiceError };
