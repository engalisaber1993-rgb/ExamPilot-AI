/**
 * Enterprise AI Tutor Platform — service result types.
 */

import type { TutorErrorCode } from "./enums";

/** Generic service result discriminated union. */
export type AiTutorServiceResult<T> =
  | { success: true; data: T }
  | { success: false; error: AiTutorServiceError };

/** Standard service error. */
export type AiTutorServiceError = {
  code: TutorErrorCode | string;
  message: string;
  details?: Record<string, unknown>;
};
