/**
 * Enterprise Live Dashboard — service result types.
 */

import type { DashboardErrorCodeValue } from "./enums";

export type DashboardServiceError = {
  code: DashboardErrorCodeValue;
  message: string;
  details?: Record<string, unknown>;
  widgetId?: string;
};

export type DashboardServiceResult<T> =
  | { success: true; data: T }
  | { success: false; error: DashboardServiceError };

export function dashboardSuccess<T>(data: T): DashboardServiceResult<T> {
  return { success: true, data };
}

export function dashboardFailure<T>(
  error: DashboardServiceError
): DashboardServiceResult<T> {
  return { success: false, error };
}

export function createDashboardError(
  code: DashboardErrorCodeValue,
  message: string,
  details?: Record<string, unknown>,
  widgetId?: string
): DashboardServiceError {
  return { code, message, details, widgetId };
}
