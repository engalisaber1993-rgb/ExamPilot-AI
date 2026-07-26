"use client";

import { useDashboardContext } from "../context/dashboard-context";
import type { WidgetIdValue, WidgetState } from "@/types/dashboard";
import { WidgetStatus } from "@/types/dashboard";

export function useDashboard() {
  const ctx = useDashboardContext();
  return {
    snapshot: ctx.snapshot,
    isLoading: ctx.isLoading,
    isRefreshing: ctx.isRefreshing,
    error: ctx.error,
    refresh: ctx.refresh,
    refreshWidget: ctx.refreshWidget,
  };
}

export function useWidget<TId extends WidgetIdValue>(widgetId: TId) {
  const ctx = useDashboardContext();
  const widgetState = ctx.getWidgetState(widgetId);

  return {
    data: widgetState?.data ?? null,
    status: widgetState?.status ?? WidgetStatus.IDLE,
    error: widgetState?.error ?? null,
    isLoading: widgetState?.status === WidgetStatus.LOADING,
    isEmpty: widgetState?.status === WidgetStatus.EMPTY,
    isError: widgetState?.status === WidgetStatus.ERROR,
    isRefreshing: widgetState?.isRefreshing ?? false,
    lastUpdatedAt: widgetState?.lastUpdatedAt ?? null,
    refresh: () => ctx.refreshWidget(widgetId),
  } satisfies {
    data: WidgetState<TId>["data"];
    status: WidgetState<TId>["status"];
    error: WidgetState<TId>["error"];
    isLoading: boolean;
    isEmpty: boolean;
    isError: boolean;
    isRefreshing: boolean;
    lastUpdatedAt: string | null;
    refresh: () => Promise<void>;
  };
}

export function useWidgetRefresh(widgetId: WidgetIdValue) {
  const ctx = useDashboardContext();
  return () => ctx.refreshWidget(widgetId);
}
