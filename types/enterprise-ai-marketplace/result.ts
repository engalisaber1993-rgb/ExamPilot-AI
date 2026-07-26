/**
 * Enterprise AI Marketplace — service result types.
 */

export type EamServiceResult<T> =
  | { success: true; data: T }
  | { success: false; error: EamServiceError };

export type EamServiceError = {
  code: string;
  message: string;
  details?: Record<string, unknown>;
};

export const EamErrorCode = {
  NOT_FOUND: "NOT_FOUND",
  VALIDATION_FAILED: "VALIDATION_FAILED",
  DUPLICATE: "DUPLICATE",
  UNAUTHORIZED: "UNAUTHORIZED",
  FORBIDDEN: "FORBIDDEN",
  LISTING_NOT_PUBLISHED: "LISTING_NOT_PUBLISHED",
  LISTING_ALREADY_PUBLISHED: "LISTING_ALREADY_PUBLISHED",
  MODERATION_REQUIRED: "MODERATION_REQUIRED",
  LICENSE_EXPIRED: "LICENSE_EXPIRED",
  LICENSE_REVOKED: "LICENSE_REVOKED",
  COMPARE_LIMIT_EXCEEDED: "COMPARE_LIMIT_EXCEEDED",
  STORE_ERROR: "STORE_ERROR",
  ADAPTER_ERROR: "ADAPTER_ERROR",
  NOT_IMPLEMENTED: "NOT_IMPLEMENTED",
} as const;

export type EamErrorCode = (typeof EamErrorCode)[keyof typeof EamErrorCode];
