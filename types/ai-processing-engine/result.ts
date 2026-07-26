/**
 * AI Processing Engine — service result types.
 */

/** Generic service result discriminated union. */
export type AiProcessingServiceResult<T> =
  | { success: true; data: T }
  | { success: false; error: AiProcessingServiceError };

/** Standard service error. */
export type AiProcessingServiceError = {
  code: string;
  message: string;
  details?: Record<string, unknown>;
};

/** Common error codes across AI processing services. */
export const AiProcessingErrorCode = {
  NOT_FOUND: "NOT_FOUND",
  VALIDATION_FAILED: "VALIDATION_FAILED",
  STAGE_FAILED: "STAGE_FAILED",
  PROVIDER_UNAVAILABLE: "PROVIDER_UNAVAILABLE",
  PROVIDER_ERROR: "PROVIDER_ERROR",
  NOT_IMPLEMENTED: "NOT_IMPLEMENTED",
  QUEUE_FULL: "QUEUE_FULL",
  RETRY_EXHAUSTED: "RETRY_EXHAUSTED",
  VERSION_CONFLICT: "VERSION_CONFLICT",
  PERMISSION_DENIED: "PERMISSION_DENIED",
} as const;

export type AiProcessingErrorCode =
  (typeof AiProcessingErrorCode)[keyof typeof AiProcessingErrorCode];
