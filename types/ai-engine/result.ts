import type { AIEngineErrorCode } from "./enums";

/** Generic service result discriminated union. */
export type AIEngineServiceResult<T> =
  | { success: true; data: T }
  | { success: false; error: AIEngineServiceError };

/** Standard AI engine service error. */
export type AIEngineServiceError = {
  code: AIEngineErrorCode | string;
  message: string;
  details?: Record<string, unknown>;
};
