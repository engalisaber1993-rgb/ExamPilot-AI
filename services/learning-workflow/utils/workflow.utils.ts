/**
 * Enterprise Learning Workflow Engine — shared utilities.
 */

import type { WorkflowServiceError, WorkflowServiceResult } from "@/types/learning-workflow";
import { WorkflowErrorCode } from "@/types/learning-workflow";

export function createServiceError(
  code: string,
  message: string,
  details?: Record<string, unknown>
): WorkflowServiceError {
  return { code, message, details };
}

export function success<T>(data: T): WorkflowServiceResult<T> {
  return { success: true, data };
}

export function failure<T>(error: WorkflowServiceError): WorkflowServiceResult<T> {
  return { success: false, error };
}

export function generateWorkflowId(): string {
  return globalThis.crypto.randomUUID();
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function toDateString(date: Date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

export function daysBetween(from: string | Date, to: string | Date): number {
  const start = typeof from === "string" ? new Date(from) : from;
  const end = typeof to === "string" ? new Date(to) : to;
  const diffMs = end.getTime() - start.getTime();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

export function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

export function startOfWeek(date: Date): Date {
  const result = new Date(date);
  const day = result.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  result.setDate(result.getDate() + diff);
  result.setHours(0, 0, 0, 0);
  return result;
}

export function startOfMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function average(values: number[]): number {
  if (values.length === 0) return 0;
  return values.reduce((sum, v) => sum + v, 0) / values.length;
}

export function validateContext(
  context: Partial<{ userId: string; certificationId: string; examDate: string }>
): WorkflowServiceError | null {
  if (!context.userId) {
    return createServiceError(
      WorkflowErrorCode.VALIDATION_FAILED,
      "userId is required"
    );
  }
  if (!context.certificationId) {
    return createServiceError(
      WorkflowErrorCode.VALIDATION_FAILED,
      "certificationId is required"
    );
  }
  if (!context.examDate) {
    return createServiceError(
      WorkflowErrorCode.VALIDATION_FAILED,
      "examDate is required"
    );
  }
  return null;
}

export { WorkflowErrorCode };
