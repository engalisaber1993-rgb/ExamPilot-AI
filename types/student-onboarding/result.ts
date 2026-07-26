/**
 * Student Onboarding & Learning Journey — service result types.
 */

import type { OnboardingErrorCode } from "./enums";

/** Generic service result discriminated union. */
export type OnboardingServiceResult<T> =
  | { success: true; data: T }
  | { success: false; error: OnboardingServiceError };

/** Standard service error. */
export type OnboardingServiceError = {
  code: OnboardingErrorCode | string;
  message: string;
  details?: Record<string, unknown>;
};
