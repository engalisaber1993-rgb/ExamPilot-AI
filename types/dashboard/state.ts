/**
 * Enterprise Live Dashboard — runtime state types.
 */

import type { WidgetIdValue } from "./enums";
import type { LiveDashboardSnapshot } from "./models";
import type { DashboardServiceError } from "./result";
import type { WidgetState } from "./widgets";

/** Dashboard runtime context for service layer. */
export type DashboardContext = {
  userId: string;
  certificationId: string;
  examDate?: string;
  targetScore?: number;
  language: string;
};

/** Mutable dashboard runtime state. */
export type DashboardRuntimeState = {
  context: DashboardContext;
  snapshot: LiveDashboardSnapshot | null;
  widgetStates: Partial<Record<WidgetIdValue, WidgetState>>;
  isLoading: boolean;
  isRefreshing: boolean;
  error: DashboardServiceError | null;
  lastUpdatedAt: string | null;
};

export type DashboardStatePatch = Partial<
  Omit<DashboardRuntimeState, "context" | "widgetStates">
> & {
  widgetStates?: Partial<Record<WidgetIdValue, Partial<WidgetState>>>;
};
