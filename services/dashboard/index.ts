/**
 * Enterprise Live Dashboard — service barrel export.
 */

export {
  WidgetId,
  WidgetCategory,
  WidgetSize,
  WidgetStatus,
  DashboardEventType,
  DashboardErrorCode,
} from "@/types/dashboard/enums";

export type {
  WidgetIdValue,
  WidgetCategoryValue,
  WidgetSizeValue,
  WidgetStatusValue,
} from "@/types/dashboard/enums";

export { WIDGET_DEFINITIONS } from "./registry/widget.definitions";
export { createWidgetRegistry, widgetRegistry } from "./registry/widget.registry";
export { createWidgetFactory, widgetFactory } from "./factory/widget.factory";
export { createDashboardEventBus, dashboardEventBus } from "./events/dashboard-events";
export {
  createDashboardOrchestrator,
  dashboardOrchestrator,
} from "./orchestrator/dashboard-orchestrator";
export type { DashboardPlatformData } from "./adapters/platform.adapter.types";
export {
  fetchPlatformData,
  fetchUploadList,
  buildPlatformContext,
} from "./adapters/platform.adapter";

export {
  dashboardService,
  createDashboardService,
  createDefaultDashboardContext,
} from "./dashboard.service";
