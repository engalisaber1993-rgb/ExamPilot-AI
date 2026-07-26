/**
 * Enterprise Question Engine — service result types.
 */

/** Generic service result discriminated union. */
export type QuestionServiceResult<T> =
  | { success: true; data: T }
  | { success: false; error: QuestionServiceError };

/** Standard service error. */
export type QuestionServiceError = {
  code: string;
  message: string;
  details?: Record<string, unknown>;
};

/** Common error codes across question engine services. */
export const QuestionErrorCode = {
  NOT_FOUND: "NOT_FOUND",
  VALIDATION_FAILED: "VALIDATION_FAILED",
  DUPLICATE: "DUPLICATE",
  VERSION_CONFLICT: "VERSION_CONFLICT",
  SESSION_NOT_FOUND: "SESSION_NOT_FOUND",
  SESSION_EXPIRED: "SESSION_EXPIRED",
  SESSION_COMPLETED: "SESSION_COMPLETED",
  PERMISSION_DENIED: "PERMISSION_DENIED",
  QUESTION_BANK_EMPTY: "QUESTION_BANK_EMPTY",
  INVALID_ANSWER: "INVALID_ANSWER",
  TIMER_EXPIRED: "TIMER_EXPIRED",
  NOT_IMPLEMENTED: "NOT_IMPLEMENTED",
  STORE_ERROR: "STORE_ERROR",
} as const;

export type QuestionErrorCode =
  (typeof QuestionErrorCode)[keyof typeof QuestionErrorCode];
