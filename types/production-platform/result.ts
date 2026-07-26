/**
 * Enterprise Production Readiness Platform — service result types.
 */

export type ProductionServiceError = {
  code: string;
  message: string;
  details?: Record<string, unknown>;
};

export type ProductionServiceResult<T> =
  | { success: true; data: T }
  | { success: false; error: ProductionServiceError };

export const ProductionErrorCode = {
  NOT_FOUND: "NOT_FOUND",
  VALIDATION_FAILED: "VALIDATION_FAILED",
  CONFIGURATION_ERROR: "CONFIGURATION_ERROR",
  SECRET_NOT_FOUND: "SECRET_NOT_FOUND",
  HEALTH_CHECK_FAILED: "HEALTH_CHECK_FAILED",
  RATE_LIMIT_EXCEEDED: "RATE_LIMIT_EXCEEDED",
  MAINTENANCE_MODE: "MAINTENANCE_MODE",
  FEATURE_DISABLED: "FEATURE_DISABLED",
  BACKUP_FAILED: "BACKUP_FAILED",
  RESTORE_FAILED: "RESTORE_FAILED",
  QUEUE_ERROR: "QUEUE_ERROR",
  WORKER_ERROR: "WORKER_ERROR",
  STORAGE_ERROR: "STORAGE_ERROR",
  REDIS_ERROR: "REDIS_ERROR",
  DEPLOYMENT_ERROR: "DEPLOYMENT_ERROR",
  SECURITY_VIOLATION: "SECURITY_VIOLATION",
  ADAPTER_ERROR: "ADAPTER_ERROR",
  NOT_IMPLEMENTED: "NOT_IMPLEMENTED",
} as const;

export type ProductionErrorCode =
  (typeof ProductionErrorCode)[keyof typeof ProductionErrorCode];
