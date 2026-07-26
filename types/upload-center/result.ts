/**
 * Universal Upload Center — service result types.
 */

/** Generic service result discriminated union. */
export type UploadServiceResult<T> =
  | { success: true; data: T }
  | { success: false; error: UploadServiceError };

/** Standard service error. */
export type UploadServiceError = {
  code: string;
  message: string;
  details?: Record<string, unknown>;
};

/** Common error codes across upload services. */
export const UploadErrorCode = {
  NOT_FOUND: "NOT_FOUND",
  VALIDATION_FAILED: "VALIDATION_FAILED",
  UNSUPPORTED_FORMAT: "UNSUPPORTED_FORMAT",
  FILE_TOO_LARGE: "FILE_TOO_LARGE",
  VIRUS_DETECTED: "VIRUS_DETECTED",
  DUPLICATE_UPLOAD: "DUPLICATE_UPLOAD",
  STAGE_FAILED: "STAGE_FAILED",
  NOT_IMPLEMENTED: "NOT_IMPLEMENTED",
  QUEUE_FULL: "QUEUE_FULL",
  STORAGE_ERROR: "STORAGE_ERROR",
  PERMISSION_DENIED: "PERMISSION_DENIED",
} as const;

export type UploadErrorCode =
  (typeof UploadErrorCode)[keyof typeof UploadErrorCode];
