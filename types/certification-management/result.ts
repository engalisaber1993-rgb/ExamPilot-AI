/**
 * Enterprise Certification Management — service result types.
 */

/** Generic service result discriminated union. */
export type CertificationServiceResult<T> =
  | { success: true; data: T }
  | { success: false; error: CertificationServiceError };

/** Standard service error. */
export type CertificationServiceError = {
  code: string;
  message: string;
  details?: Record<string, unknown>;
};

/** Common error codes across certification management services. */
export const CertificationErrorCode = {
  NOT_FOUND: "NOT_FOUND",
  VALIDATION_FAILED: "VALIDATION_FAILED",
  DUPLICATE_CODE: "DUPLICATE_CODE",
  DUPLICATE_SLUG: "DUPLICATE_SLUG",
  INVALID_HIERARCHY: "INVALID_HIERARCHY",
  VERSION_CONFLICT: "VERSION_CONFLICT",
  PROVIDER_NOT_FOUND: "PROVIDER_NOT_FOUND",
  CERTIFICATION_NOT_FOUND: "CERTIFICATION_NOT_FOUND",
  BLUEPRINT_NOT_FOUND: "BLUEPRINT_NOT_FOUND",
  LANGUAGE_NOT_FOUND: "LANGUAGE_NOT_FOUND",
  PREREQUISITE_CYCLE: "PREREQUISITE_CYCLE",
  STORE_ERROR: "STORE_ERROR",
  NOT_IMPLEMENTED: "NOT_IMPLEMENTED",
} as const;

export type CertificationErrorCode =
  (typeof CertificationErrorCode)[keyof typeof CertificationErrorCode];
