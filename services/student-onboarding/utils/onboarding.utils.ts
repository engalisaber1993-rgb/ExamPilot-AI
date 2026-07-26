/**
 * Student Onboarding & Learning Journey — shared utilities.
 */

import type { OnboardingServiceError, OnboardingServiceResult } from "@/types/student-onboarding";
import { OnboardingErrorCode } from "@/types/student-onboarding";

export function success<T>(data: T): OnboardingServiceResult<T> {
  return { success: true, data };
}

export function failure<T>(error: OnboardingServiceError): OnboardingServiceResult<T> {
  return { success: false, error };
}

export function createServiceError(
  code: OnboardingErrorCode | string,
  message: string,
  details?: Record<string, unknown>
): OnboardingServiceError {
  return { code, message, details };
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function generateOnboardingId(prefix = "onb"): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function generateEventId(): string {
  return generateOnboardingId("evt");
}

export function daysBetween(from: string, to: string): number {
  const start = new Date(from);
  const end = new Date(to);
  return Math.max(
    0,
    Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24))
  );
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function hoursToMinutes(hours: number): number {
  return Math.round(hours * 60);
}

export function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export { OnboardingErrorCode };
