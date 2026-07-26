/**
 * Enterprise Learning Workflow Engine — service result types.
 */

/** Generic service result discriminated union. */
export type WorkflowServiceResult<T> =
  | { success: true; data: T }
  | { success: false; error: WorkflowServiceError };

/** Standard service error. */
export type WorkflowServiceError = {
  code: string;
  message: string;
  details?: Record<string, unknown>;
};

/** Common error codes across learning workflow services. */
export const WorkflowErrorCode = {
  NOT_FOUND: "NOT_FOUND",
  VALIDATION_FAILED: "VALIDATION_FAILED",
  CONTEXT_INCOMPLETE: "CONTEXT_INCOMPLETE",
  PLAN_NOT_FOUND: "PLAN_NOT_FOUND",
  MISSION_NOT_FOUND: "MISSION_NOT_FOUND",
  GOAL_NOT_FOUND: "GOAL_NOT_FOUND",
  SCHEDULE_CONFLICT: "SCHEDULE_CONFLICT",
  PERMISSION_DENIED: "PERMISSION_DENIED",
  ADAPTATION_FAILED: "ADAPTATION_FAILED",
  STORE_ERROR: "STORE_ERROR",
  NOT_IMPLEMENTED: "NOT_IMPLEMENTED",
} as const;

export type WorkflowErrorCode =
  (typeof WorkflowErrorCode)[keyof typeof WorkflowErrorCode];
