/**
 * Enterprise AI Tutor Platform — shared utilities.
 */

import type { AiTutorServiceError, AiTutorServiceResult } from "@/types/ai-tutor";
import { TutorErrorCode } from "@/types/ai-tutor";

export function success<T>(data: T): AiTutorServiceResult<T> {
  return { success: true, data };
}

export function failure<T>(error: AiTutorServiceError): AiTutorServiceResult<T> {
  return { success: false, error };
}

export function createServiceError(
  code: TutorErrorCode | string,
  message: string,
  details?: Record<string, unknown>
): AiTutorServiceError {
  return { code, message, details };
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function generateTutorId(prefix = "tut"): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function generateEventId(): string {
  return generateTutorId("evt");
}

export function addDays(isoDate: string, days: number): string {
  const date = new Date(isoDate);
  date.setDate(date.getDate() + days);
  return date.toISOString();
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function resolveLocalizedText(
  content: { defaultLocale: string; translations: Record<string, string | undefined> },
  locale: string
): string {
  return (
    content.translations[locale] ??
    content.translations.en ??
    content.translations[content.defaultLocale] ??
    Object.values(content.translations).find(Boolean) ??
    ""
  );
}

export function formatCorrectAnswer(
  correctAnswer: string | string[] | Record<string, string>
): string {
  if (typeof correctAnswer === "string") return correctAnswer;
  if (Array.isArray(correctAnswer)) return correctAnswer.join(", ");
  return Object.entries(correctAnswer)
    .map(([key, value]) => `${key}: ${value}`)
    .join("; ");
}

export { TutorErrorCode };
