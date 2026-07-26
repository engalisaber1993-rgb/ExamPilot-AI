/**
 * Enterprise Marketplace Platform — service result types.
 */

/** Generic service result discriminated union. */
export type MarketplaceServiceResult<T> =
  | { success: true; data: T }
  | { success: false; error: MarketplaceServiceError };

/** Standard service error. */
export type MarketplaceServiceError = {
  code: string;
  message: string;
  details?: Record<string, unknown>;
};

/** Common error codes across marketplace services. */
export const MarketplaceErrorCode = {
  NOT_FOUND: "NOT_FOUND",
  VALIDATION_FAILED: "VALIDATION_FAILED",
  DUPLICATE: "DUPLICATE",
  UNAUTHORIZED: "UNAUTHORIZED",
  FORBIDDEN: "FORBIDDEN",
  PRODUCT_NOT_PUBLISHED: "PRODUCT_NOT_PUBLISHED",
  PRODUCT_ALREADY_PUBLISHED: "PRODUCT_ALREADY_PUBLISHED",
  REVIEW_NOT_ALLOWED: "REVIEW_NOT_ALLOWED",
  ALREADY_PURCHASED: "ALREADY_PURCHASED",
  LICENSE_EXPIRED: "LICENSE_EXPIRED",
  LICENSE_REVOKED: "LICENSE_REVOKED",
  MODERATION_REQUIRED: "MODERATION_REQUIRED",
  VERIFICATION_REQUIRED: "VERIFICATION_REQUIRED",
  STORE_ERROR: "STORE_ERROR",
  ADAPTER_ERROR: "ADAPTER_ERROR",
  NOT_IMPLEMENTED: "NOT_IMPLEMENTED",
} as const;

export type MarketplaceErrorCode =
  (typeof MarketplaceErrorCode)[keyof typeof MarketplaceErrorCode];
