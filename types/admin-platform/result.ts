/**
 * Enterprise Admin Platform — service result types.
 */

/** Generic admin service result discriminated union. */
export type AdminServiceResult<T> =
  | { success: true; data: T }
  | { success: false; error: AdminServiceError };

/** Standard admin service error. */
export type AdminServiceError = {
  code: string;
  message: string;
  details?: Record<string, unknown>;
};

/** Common error codes across admin platform services. */
export const AdminErrorCode = {
  NOT_FOUND: "NOT_FOUND",
  VALIDATION_FAILED: "VALIDATION_FAILED",
  PERMISSION_DENIED: "PERMISSION_DENIED",
  MODULE_NOT_REGISTERED: "MODULE_NOT_REGISTERED",
  MODULE_DISABLED: "MODULE_DISABLED",
  BULK_ACTION_FAILED: "BULK_ACTION_FAILED",
  EXPORT_FAILED: "EXPORT_FAILED",
  IMPORT_FAILED: "IMPORT_FAILED",
  VERSION_CONFLICT: "VERSION_CONFLICT",
  STORE_ERROR: "STORE_ERROR",
  ADAPTER_ERROR: "ADAPTER_ERROR",
  SETTINGS_NOT_FOUND: "SETTINGS_NOT_FOUND",
  AUDIT_FAILED: "AUDIT_FAILED",
  NOT_IMPLEMENTED: "NOT_IMPLEMENTED",
} as const;

export type AdminErrorCode = (typeof AdminErrorCode)[keyof typeof AdminErrorCode];

export function adminSuccess<T>(data: T): AdminServiceResult<T> {
  return { success: true, data };
}

export function adminFailure<T>(
  code: AdminErrorCode | string,
  message: string,
  details?: Record<string, unknown>
): AdminServiceResult<T> {
  return {
    success: false,
    error: { code, message, details },
  };
}

export function createAdminError(
  code: AdminErrorCode | string,
  message: string,
  details?: Record<string, unknown>
): AdminServiceError {
  return { code, message, details };
}
